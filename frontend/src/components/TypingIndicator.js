import React from 'react';

const TypingIndicator = ({ name }) => (
  <div className="message-row theirs">
    <div className="bubble bubble-theirs typing-bubble">
      <div className="typing-dots">
        <span /><span /><span />
      </div>
    </div>
  </div>
);

export default TypingIndicator;
