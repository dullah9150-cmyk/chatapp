import React, { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const ChatContext = createContext();
const API = process.env.REACT_APP_API_URL || '/api';

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState({}); // { userId: [messages] }
  const [unreadCounts, setUnreadCounts] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);
  const [users, setUsers] = useState([]);

  const fetchUsers = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/users`);
      setUsers(data);
      return data;
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchMessages = useCallback(async (userId) => {
    try {
      const { data } = await axios.get(`${API}/messages/${userId}`);
      setMessages(prev => ({ ...prev, [userId]: data }));
      // Clear unread for this user
      setUnreadCounts(prev => ({ ...prev, [userId]: 0 }));
      return data;
    } catch (err) {
      console.error(err);
      return [];
    }
  }, []);

  const fetchUnreadCounts = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/messages/unread/count`);
      setUnreadCounts(data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const addMessage = useCallback((userId, message) => {
    setMessages(prev => ({
      ...prev,
      [userId]: [...(prev[userId] || []), message],
    }));
  }, []);

  const incrementUnread = useCallback((senderId) => {
    setUnreadCounts(prev => ({
      ...prev,
      [senderId]: (prev[senderId] || 0) + 1,
    }));
  }, []);

  const updateMessage = useCallback((userId, tempId, newMessage) => {
    setMessages(prev => ({
      ...prev,
      [userId]: (prev[userId] || []).map(m =>
        m._id === tempId || m.tempId === tempId ? newMessage : m
      ),
    }));
  }, []);

  return (
    <ChatContext.Provider value={{
      messages, users, selectedUser, unreadCounts,
      setSelectedUser, fetchUsers, fetchMessages,
      fetchUnreadCounts, addMessage, incrementUnread, updateMessage,
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
