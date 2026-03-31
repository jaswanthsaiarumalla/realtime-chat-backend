# Chat Backend System

A scalable, real-time chat backend built with Node.js, TypeScript, and Socket.IO. This system supports role-based access control, message persistence, and multi-server scalability using MongoDB and Redis. Designed for modern chat applications requiring robust authentication, flexible message types, and real-time collaboration.

---

## 🚀 Features

- **WebSocket Messaging**: Real-time, bidirectional communication using Socket.IO.
- **Role-Based Access Control**: Admin, Write, and Read roles enforced per group.
- **Message Persistence**: All messages are stored in MongoDB for durability and history.
- **Scalability**: Redis Pub/Sub adapter enables multi-server deployments.
- **Authentication**: JWT-based user validation before joining any group.
- **Typing Indicators**: Real-time typing status updates for group members.
- **Media Support**: Supports text, image, audio, and document messages (URL-based payloads).

---

## 🛠️ Technology Stack

- **Node.js** + **TypeScript**
- **Socket.IO** (WebSocket transport)
- **Express** (HTTP server)
- **MongoDB** (message storage)
- **Redis** (Pub/Sub for scaling)
- **JWT** (authentication)

---

## 📦 Installation & Setup

### Prerequisites
- Node.js (v18+)
- MongoDB (running on `localhost:27017` or set `MONGO_URI`)
- Redis (running on `localhost:6379` or set `REDIS_HOST`/`REDIS_PORT`)

### 1. Project Setup

1. Clone the repository:
    ```bash
    git clone <repo-url>
    cd chat-backend
    ```
2. Install dependencies:
    ```bash
    npm install
    ```
3. Build the project:
    ```bash
    npm run build
    ```
4. Start the server:
    ```bash
    npm start
    ```
    *Server runs at `http://localhost:3000`*

---

## 💡 System Architecture & Design

### 1. **WebSocket Implementation**
- **Socket.IO** is used for all real-time communication, providing robust WebSocket support with fallback and event-based APIs.

### 2. **Supporting Multiple Message Types**
- The message payload includes a `type` field (`'text' | 'image' | 'audio' | 'document'`) and a `url` for media.
- Easily extendable for new message types.

### 3. **Typing Indicators**
- Clients emit `typing` and `stop_typing` events.
- Server broadcasts `user_typing` and `user_stopped_typing` to group members.

### 4. **Role Separation (Admin/Write/Read)**
- Each user has a role per group: `ADMIN`, `WRITE`, or `READ`.
- Roles are enforced:
    - `ADMIN`: Full access, can perform admin actions.
    - `WRITE`: Can send messages.
    - `READ`: Can only view messages.
- Roles are managed in-memory (can be extended to DB).

### 5. **Authentication**
- JWT tokens are required to join a group.
- Server validates JWT and user identity before granting access.

### 6. **Persistence & Scalability**
- **MongoDB** stores all messages for history and durability.
- **Redis** enables horizontal scaling via Socket.IO's Pub/Sub adapter.

---

## 🧪 Quick Checklist

- [x] Messages are stored in MongoDB
- [x] Typing events are broadcast and received
- [x] Roles are enforced for all actions
- [x] Media messages (audio, docs, images) are supported via URLs
- [x] JWT authentication is required for all users
- [x] Scalable across multiple servers with Redis

---

## 📂 Project Structure

```
chat-backend/
├── public/                # Static client (for demo/testing)
├── src/
│   ├── index.ts           # Entry point, server setup
│   ├── socket/
│   │   └── chatHandler.ts # Socket.IO event handlers
│   └── services/
│       ├── groupAuthService.ts # Role management
│       ├── jwtService.ts      # JWT validation
│       └── mongoService.ts    # MongoDB integration
├── package.json
├── tsconfig.json
└── ...
```

---

## 📖 Usage

- Connect via WebSocket client (see `public/index.html` for example usage)
- Authenticate with JWT token
- Join a group and interact in real-time
- Send text or media messages
- Observe typing indicators and role-based permissions

---

*Built as a robust, scalable chat backend for modern real-time applications.*
