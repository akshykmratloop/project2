import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/chatterbox';

let isConnected = false;

export async function connectDB() {
  if (isConnected) {
    return mongoose.connection;
  }

  try {
    await mongoose.connect(MONGODB_URI);
    isConnected = true;
    console.log('Connected to MongoDB');
    
    // Drop stale unique indexes that cause duplicate key errors
    try {
      const db = mongoose.connection.db;
      const flowsCollection = db.collection('flows');
      const indexes = await flowsCollection.indexes();
      const staleIndex = indexes.find(idx => idx.name === 'flowId_1' && idx.unique);
      if (staleIndex) {
        await flowsCollection.dropIndex('flowId_1');
        console.log('Dropped stale flowId_1 unique index');
      }
    } catch (indexErr) {
      // Ignore index cleanup errors
    }
    
    return mongoose.connection;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

export { mongoose };
