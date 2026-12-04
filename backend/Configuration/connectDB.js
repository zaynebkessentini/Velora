const mongoose = require('mongoose');
const { resolveDatabaseConfig } = require('./databaseConfig');

module.exports = async function connectDB() {
  const { mode, uri, options } = resolveDatabaseConfig();
  try {
    await mongoose.connect(uri, options);
    console.log(`MongoDB connected (${mode})`);
  } catch (error) {
    // Driver errors can contain parts of the connection URI. Never print credentials.
    throw new Error(`MongoDB connection failed in ${mode} mode (${error.name || 'connection error'})`);
  }
};
