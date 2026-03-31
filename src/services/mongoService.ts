import { MongoClient, Db, Collection } from 'mongodb';

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017';
const dbName = process.env.MONGO_DB || 'chatdb';

let db: Db;
let messages: Collection;

export async function connectMongo() {
  if (!db) {
    const client = new MongoClient(uri);
    await client.connect();
    db = client.db(dbName);
    messages = db.collection('messages');
    console.log('[MongoDB] Connected');
  }
}

export async function saveMessage(message: any) {
  if (!messages) throw new Error('MongoDB not initialized');
  await messages.insertOne(message);
}

export async function getMessages(groupId: string, limit = 50) {
  if (!messages) throw new Error('MongoDB not initialized');
  return messages.find({ groupId }).sort({ timestamp: -1 }).limit(limit).toArray();
}
