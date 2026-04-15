# 💬 Pulse Chat — Full-Stack Real-Time Chat App

A WhatsApp-style real-time messaging app built with the **MERN stack** and **Socket.io**.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 Auth | JWT login/register, bcrypt password hashing |
| 💬 Real-time messaging | Instant delivery via Socket.io |
| 🟢 Online presence | Live online/offline indicators |
| ⌨️ Typing indicator | "User is typing..." with animated dots |
| 📜 Chat history | Persisted in MongoDB, loaded on open |
| ✅ Read receipts | Double-tick seen/delivered status |
| 🔔 Unread counts | Badge per conversation |
| 📱 Responsive | Works on mobile and desktop |

---

## 🗂 Project Structure

```
chat-app/
├── backend/
│   ├── models/
│   │   ├── User.js          # Mongoose User schema
│   │   └── Message.js       # Mongoose Message schema
│   ├── routes/
│   │   ├── auth.js          # POST /register, /login, GET /me
│   │   ├── users.js         # GET /users, /users/:id
│   │   └── messages.js      # GET /messages/:userId
│   ├── middleware/
│   │   └── auth.js          # JWT protect + socket verifier
│   ├── server.js            # Express + Socket.io setup
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── context/
    │   │   ├── AuthContext.js    # Auth state + login/register/logout
    │   │   ├── SocketContext.js  # Socket.io connection + online users
    │   │   └── ChatContext.js    # Messages, users, unread state
    │   ├── components/
    │   │   ├── Avatar.js         # Avatar with presence dot
    │   │   ├── Sidebar.js        # User list + search
    │   │   ├── ChatWindow.js     # Messages + input
    │   │   ├── MessageBubble.js  # Individual message bubble
    │   │   ├── TypingIndicator.js
    │   │   └── ProtectedRoute.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   └── Chat.js
    │   ├── utils/
    │   │   ├── helpers.js    # formatTime, formatDate, getInitials...
    │   │   └── axios.js      # axios with auth header
    │   ├── App.js
    │   ├── App.css           # Full dark-theme UI styles
    │   └── index.js
    ├── .env.example
    └── package.json
```

---

## 🚀 Local Development

### Prerequisites
- Node.js ≥ 18
- MongoDB Atlas account (free tier works)

### 1. Clone and install

```bash
git clone <your-repo>

# Install backend deps
cd chat-app/backend
npm install

# Install frontend deps
cd ../frontend
npm install
```

### 2. Configure environment variables

**Backend** — copy `.env.example` to `.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/chatapp
JWT_SECRET=your_very_secret_key_change_this
CLIENT_URL=http://localhost:3000
```

**Frontend** — copy `.env.example` to `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

### 3. Run both servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev        # uses nodemon for hot reload

# Terminal 2 — Frontend
cd frontend
npm start
```

Open **http://localhost:3000** in your browser.  
Register two accounts (different browsers/tabs) and chat!

---

## ☁️ Deployment

### Backend → Render

1. Push `backend/` to a GitHub repo
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your repo, set:
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
4. Add environment variables in the Render dashboard:
   - `MONGO_URI` — your MongoDB Atlas URI
   - `JWT_SECRET` — a long random string
   - `CLIENT_URL` — your Netlify/Vercel URL (set after frontend deploy)

### Frontend → Netlify

1. Push `frontend/` to a GitHub repo
2. Go to [netlify.com](https://netlify.com) → New site from Git
3. Build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `build`
4. Add environment variables:
   - `REACT_APP_API_URL` → `https://your-render-app.onrender.com/api`
   - `REACT_APP_SOCKET_URL` → `https://your-render-app.onrender.com`

### Database → MongoDB Atlas

1. Create a free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Add a database user and whitelist `0.0.0.0/0` for IP access
3. Copy the connection string to `MONGO_URI` in your backend env

---

## 🔌 Socket.io Events Reference

| Event (client → server) | Payload | Description |
|---|---|---|
| `send_message` | `{ receiverId, message, tempId }` | Send a message |
| `typing_start` | `{ receiverId }` | User started typing |
| `typing_stop` | `{ receiverId }` | User stopped typing |
| `mark_seen` | `{ senderId }` | Mark received messages as seen |

| Event (server → client) | Payload | Description |
|---|---|---|
| `online_users` | `[userId, ...]` | Current online users list |
| `receive_message` | message object | Incoming message |
| `message_sent` | message object | Confirmation with DB id |
| `typing_start` | `{ senderId }` | Someone is typing |
| `typing_stop` | `{ senderId }` | Someone stopped typing |
| `messages_seen` | `{ by: userId }` | Messages were read |

---

## 🛡 API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, returns JWT |
| GET | `/api/auth/me` | ✅ | Get current user |

### Users
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/users` | ✅ | All users (except self) |
| GET | `/api/users/:id` | ✅ | Single user by ID |

### Messages
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/messages/:userId` | ✅ | Chat history with user |
| GET | `/api/messages/unread/count` | ✅ | Unread counts per sender |

---

## 🧩 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router v6, Context API |
| Realtime | Socket.io-client |
| HTTP | Axios |
| Backend | Node.js, Express 4 |
| Realtime | Socket.io 4 |
| Database | MongoDB + Mongoose 8 |
| Auth | JWT + bcryptjs |
| Deployment | Netlify (FE), Render (BE), MongoDB Atlas (DB) |

---

## 🎨 UI Design

- **Dark theme** with deep midnight backgrounds
- **Sora** (display font) + **DM Sans** (body font)
- Gradient accent: `#4f6ef7` → `#7c3aed`
- Message bubbles with blue (sent) / dark (received) styling
- Smooth entrance animations on messages
- Floating emoji logo on empty state

---

## 📌 Extending the App

Ideas to add next:
- **Image sharing** — Upload to Cloudinary, store URL in Message
- **Group chats** — Add a `Chat` model with participants array
- **Push notifications** — Web Push API or Firebase
- **Message reactions** — Add `reactions` field to Message schema
- **Message deletion** — Soft delete with `deletedAt` timestamp
- **Dark/light toggle** — Swap CSS variables on `:root`
