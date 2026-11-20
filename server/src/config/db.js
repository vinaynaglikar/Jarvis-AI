const mongoose = require('mongoose');

let isConnected = false;
let dbMode = 'mongodb';

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jarvis_db';
  
  try {
    mongoose.set('strictQuery', false);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000, // Quick timeout to fallback if local mongo is down
    });

    isConnected = true;
    dbMode = 'mongodb';
    console.log(`[Database] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.warn(`[Database Warning] MongoDB connection failed (${error.message}). Switching to local embedded JSON database fallback.`);
    isConnected = true;
    dbMode = 'embedded';
  }
};

const getDBMode = () => dbMode;
const getIsConnected = () => isConnected;

module.exports = {
  connectDB,
  getDBMode,
  getIsConnected
};
