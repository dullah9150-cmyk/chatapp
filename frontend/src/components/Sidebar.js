import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useSocket } from '../context/SocketContext';
import Avatar from './Avatar';
import { formatTime } from '../utils/helpers';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { users, selectedUser, setSelectedUser, fetchUsers, unreadCounts, messages } = useChat();
  const { onlineUsers } = useSocket();
  const [search, setSearch] = useState('');

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const getLastMessage = (userId) => {
    const msgs = messages[userId];
    if (!msgs || msgs.length === 0) return null;
    return msgs[msgs.length - 1];
  };

  const sortedUsers = [...filtered].sort((a, b) => {
    const aOnline = onlineUsers.includes(a._id);
    const bOnline = onlineUsers.includes(b._id);
    if (aOnline !== bOnline) return bOnline - aOnline;
    const aMsg = getLastMessage(a._id);
    const bMsg = getLastMessage(b._id);
    if (aMsg && bMsg) return new Date(bMsg.createdAt) - new Date(aMsg.createdAt);
    if (aMsg) return -1;
    if (bMsg) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <span className="brand-icon">💬</span>
          <span className="brand-name">Chat Application</span>
        </div>
        <button className="icon-btn logout-btn" onClick={logout} title="Sign out">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>

      {/* Current User */}
      <div className="sidebar-me">
        <Avatar name={user?.name} size={38} online={true} />
        <div className="sidebar-me-info">
          <span className="sidebar-me-name">{user?.name}</span>
          <span className="sidebar-me-status">● Active now</span>
        </div>
      </div>

      {/* Search */}
      <div className="sidebar-search">
        <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="Search conversations..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Online count */}
      <div className="sidebar-section-label">
        <span>Messages</span>
        <span className="online-pill">{onlineUsers.filter(id => id !== user?._id).length} online</span>
      </div>

      {/* User list */}
      <ul className="user-list">
        {sortedUsers.map(u => {
          const isOnline = onlineUsers.includes(u._id);
          const isSelected = selectedUser?._id === u._id;
          const lastMsg = getLastMessage(u._id);
          const unread = unreadCounts[u._id] || 0;

          return (
            <li
              key={u._id}
              className={`user-item ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedUser(u)}
            >
              <Avatar name={u.name} size={44} online={isOnline} />
              <div className="user-item-info">
                <div className="user-item-row">
                  <span className="user-item-name">{u.name}</span>
                  {lastMsg && (
                    <span className="user-item-time">{formatTime(lastMsg.createdAt)}</span>
                  )}
                </div>
                <div className="user-item-row">
                  <span className="user-item-preview">
                    {lastMsg
                      ? (lastMsg.senderId?._id === user?._id || lastMsg.senderId === user?._id
                        ? `You: ${lastMsg.message}`
                        : lastMsg.message)
                      : (isOnline ? 'Online now' : 'Tap to chat')}
                  </span>
                  {unread > 0 && (
                    <span className="unread-badge">{unread > 99 ? '99+' : unread}</span>
                  )}
                </div>
              </div>
            </li>
          );
        })}
        {sortedUsers.length === 0 && (
          <li className="no-users">No users found</li>
        )}
      </ul>
    </aside>
  );
};

export default Sidebar;
