// All the settings come from environment variables, see docker-compose.yml
module.exports = {
  port: Number(process.env.PORT ?? 3000),
  version: process.env.APP_VERSION ?? 'dev',
  logLevel: process.env.LOG_LEVEL ?? 'info',
  // Part of the timetable reads that are slow, only for the demo (0.3 = 30%)
  slowShare: Number(process.env.SLOW_SHARE ?? 0),
  timetableTimeoutMs: 1500,
  student: '20222022651',
};
