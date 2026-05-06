import mongoose from 'mongoose';
import { appLogger } from '@app-core/logger';

export async function connectDatabase(uri?: string): Promise<typeof mongoose.connection | null> {
  if (!uri) {
    appLogger.info('MONGODB_URI is not set; database connection skipped');
    return null;
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  appLogger.info('Database connected');
  return mongoose.connection;
}
