const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../../src/config/db');

const TEST_DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tickets_test';

async function connectTestDB() {
  // Safety net: never wipe a database that isn't meant for tests
  if (!TEST_DB_URI.includes('_test')) {
    throw new Error(`Refusing to run tests against a non-test database: ${TEST_DB_URI}`);
  }
  await connectDB(TEST_DB_URI);
}

/** Empty every collection, used between tests so they don't affect each other */
async function clearTestDB() {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

async function closeTestDB() {
  await mongoose.connection.dropDatabase();
  await disconnectDB();
}

module.exports = { connectTestDB, clearTestDB, closeTestDB };