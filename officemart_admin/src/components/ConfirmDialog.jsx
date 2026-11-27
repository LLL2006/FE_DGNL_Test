import React from 'react';

export default function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      <div
        data-testid="confirm-dialog"
        style={{
          background: '#ffffff',
          borderRadius: '8px',
          padding: '24px',
          maxWidth: '420px',
          width: '90%',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        }}
      >
        <h3 style={{ margin: '0 0 12px 0', fontSize: '18px' }}>{title || 'Xác nhận'}</h3>
        <p style={{ margin: '0 0 20px 0', color: '#4b5563', lineHeight: 1.5 }}>
          {message || 'Bạn có chắc chắn muốn thực hiện thao tác này?'}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button
            type="button"
            data-testid="confirm-no"
            className="btn"
            onClick={onCancel}
          >
            Huỷ
          </button>
          <button
            type="button"
            data-testid="confirm-yes"
            className="btn btn-delete"
            onClick={onConfirm}
          >
            Đồng ý
          </button>
        </div>
      </div>
    </div>
  );
}
