import React from 'react';

const Card = ({ children, className = '', testId }) => {
  return (
    <div
      data-testid={testId}
      className={`bg-dark-card rounded-lg shadow-lg p-6 border border-dark-lighter ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;