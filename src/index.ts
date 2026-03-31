import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import path from 'path';
import { setupChatHandlers } from './socket/chatHandler';

const app = express();
const server = http.createServer(app);


const io = new Server(server, {
  cors: {
    origin: '*',
  }
});

// Redis Pub/Sub adapter for scalability

const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPort = process.env.REDIS_PORT || 6379;
const pubClient = createClient({ url: `redis://${redisHost}:${redisPort}` });
const subClient = pubClient.duplicate();

(async () => {
  try {
    await pubClient.connect();
    await subClient.connect();
    io.adapter(createAdapter(pubClient, subClient));
    console.log(`[Redis] Pub/Sub adapter enabled at redis://${redisHost}:${redisPort}`);
  } catch (e) {
    console.error('[Redis] Adapter setup failed:', e);
  }
})();

app.use(express.static(path.join(__dirname, '../public')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Chat System Backend is running cleanly' });
});

io.on('connection', (socket) => {
  console.log(`[WebSocket] New user connected with socket ID: ${socket.id}`);
  
  setupChatHandlers(io, socket);
  
  socket.on('disconnect', () => {
    console.log(`[WebSocket] User disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`[Server] Listening on http://localhost:${PORT}`);
});
