const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongodInstance = null;

async function connectDB() {
  const localUri = 'mongodb://127.0.0.1:27017/railway_reservation_db';
  const targetUri = process.env.MONGODB_URI || localUri;

  // 1. Try connecting to configured URI or local MongoDB
  try {
    await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log('Connected to MongoDB at:', targetUri);
    return targetUri;
  } catch (err) {
    console.warn(`Could not connect to MongoDB at ${targetUri}: ${err.message}`);
  }

  // 2. Fallback to embedded MongoMemoryServer if local MongoDB is not reachable
  try {
    console.log('Attempting fallback to embedded MongoMemoryServer...');
    mongodInstance = await MongoMemoryServer.create({
      instance: {
        dbName: 'railway_reservation_db'
      }
    });
    const uri = mongodInstance.getUri();
    await mongoose.connect(uri);
    console.log('Connected to MongoMemoryServer at:', uri);
    return uri;
  } catch (err) {
    console.error('Error starting MongoDB connection:', err.message);
    throw err;
  }
}

async function closeDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongodInstance) {
    await mongodInstance.stop();
  }
}

module.exports = { connectDB, closeDB };
