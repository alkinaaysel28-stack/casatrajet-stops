// All the settings come from environment variables, see docker-compose.yml
module.exports = {
  port: Number(process.env.PORT ?? 3000),
  version: process.env.APP_VERSION ?? 'dev',
  logLevel: process.env.LOG_LEVEL ?? 'info',
  student: '20222022651',
};
