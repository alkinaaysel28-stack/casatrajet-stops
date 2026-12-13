const path = require('node:path');
const express = require('express');
const config = require('./config');
const { stops, lines } = require('./network.json');
const { nextBus, casablancaMinutes } = require('./timetable');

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

app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/stops', (req, res) => {
  const { line } = req.query;
  res.json(stops.filter((stop) => !line || line in stop.lines).map((stop) => ({ id: stop.id, name: stop.name, lines: Object.keys(stop.lines) })));
});

function findStop(id) {
  return stops.find((stop) => stop.id === id);
}

app.get('/stops/:id/next-bus', (req, res) => {
  const stop = findStop(req.params.id);
  if (!stop) return res.status(404).json({ error: 'unknown stop' });

  const now = casablancaMinutes();
  const buses = Object.entries(stop.lines).map(([line, offset]) => ({ line, ...nextBus(lines[line], offset, now) }));
  buses.sort((a, b) => a.wait_minutes - b.wait_minutes);
  res.json({ stop: stop.name, buses });
});

app.use((req, res) => res.status(404).json({ error: 'not found' }));

// Express knows an error handler by its four parameters.
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  const status = error.status ?? 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ error: status >= 500 ? 'internal error' : 'bad request' });
});

module.exports = app;
