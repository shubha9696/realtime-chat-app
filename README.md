# SyncChat - Real-Time Chat Application

SyncChat is a clean, modern, and high-quality real-time chat application built using **React (Vite, TypeScript, CSS)** on the frontend and **Node.js, Express, and Socket.io** on the backend. It features user rooms, real-time message sending/receiving, active user tracking, typing notifications, connection status tracking, and a sleek dark-themed responsive user interface.

## 🚀 Features

- **Custom User Rooms:** Connect to default popular rooms or enter a custom room name.
- **Real-Time Communication:** Instant message delivery and receipt powered by Socket.io.
- **Room Member Directory:** Keep track of who is currently online in your room with an active users list.
- **Typing Indicators:** Real-time feedback showing when other users in the room are typing.
- **System Notifications:** Informative announcements when users join or leave the chat.
- **Connection Status:** Displays network connection status (Connected / Disconnected).
- **Responsive Modern UI:** Glassmorphism-inspired design with sleek transitions, auto-scroll to latest messages, and optimized mobile drawer menu for room management.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19 (via Vite)
- **Language:** TypeScript
- **Styling:** Custom CSS Variables & Animations (no bloated utility classes)
- **Icons:** Lucide React
- **WebSockets client:** socket.io-client

### Backend
- **Framework:** Node.js + Express
- **Real-Time Engine:** Socket.io
- **Language:** JavaScript (ES Modules)

---

## 💻 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v16.x or newer is recommended).

### One-Command Setup
You can set up and run the entire stack (both frontend and backend) simultaneously from the root directory.

1. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

2. **Start the development servers:**
   ```bash
   npm run dev
   ```

This will concurrently run:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`

---

## 🔧 Manual Run (Separate Terminals)

If you prefer to run the frontend and backend separately:

### 1. Run the Backend
```bash
cd backend
npm install
npm run dev
```
The server will start on `http://localhost:3001`.

### 2. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```
The frontend will start on `http://localhost:5173`.

---

## 🌐 WebSocket Events API

The server handles these WebSocket events:

| Event Name | Type | Payload | Description |
| :--- | :--- | :--- | :--- |
| `join_room` | Receive | `{ username: string, room: string }` | Connects a socket user to a room. Broadcasts a join notification. |
| `send_message` | Receive | `{ text: string }` | Receives a message and broadcasts it to the user's room. |
| `typing` | Receive | `{ isTyping: boolean }` | Signals if the user is currently typing. |
| `message` | Send | `{ id: string, username: string, text: string, time: string, system: boolean }` | Dispatched to users when a message is received (system or chat). |
| `room_users` | Send | `{ room: string, users: RoomUser[] }` | Sent to all room members on membership changes. |
| `user_typing` | Send | `{ username: string, isTyping: boolean, userId: string }` | Broadcasts user typing activity to others in the room. |

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
