import React from 'react';

const Button = ({ children, variant = 'primary', onClick, className = '', disabled = false, testId, type = 'button' }) => {
  const variants = {
    primary: 'bg-primary text-dark hover:bg-yellow-600 font-semibold',
    secondary: 'bg-dark-lighter text-white hover:bg-dark-card border border-primary',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    outline: 'border-2 border-primary text-primary hover:bg-primary hover:text-dark',
  };

  return (
    <button
      type={type}
      data-testid={testId}
      onClick={onClick}
      disabled={disabled}
      className={`px-6 py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;