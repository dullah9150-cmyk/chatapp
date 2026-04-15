require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');



const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const messageRoutes = require('./routes/messages');
const { verifySocketToken } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// Socket.io
const onlineUsers = new Map(); // userId -> socketId

io.use(verifySocketToken);

io.on('connection', (socket) => {
  const userId = socket.userId;
  console.log(`🟢 User connected: ${userId}`);

  // Register user as online
  onlineUsers.set(userId, socket.id);
  io.emit('online_users', Array.from(onlineUsers.keys()));

  // Handle private messages
  socket.on('send_message', async (data) => {
    const { receiverId, message, tempId } = data;
    
    try {
      const Message = require('./models/Message');
      const newMessage = await Message.create({
        senderId: userId,
        receiverId,
        message,
        seen: false,
      });

      const populated = await newMessage.populate('senderId', 'name email avatar');

      // Send to receiver if online
      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('receive_message', {
          ...populated.toObject(),
          tempId,
        });
      }

      // Confirm to sender
      socket.emit('message_sent', {
        ...populated.toObject(),
        tempId,
      });
    } catch (err) {
      socket.emit('message_error', { error: err.message, tempId });
    }
  });

  // Typing indicator
  socket.on('typing_start', ({ receiverId }) => {
    const receiverSocketId = onlineUsers.get(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('typing_start', { senderId: userId });
    }
  });

  socket.on('typing_stop', ({ receiverId }) => {
    const receiverSocketId = onlineUsers.get(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('typing_stop', { senderId: userId });
    }
  });

  // Mark messages as seen
  socket.on('mark_seen', async ({ senderId }) => {
    try {
      const Message = require('./models/Message');
      await Message.updateMany(
        { senderId, receiverId: userId, seen: false },
        { seen: true }
      );
      const senderSocketId = onlineUsers.get(senderId);
      if (senderSocketId) {
        io.to(senderSocketId).emit('messages_seen', { by: userId });
      }
    } catch (err) {
      console.error('Error marking seen:', err);
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`🔴 User disconnected: ${userId}`);
    onlineUsers.delete(userId);
    io.emit('online_users', Array.from(onlineUsers.keys()));
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
