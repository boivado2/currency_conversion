import 'module-alias/register';
import 'dotenv/config';
import path from 'node:path';

import { connectDatabase } from '@app-core/database';
import { appLogger } from '@app-core/logger';
import { createServer, registerControllers } from '@app-core/server';

const CONTROLLER_CONFIGS = [{ path: path.join(__dirname, 'controllers/conversions') }];

export async function startApp(): Promise<void> {
  await connectDatabase(process.env.MONGODB_URI);

  const app = createServer();
  await registerControllers(app, CONTROLLER_CONFIGS);

  const port = Number(process.env.PORT || 8811);
  app.listen(port, () => {
    appLogger.info(`Currency conversion API listening on port ${port}`);
  });
}

if (require.main === module) {
  startApp().catch((error: Error) => {
    appLogger.error('Application failed to start', error);
    process.exit(1);
  });
}
