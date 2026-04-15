import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useSocket } from '../context/SocketContext';
import Avatar from './Avatar';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { generateTempId, formatDate } from '../utils/helpers';

const TYPING_TIMEOUT = 2000;

const ChatWindow = () => {
  const { user } = useAuth();
  const { selectedUser, messages, fetchMessages, addMessage, updateMessage, incrementUnread } = useChat();
  const { emit, on, off, onlineUsers } = useSocket();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false); // other user typing
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false); // my typing state

  const chatMessages = selectedUser ? (messages[selectedUser._id] || []) : [];
  const isOnline = selectedUser && onlineUsers.includes(selectedUser._id);

  // Load history
  useEffect(() => {
    if (!selectedUser) return;
    setLoading(true);
    setIsTyping(false);
    fetchMessages(selectedUser._id).finally(() => setLoading(false));
  }, [selectedUser, fetchMessages]);

  // Socket event listeners
  useEffect(() => {
    if (!selectedUser) return;

    const handleReceive = (msg) => {
      const senderId = msg.senderId?._id || msg.senderId;
      if (senderId === selectedUser._id) {
        addMessage(selectedUser._id, msg);
        emit('mark_seen', { senderId: selectedUser._id });
      } else {
        // Message from someone else
        incrementUnread(senderId);
      }
    };

    const handleSent = (msg) => {
      updateMessage(selectedUser._id, msg.tempId, msg);
    };

    const handleTypingStart = ({ senderId }) => {
      if (senderId === selectedUser._id) setIsTyping(true);
    };

    const handleTypingStop = ({ senderId }) => {
      if (senderId === selectedUser._id) setIsTyping(false);
    };

    const handleSeen = () => {
      // Could update individual message seen status here
    };

    on('receive_message', handleReceive);
    on('message_sent', handleSent);
    on('typing_start', handleTypingStart);
    on('typing_stop', handleTypingStop);
    on('messages_seen', handleSeen);

    return () => {
      off('receive_message', handleReceive);
      off('message_sent', handleSent);
      off('typing_start', handleTypingStart);
      off('typing_stop', handleTypingStop);
      off('messages_seen', handleSeen);
    };
  }, [selectedUser, on, off, emit, addMessage, updateMessage, incrementUnread]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (!selectedUser) return;

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      emit('typing_start', { receiverId: selectedUser._id });
    }

    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      isTypingRef.current = false;
      emit('typing_stop', { receiverId: selectedUser._id });
    }, TYPING_TIMEOUT);
  };

  const sendMessage = useCallback(() => {
    const text = input.trim();
    if (!text || !selectedUser) return;

    // Stop typing indicator
    clearTimeout(typingTimerRef.current);
    if (isTypingRef.current) {
      isTypingRef.current = false;
      emit('typing_stop', { receiverId: selectedUser._id });
    }

    const tempId = generateTempId();
    const optimistic = {
      _id: tempId,
      tempId,
      senderId: { _id: user._id, name: user.name },
      receiverId: selectedUser._id,
      message: text,
      seen: false,
      createdAt: new Date().toISOString(),
    };

    addMessage(selectedUser._id, optimistic);
    setInput('');

    emit('send_message', {
      receiverId: selectedUser._id,
      message: text,
      tempId,
    });
  }, [input, selectedUser, user, emit, addMessage]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Group messages by date
  const groupedMessages = [];
  let lastDate = null;
  chatMessages.forEach((msg, idx) => {
    const msgDate = formatDate(msg.createdAt || new Date());
    const showDate = msgDate !== lastDate;
    if (showDate) lastDate = msgDate;
    groupedMessages.push({ msg, showDate, dateLabel: msgDate });
  });

  if (!selectedUser) {
    return (
      <div className="chat-empty">
        <div className="chat-empty-inner">
          <div className="chat-empty-icon">💬</div>
          <h2>Select a conversation</h2>
          <p>Choose from your contacts on the left to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-user">
          <Avatar name={selectedUser.name} size={40} online={isOnline} />
          <div className="chat-header-info">
            <span className="chat-header-name">{selectedUser.name}</span>
            <span className={`chat-header-status ${isOnline ? 'status-online' : 'status-offline'}`}>
              {isTyping
                ? 'typing...'
                : isOnline ? 'Active now' : 'Offline'}
            </span>
          </div>
        </div>
        <div className="chat-header-actions">
          <button className="icon-btn" title="Voice call">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012.18 1h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 8.15a16 16 0 006.94 6.94l1.51-1.52a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
            </svg>
          </button>
          <button className="icon-btn" title="Video call">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="messages-area">
        {loading ? (
          <div className="messages-loading">
            <div className="loading-dots"><span /><span /><span /></div>
          </div>
        ) : chatMessages.length === 0 ? (
          <div className="messages-empty">
            <Avatar name={selectedUser.name} size={64} online={isOnline} />
            <p className="messages-empty-name">{selectedUser.name}</p>
            <p className="messages-empty-hint">No messages yet. Say hello! 👋</p>
          </div>
        ) : (
          groupedMessages.map(({ msg, showDate, dateLabel }, idx) => (
            <MessageBubble
              key={msg._id || idx}
              message={msg}
              isMine={(msg.senderId?._id || msg.senderId) === user._id}
              showDate={showDate}
              dateLabel={dateLabel}
            />
          ))
        )}
        {isTyping && <TypingIndicator name={selectedUser.name} />}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <button className="icon-btn attach-btn" title="Attach file">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
          </svg>
        </button>
        <textarea
          className="chat-input"
          placeholder={`Message ${selectedUser.name}...`}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          rows={1}
        />
        <button
          className={`send-btn ${input.trim() ? 'send-active' : ''}`}
          onClick={sendMessage}
          disabled={!input.trim()}
          title="Send message"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
