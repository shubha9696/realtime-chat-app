import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// Basic health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*', // In production, replace with specific frontend URL
    methods: ['GET', 'POST']
  }
});

// Keep track of connected users: socketId -> { username, room }
const users = new Map();

// Helper to get all users in a specific room
const getUsersInRoom = (room) => {
  const roomUsers = [];
  users.forEach((value, key) => {
    if (value.room === room) {
      roomUsers.push({ id: key, username: value.username });
    }
  });
  return roomUsers;
};

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Handle joining a room
  socket.on('join_room', ({ username, room }) => {
    // If user is already in a room, leave it first
    const existingUser = users.get(socket.id);
    if (existingUser) {
      socket.leave(existingUser.room);
      // Notify old room
      io.to(existingUser.room).emit('message', {
        id: `sys-${Date.now()}`,
        username: 'System',
        text: `${existingUser.username} has left the chat.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        system: true
      });
    }

    // Join new room
    socket.join(room);
    users.set(socket.id, { username, room });

    console.log(`${username} joined room: ${room}`);

    // Welcome message to the user joining
    socket.emit('message', {
      id: `sys-${Date.now()}-welcome`,
      username: 'System',
      text: `Welcome to the room "${room}", ${username}!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      system: true
    });

    // Broadcast to other users in the room
    socket.to(room).emit('message', {
      id: `sys-${Date.now()}-joined`,
      username: 'System',
      text: `${username} has joined the chat.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      system: true
    });

    // Send updated user list for the room
    io.to(room).emit('room_users', {
      room,
      users: getUsersInRoom(room)
    });
  });

  // Handle chat message
  socket.on('send_message', ({ text }) => {
    const user = users.get(socket.id);
    if (user) {
      const messageData = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        username: user.username,
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        system: false,
        senderId: socket.id
      };
      
      // Emit to everyone in the room
      io.to(user.room).emit('message', messageData);
    }
  });

  // Handle typing indicator
  socket.on('typing', ({ isTyping }) => {
    const user = users.get(socket.id);
    if (user) {
      socket.to(user.room).emit('user_typing', {
        username: user.username,
        isTyping,
        userId: socket.id
      });
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      console.log(`${user.username} disconnected`);
      
      // Remove user from store
      users.delete(socket.id);

      // Broadcast user left message to room
      io.to(user.room).emit('message', {
        id: `sys-${Date.now()}-left`,
        username: 'System',
        text: `${user.username} has left the chat.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        system: true
      });

      // Update room users
      io.to(user.room).emit('room_users', {
        room: user.room,
        users: getUsersInRoom(user.room)
      });
    }
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
