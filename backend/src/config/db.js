const mongoose = require('mongoose');

/** Mongoose readyState value that means "connected" */
const CONNECTED = 1;

async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not set');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

async function disconnectDB() {
  await mongoose.disconnect();
}

function isDBConnected() {
  return mongoose.connection.readyState === CONNECTED;
}

module.exports = { connectDB, disconnectDB, isDBConnected };