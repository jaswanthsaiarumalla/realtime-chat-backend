import { Server, Socket } from 'socket.io';
import { groupAuthService, Role } from '../services/groupAuthService';
import { connectMongo, saveMessage, getMessages } from '../services/mongoService';
import { verifyJWT } from '../services/jwtService';

interface JoinPayload {
  userId: string;
  groupId: string;
  token?: string;
}

interface MessagePayload {
  userId: string;
  groupId: string;
  type: 'text' | 'image' | 'audio' | 'document';
  text?: string;
  url?: string;
}

interface TypingPayload {
  userId: string;
  groupId: string;
}

const socketRoles: Map<string, Role> = new Map();

let mongoReady = false;
connectMongo().then(() => { mongoReady = true; }).catch(console.error);

export const setupChatHandlers = (io: Server, socket: Socket) => {

  const getSocketKey = (userId: string, groupId: string) => `${userId}:${groupId}`;

  socket.on('join_room', async (payload: JoinPayload, callback) => {
    try {
      if (!payload.userId || !payload.groupId) {
         if (callback) callback({ status: 'error', message: 'Missing userId or groupId' });
         return;
      }


      // JWT validation
      if (!payload.token) {
        if (callback) callback({ status: 'error', message: 'Missing JWT token' });
        return;
      }
      const jwtPayload = verifyJWT(payload.token);
      if (!jwtPayload || jwtPayload.userId !== payload.userId) {
        if (callback) callback({ status: 'error', message: 'Invalid or mismatched JWT token' });
        return;
      }

      const role = await groupAuthService.getUserRole(payload.userId, payload.groupId);
      if (!role) {
        if (callback) callback({ status: 'error', message: 'User not authorized for this group' });
        return;
      }

      socket.join(payload.groupId);
      socketRoles.set(getSocketKey(payload.userId, payload.groupId), role);
      console.log(`User ${payload.userId} joined group ${payload.groupId} as ${role}`);

      // Load recent messages from DB
      let recentMessages: any[] = [];
      if (mongoReady) {
        try {
          recentMessages = await getMessages(payload.groupId, 50);
        } catch (e) {
          console.error('[MongoDB] Failed to load messages', e);
        }
      }

      if (callback) callback({ status: 'success', role, messages: recentMessages });
      socket.to(payload.groupId).emit('user_joined', { userId: payload.userId, role });
    } catch (e) {
      console.error(e);
      if (callback) callback({ status: 'error', message: 'Internal server error' });
    }
  });

  socket.on('send_message', async (payload: MessagePayload, callback) => {
    const role = socketRoles.get(getSocketKey(payload.userId, payload.groupId));
    
    if (!role) {
      if (callback) callback({ status: 'error', message: 'Please join the room first' });
      return;
    }

    if (role === Role.READ) {
      if (callback) callback({ status: 'error', message: 'You only have READ access to this group' });
      return;
    }

    const message = {
      userId: payload.userId,
      groupId: payload.groupId,
      type: payload.type,
      text: payload.text,
      url: payload.url,
      timestamp: new Date().toISOString()
    };
    // Save to DB
    if (mongoReady) {
      try {
        await saveMessage(message);
      } catch (e) {
        console.error('[MongoDB] Failed to save message', e);
      }
    }
    socket.to(payload.groupId).emit('new_message', message);
    if (callback) callback({ status: 'success', message });
  });

  socket.on('typing', (payload: TypingPayload) => {
    const role = socketRoles.get(getSocketKey(payload.userId, payload.groupId));
    if (role && role !== Role.READ) {
      socket.to(payload.groupId).emit('user_typing', { userId: payload.userId });
    }
  });

  socket.on('stop_typing', (payload: TypingPayload) => {
    const role = socketRoles.get(getSocketKey(payload.userId, payload.groupId));
    if (role && role !== Role.READ) {
      socket.to(payload.groupId).emit('user_stopped_typing', { userId: payload.userId });
    }
  });

  socket.on('admin_action', (payload: any, callback) => {
    const role = socketRoles.get(getSocketKey(payload.userId, payload.groupId));
    
    if (role !== Role.ADMIN) {
      if (callback) callback({ status: 'error', message: 'Requires ADMIN access' });
      return;
    }
    
    console.log(`Admin ${payload.userId} executed action`, payload);
    if (callback) callback({ status: 'success', message: 'Admin action processed' });
  });

  socket.on('disconnect', () => {
  });
};
