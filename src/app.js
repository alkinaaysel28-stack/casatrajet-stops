const path = require('node:path');
const express = require('express');
const config = require('./config');
const log = require('./logger');
const metrics = require('./metrics');
const { stops } = require('./network.json');
const { readTimetable, nextBus, casablancaMinutes, TimetableTimeout } = require('./timetable');

const NOTICE_TYPES = ['crowded', 'delay', 'not_served'];
const notices = []; // in memory: the notices are lost at restart

const app = express();
app.disable('x-powered-by');

app.get('/health', (req, res) => {
  res.json({
    status: 'up',
    version: config.version,
    uptime_seconds: Math.round(process.uptime()),
    student: config.student,
  });
});

app.get('/metrics', async (req, res) => {
  res.type(metrics.register.contentType).send(await metrics.register.metrics());
});

// Everything below is used by travellers: measure and log each answer.
app.use((req, res, next) => {
  const stopTimer = metrics.responseTime.startTimer({ method: req.method });
  res.on('finish', () => {
    const route = req.route?.path ?? 'other';
    const seconds = stopTimer({ route, status: res.statusCode });
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    log[level]({ method: req.method, url: req.originalUrl, status: res.statusCode, ms: Math.round(seconds * 1000) }, 'answer sent');
  });
  next();
});

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.json({ limit: '10kb' }));

app.get('/stops', (req, res) => {
  const { line } = req.query;
  res.json(stops.filter((stop) => !line || line in stop.lines).map(({ id, name, lines }) => ({ id, name, lines: Object.keys(lines) })));
});

function findStop(id) {
  return stops.find((stop) => stop.id === id);
}

app.get('/stops/:id/next-bus', async (req, res) => {
  const stop = findStop(req.params.id);
  if (!stop) return res.status(404).json({ error: 'unknown stop' });

  const now = casablancaMinutes();
  const buses = await Promise.all(
    Object.entries(stop.lines).map(async ([line, offset]) => ({ line, ...nextBus(await readTimetable(line), offset, now) })),
  );
  buses.sort((a, b) => a.wait_minutes - b.wait_minutes);
  res.json({ stop: stop.name, buses, notices: notices.filter((notice) => notice.stop === stop.id) });
});

app.post('/notices', (req, res) => {
  const { stop, type } = req.body ?? {};
  if (!findStop(stop) || !NOTICE_TYPES.includes(type)) {
    return res.status(400).json({ error: `a notice needs a known stop and a type: ${NOTICE_TYPES.join(', ')}` });
  }
  const notice = { stop, type, at: new Date().toISOString() };
  notices.unshift(notice);
  notices.splice(20); // keep only the 20 newest
  metrics.notices.inc({ type });
  res.status(201).json(notice);
});

app.use((req, res) => res.status(404).json({ error: 'not found' }));

// Express knows an error handler by its four parameters.
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  if (error instanceof TimetableTimeout) {
    log.error({ line: error.line }, error.message);
    return res.status(504).json({ error: 'the timetable does not answer, try again' });
  }
  const status = error.status ?? 500; // 400 for a JSON body that cannot be read
  if (status >= 500) log.error({ err: error }, 'unexpected error');
  res.status(status).json({ error: status >= 500 ? 'internal error' : 'bad request' });
});

module.exports = app;
