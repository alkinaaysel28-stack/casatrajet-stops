const tracing = require('./tracing');
const app = require('./app');
const config = require('./config');
const log = require('./logger');

const server = app.listen(config.port, (error) => {
  if (error) throw error;
  log.info({ port: config.port, version: config.version }, 'CasaTrajet is ready');
});

// "docker stop" sends SIGTERM: finish the open requests and send the last traces.
process.on('SIGTERM', () => {
  log.info('stopping');
  server.close(async () => {
    await tracing.shutdown().catch((error) => log.warn(error.message));
    process.exit(0);
  });
});
