const express = require('express');
const config = require('./config');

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

app.use((req, res) => res.status(404).json({ error: 'not found' }));

// Express knows an error handler by its four parameters.
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  const status = error.status ?? 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ error: status >= 500 ? 'internal error' : 'bad request' });
});

module.exports = app;
