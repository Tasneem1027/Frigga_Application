const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not configured');
  if (!/^mongodb(\+srv)?:\/\//i.test(uri)) throw new Error('MONGODB_URI must be a valid MongoDB connection string');

  try {
    const connection = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 15000
    });
    console.log(`MongoDB connected: ${connection.connection.host}`);
    return connection;
  } catch (error) {
    console.error(`MongoDB Atlas connection failed: ${error.name || 'ConnectionError'} - ${error.reason?.type || error.message}`);
    throw error;
  }
};

module.exports = connectDB;
