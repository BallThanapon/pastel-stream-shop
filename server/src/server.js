const app = require('./app');
const env = require('./config/env');
const { initializeDatabase } = require('./config/db');

async function startServer() {
  try {
    await initializeDatabase();
    app.listen(env.port, '0.0.0.0', () => {
      console.log(`[SERVER] PastelStream Backend running on http://0.0.0.0:${env.port}`);
      console.log(`test update`);
    });
  } catch (err) {
    console.error('[FATAL] Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
