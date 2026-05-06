require('module-alias/register');
require('dotenv').config();

const { createServer, registerControllers } = require('@app-core/server');
const { connectDatabase } = require('@app-core/database');
const { appLogger } = require('@app-core/logger');

const CONTROLLER_CONFIGS = [{ path: './controllers/conversions/' }];

console.log('Starting Currency Conversion API...', process.env.MONGODB_URI);

async function startApp() {
  await connectDatabase(process.env.MONGODB_URI);

  const app = createServer();
  registerControllers(app, CONTROLLER_CONFIGS);

  const port = Number(process.env.PORT || 8811);
  app.listen(port, () => {
    appLogger.info(`Currency conversion API listening on port ${port}`);
  });
}

if (require.main === module) {
  startApp().catch((error) => {
    appLogger.error('Application failed to start', error);
    process.exit(1);
  });
}

module.exports = { startApp };
