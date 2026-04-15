import React from 'react';
import { formatTime } from '../utils/helpers';

const MessageBubble = ({ message, isMine, showDate, dateLabel }) => {
  const isPending = message._id?.startsWith?.('temp_');

  return (
    <>
      {showDate && (
        <div className="date-divider">
          <span>{dateLabel}</span>
        </div>
      )}
      <div className={`message-row ${isMine ? 'mine' : 'theirs'}`}>
        <div className={`bubble ${isMine ? 'bubble-mine' : 'bubble-theirs'} ${isPending ? 'bubble-pending' : ''}`}>
          <p className="bubble-text">{message.message}</p>
          <div className="bubble-meta">
            <span className="bubble-time">{formatTime(message.createdAt || new Date())}</span>
            {isMine && (
              <span className="bubble-status">
                {isPending ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                ) : message.seen ? (
                  <svg width="14" height="10" viewBox="0 0 24 16" fill="none" stroke="#4fc3f7" strokeWidth="2.5">
                    <polyline points="1 8 6 13 14 4" />
                    <polyline points="9 8 14 13 22 4" />
                  </svg>
                ) : (
                  <svg width="14" height="10" viewBox="0 0 24 16" fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.6">
                    <polyline points="1 8 6 13 14 4" />
                    <polyline points="9 8 14 13 22 4" />
                  </svg>
                )}
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default MessageBubble;
