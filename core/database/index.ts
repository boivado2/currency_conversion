const mongoose = require('mongoose');
export {};
const { appLogger } = require('@app-core/logger');

async function connectDatabase(uri?: string) {
  if (!uri) {
    appLogger.info('MONGODB_URI is not set; database connection skipped');
    return null;
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  appLogger.info('Database connected');
  return mongoose.connection;
}

module.exports = {
  connectDatabase,
};
