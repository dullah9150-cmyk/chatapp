import React, { useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import { useChat } from '../context/ChatContext';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

const Chat = () => {
  const { fetchUnreadCounts, addMessage, incrementUnread, selectedUser } = useChat();
  const { on, off } = useSocket();
  const { user } = useAuth();

  useEffect(() => { fetchUnreadCounts(); }, [fetchUnreadCounts]);

  // Handle messages from users not currently selected
  useEffect(() => {
    const handleReceive = (msg) => {
      const senderId = msg.senderId?._id || msg.senderId;
      if (!selectedUser || senderId !== selectedUser._id) {
        incrementUnread(senderId);
      }
    };
    on('receive_message', handleReceive);
    return () => off('receive_message', handleReceive);
  }, [on, off, selectedUser, incrementUnread]);

  return (
    <div className="chat-layout">
      <Sidebar />
      <ChatWindow />
    </div>
  );
};

export default Chat;
