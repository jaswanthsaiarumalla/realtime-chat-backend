"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const redis_adapter_1 = require("@socket.io/redis-adapter");
const redis_1 = require("redis");
const path_1 = __importDefault(require("path"));
const chatHandler_1 = require("./socket/chatHandler");
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: '*',
    }
});
// Redis Pub/Sub adapter for scalability
const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPort = process.env.REDIS_PORT || 6379;
const pubClient = (0, redis_1.createClient)({ url: `redis://${redisHost}:${redisPort}` });
const subClient = pubClient.duplicate();
(async () => {
    try {
        await pubClient.connect();
        await subClient.connect();
        io.adapter((0, redis_adapter_1.createAdapter)(pubClient, subClient));
        console.log(`[Redis] Pub/Sub adapter enabled at redis://${redisHost}:${redisPort}`);
    }
    catch (e) {
        console.error('[Redis] Adapter setup failed:', e);
    }
})();
app.use(express_1.default.static(path_1.default.join(__dirname, '../public')));
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Chat System Backend is running cleanly' });
});
io.on('connection', (socket) => {
    console.log(`[WebSocket] New user connected with socket ID: ${socket.id}`);
    (0, chatHandler_1.setupChatHandlers)(io, socket);
    socket.on('disconnect', () => {
        console.log(`[WebSocket] User disconnected: ${socket.id}`);
    });
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`[Server] Listening on http://localhost:${PORT}`);
});
