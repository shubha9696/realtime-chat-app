import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { 
  Send, 
  MessageSquare, 
  LogOut, 
  Hash, 
  User, 
  Wifi, 
  WifiOff, 
  Menu, 
  X 
} from 'lucide-react';
import './App.css';

// Interface definitions
interface Message {
  id: string;
  username: string;
  text: string;
  time: string;
  system: boolean;
  senderId?: string;
}

interface RoomUser {
  id: string;
  username: string;
}

interface TypingUser {
  username: string;
  userId: string;
}

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

// Predefined room tags for lobby shortcuts
const POPULAR_ROOMS = ['General', 'Tech Talk', 'Gaming', 'Random', 'Anime', 'Movies'];

function App() {
  // Lobby State
  const [username, setUsername] = useState('');
  const [room, setRoom] = useState('General');
  const [isJoined, setIsJoined] = useState(false);

  // Chat State
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState('');
  const [roomUsers, setRoomUsers] = useState<RoomUser[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Refs
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<any>(null);

  // Connect to Socket.io when entering the room
  useEffect(() => {
    if (!isJoined) return;

    // Create Socket connection
    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    // Connection handlers
    socket.on('connect', () => {
      setIsConnected(true);
      // Join room once connected
      socket.emit('join_room', { username, room });
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    // Listen for incoming messages
    socket.on('message', (message: Message) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    // Listen for updated room user list
    socket.on('room_users', ({ users }: { room: string; users: RoomUser[] }) => {
      setRoomUsers(users);
    });

    // Listen for other users typing status
    socket.on('user_typing', ({ username: typingUser, isTyping: userIsTyping, userId }: { username: string; isTyping: boolean; userId: string }) => {
      setTypingUsers((prev) => {
        if (userIsTyping) {
          // Add user if not already in the list
          if (prev.some((u) => u.userId === userId)) return prev;
          return [...prev, { username: typingUser, userId }];
        } else {
          // Remove user
          return prev.filter((u) => u.userId !== userId);
        }
      });
    });

    // Cleanup on unmount or when leaving room
    return () => {
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
      setMessages([]);
      setRoomUsers([]);
      setTypingUsers([]);
    };
  }, [isJoined, username, room]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  // Handle joining room
  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && room.trim()) {
      setIsJoined(true);
    }
  };

  // Handle sending a message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !socketRef.current) return;

    // Emit message to backend
    socketRef.current.emit('send_message', { text: messageText });
    setMessageText('');

    // Stop typing notification immediately
    if (isTyping && socketRef.current) {
      socketRef.current.emit('typing', { isTyping: false });
      setIsTyping(false);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  // Handle typing input change & notify socket
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageText(e.target.value);

    if (!socketRef.current) return;

    // If user wasn't typing, notify server that they started
    if (!isTyping) {
      setIsTyping(true);
      socketRef.current.emit('typing', { isTyping: true });
    }

    // Reset/Setup timeout to detect when user stops typing
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (socketRef.current) {
        socketRef.current.emit('typing', { isTyping: false });
        setIsTyping(false);
      }
    }, 2000);
  };

  // Leave current room
  const handleLeaveRoom = () => {
    setIsJoined(false);
    setMobileSidebarOpen(false);
  };

  // Get active users string for typing indicator
  const getTypingString = () => {
    if (typingUsers.length === 0) return '';
    if (typingUsers.length === 1) return `${typingUsers[0].username} is typing...`;
    if (typingUsers.length === 2) return `${typingUsers[0].username} and ${typingUsers[1].username} are typing...`;
    return 'Several people are typing...';
  };

  return (
    <div className="app-container">
      {!isJoined ? (
        /* Lobby Screen */
        <div className="lobby-card">
          <div className="lobby-header">
            <h1>SyncChat</h1>
            <p>Join a room to start chatting in real-time</p>
          </div>

          <form onSubmit={handleJoin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label htmlFor="username">Your Username</label>
              <div className="input-container">
                <User size={18} className="input-icon" />
                <input
                  id="username"
                  type="text"
                  placeholder="Enter your nickname..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={15}
                  required
                  className="input-field"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="room">Room Name</label>
              <div className="input-container">
                <Hash size={18} className="input-icon" />
                <input
                  id="room"
                  type="text"
                  placeholder="e.g. general, gaming..."
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  maxLength={20}
                  required
                  className="input-field"
                  autoComplete="off"
                />
              </div>
              <div className="room-tags">
                {POPULAR_ROOMS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="room-tag"
                    onClick={() => setRoom(tag)}
                  >
                    #{tag.toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem' }}>
              <MessageSquare size={18} />
              Join Room
            </button>
          </form>
        </div>
      ) : (
        /* Chat Window Screen */
        <div className="chat-window">
          {/* Mobile Sidebar Backdrop */}
          {mobileSidebarOpen && (
            <div 
              className="sidebar-backdrop" 
              onClick={() => setMobileSidebarOpen(false)} 
            />
          )}

          {/* Sidebar */}
          <aside className={`chat-sidebar ${mobileSidebarOpen ? 'active' : ''}`}>
            <div className="sidebar-header">
              <MessageSquare size={22} className="logo-icon" />
              <span className="app-title">SyncChat</span>
            </div>

            <div className="current-room-info">
              <span className="current-room-label">Active Room</span>
              <span className="current-room-name">
                <Hash size={16} style={{ color: 'var(--accent-color)' }} />
                {room}
              </span>
            </div>

            <div className="users-list-container">
              <div className="users-title">
                <span>Active Users</span>
                <span className="users-count">{roomUsers.length}</span>
              </div>
              <div className="users-list">
                {roomUsers.map((u) => {
                  const isCurrentUser = u.username === username;
                  return (
                    <div 
                      key={u.id} 
                      className={`user-item ${isCurrentUser ? 'self' : 'other'}`}
                    >
                      <div className="user-avatar">
                        {u.username.substring(0, 2).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: isCurrentUser ? '600' : 'normal' }}>
                        {u.username} {isCurrentUser && ' (You)'}
                      </span>
                      {!isCurrentUser && <div className="status-dot" />}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="sidebar-footer">
              <div className="current-user-card">
                <div className="user-avatar" style={{ background: 'var(--accent-color)', color: 'white', border: 'none' }}>
                  {username.substring(0, 2).toUpperCase()}
                </div>
                <div className="current-user-details">
                  <span className="current-username">{username}</span>
                  <span className="connection-status">
                    <span className={`connection-status-dot ${!isConnected ? 'disconnected' : ''}`} />
                    {isConnected ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
              </div>
              <button onClick={handleLeaveRoom} className="btn-leave">
                <LogOut size={16} />
                Leave Room
              </button>
            </div>
          </aside>

          {/* Chat Main Area */}
          <main className="chat-main">
            {/* Chat Header */}
            <header className="chat-header">
              <div className="mobile-header">
                <button 
                  onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}
                >
                  {mobileSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </div>

              <div className="chat-room-title">
                <Hash size={20} style={{ color: 'var(--accent-color)' }} />
                <h2>{room}</h2>
              </div>

              <div className="chat-room-meta">
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  {isConnected ? (
                    <Wifi size={16} style={{ color: 'var(--success-color)' }} />
                  ) : (
                    <WifiOff size={16} style={{ color: 'var(--danger-color)' }} />
                  )}
                  {roomUsers.length} online
                </span>
              </div>
            </header>

            {/* Chat Messages */}
            <div className="chat-messages">
              {messages.map((msg) => {
                if (msg.system) {
                  return (
                    <div key={msg.id} className="message-system">
                      {msg.text}
                    </div>
                  );
                }

                const isSelf = msg.username === username;
                return (
                  <div 
                    key={msg.id} 
                    className={`message-wrapper ${isSelf ? 'self' : 'other'}`}
                  >
                    <div className="message-metadata">
                      <span className="message-sender">{msg.username}</span>
                      <span className="message-time">{msg.time}</span>
                    </div>
                    <div className="message-bubble">
                      {msg.text}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Typing Indicator */}
            <div className="typing-container">
              {typingUsers.length > 0 && (
                <>
                  <span>{getTypingString()}</span>
                  <div className="typing-indicator">
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                  </div>
                </>
              )}
            </div>

            {/* Chat Input Area */}
            <div className="chat-input-area">
              <form onSubmit={handleSendMessage} className="chat-form">
                <div className="chat-input-wrapper">
                  <input
                    type="text"
                    placeholder={`Message #${room.toLowerCase()}...`}
                    value={messageText}
                    onChange={handleInputChange}
                    className="chat-input"
                    maxLength={1000}
                    autoComplete="off"
                    disabled={!isConnected}
                  />
                </div>
                <button 
                  type="submit" 
                  className="btn-send"
                  disabled={!messageText.trim() || !isConnected}
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
