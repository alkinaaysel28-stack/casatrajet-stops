const pino = require('pino');
const config = require('./config');

module.exports = pino({
  level: config.logLevel,
  base: { service: 'casatrajet-stops', student: config.student },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: { level: (label) => ({ level: label }) },
});
