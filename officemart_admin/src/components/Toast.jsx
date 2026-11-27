import React from 'react';

export default function Toast({ message }) {
  if (!message) return null;

  return (
    <div
      data-testid="toast"
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        backgroundColor: '#16a34a',
        color: '#ffffff',
        padding: '12px 24px',
        borderRadius: '6px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        zIndex: 9999,
        fontWeight: 500,
        fontSize: '14px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <span>✓</span>
      <span>{message}</span>
    </div>
  );
}
