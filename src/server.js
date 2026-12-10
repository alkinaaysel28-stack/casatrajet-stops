const app = require('./app');
const config = require('./config');

const server = app.listen(config.port, (error) => {
  if (error) throw error;
  console.log(`CasaTrajet is ready on port ${config.port}`);
});

// "docker stop" sends SIGTERM: finish the open requests.
process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
