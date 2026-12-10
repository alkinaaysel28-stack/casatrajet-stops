// All the settings come from environment variables
module.exports = {
  port: Number(process.env.PORT ?? 3000),
  version: process.env.APP_VERSION ?? 'dev',
  student: '20222022651',
};
