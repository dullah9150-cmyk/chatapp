import React from 'react';
import { getInitials, getAvatarColor } from '../utils/helpers';

const Avatar = ({ name = '', size = 40, online = false, className = '' }) => {
  const initials = getInitials(name);
  const bg = getAvatarColor(name);

  return (
    <div className={`avatar-wrapper ${className}`} style={{ width: size, height: size }}>
      <div
        className="avatar"
        style={{
          width: size,
          height: size,
          backgroundColor: bg,
          fontSize: size * 0.36,
        }}
      >
        {initials}
      </div>
      {online !== null && (
        <span className={`presence-dot ${online ? 'online' : 'offline'}`} />
      )}
    </div>
  );
};

export default Avatar;
