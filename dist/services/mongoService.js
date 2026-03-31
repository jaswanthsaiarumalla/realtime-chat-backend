"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectMongo = connectMongo;
exports.saveMessage = saveMessage;
exports.getMessages = getMessages;
const mongodb_1 = require("mongodb");
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017';
const dbName = process.env.MONGO_DB || 'chatdb';
let db;
let messages;
async function connectMongo() {
    if (!db) {
        const client = new mongodb_1.MongoClient(uri);
        await client.connect();
        db = client.db(dbName);
        messages = db.collection('messages');
        console.log('[MongoDB] Connected');
    }
}
async function saveMessage(message) {
    if (!messages)
        throw new Error('MongoDB not initialized');
    await messages.insertOne(message);
}
async function getMessages(groupId, limit = 50) {
    if (!messages)
        throw new Error('MongoDB not initialized');
    return messages.find({ groupId }).sort({ timestamp: -1 }).limit(limit).toArray();
}
