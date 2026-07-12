# SyncChat Realtime - Real-time Chat Application

A modern, responsive, and robust real-time chat application built using **React** (TypeScript, Vite, Tailwind/CSS) on the frontend, and **Node.js** (Express, Socket.io) on the backend. 

Designed and optimized for seamless communication with room management, active typing indicators, and user presence states.

## 🚀 Key Features

* **Real-time Messaging:** Fast and lightweight message delivery over WebSockets utilizing Socket.io.
* **Room Management:** Join specific chat rooms to communicate with specific groups of users.
* **User Presence:** Live indicators for users joining or leaving the room.
* **Typing Indicators:** Real-time feedback showing when other users are currently typing a message.
* **Clean & Modern UI:** A fully responsive, modern design with support for readability and interactive elements.
* **Concurrent Execution:** Easily run both frontend and backend development servers concurrently with a single command.

---

## 🛠️ Tech Stack

* **Frontend:** React, TypeScript, Vite, CSS
* **Backend:** Node.js, Express, Socket.io
* **Dependencies:** `socket.io-client`, `concurrently` (for orchestration)

---

## 📂 Project Structure

```text
├── backend/            # Express & Socket.io server
│   ├── src/
│   │   └── index.js    # Entry point & Socket.io logic
│   └── package.json
├── frontend/           # React client application
│   ├── src/
│   │   ├── App.tsx     # Main application & Socket UI
│   │   └── index.css   # Styles
│   └── package.json
├── package.json        # Main orchestrator package
└── README.md
```

---

## ⚙️ Installation & Setup

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/shubha9696/realtime-chat-app.git
   cd realtime-chat-app
   ```

2. **Install All Dependencies:**
   Install backend, frontend, and root-level dependencies with a single command:
   ```bash
   npm run install:all
   ```

3. **Run in Development Mode:**
   Launch both the backend server and frontend client concurrently:
   ```bash
   npm run dev
   ```
   * Frontend will run on: [http://localhost:5173](http://localhost:5173)
   * Backend will run on: [http://localhost:5000](http://localhost:5000)

---

## 📄 License
This project is licensed under the MIT License.
