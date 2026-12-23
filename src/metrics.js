const client = require('prom-client');

// Memory, CPU and event loop of the Node.js process
client.collectDefaultMetrics();

const responseTime = new client.Histogram({
  name: 'casatrajet_response_seconds',
  help: 'Response time of the API',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.005, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 1.25, 1.5, 1.6, 2],
});

const timetableReads = new client.Counter({
  name: 'casatrajet_timetable_reads_total',
  help: 'Timetable reads by result (ok or timeout)',
  labelNames: ['result'],
});

const notices = new client.Counter({
  name: 'casatrajet_notices_total',
  help: 'Notices sent by travellers',
  labelNames: ['type'],
});

module.exports = { register: client.register, responseTime, timetableReads, notices };
