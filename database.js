const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas.');
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    console.error('Make sure your IP is whitelisted in MongoDB Atlas and the URI is correct.');
    
  }
};

module.exports = connectDB;
