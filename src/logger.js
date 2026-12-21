const pino = require('pino');
const { trace } = require('@opentelemetry/api');
const config = require('./config');

module.exports = pino({
  level: config.logLevel,
  base: { service: 'casatrajet-stops', student: config.student },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: { level: (label) => ({ level: label }) },
  // The trace id in the log line is the one to search in Jaeger.
  mixin: () => ({ trace_id: trace.getActiveSpan()?.spanContext().traceId }),
});
