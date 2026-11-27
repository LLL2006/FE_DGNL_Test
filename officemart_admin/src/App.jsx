import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProductListPage from './pages/ProductListPage.jsx';
import ProductFormPage from './pages/ProductFormPage.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  return (
    <div className="app-container">
      <header>
        <h2>OfficeMart Admin</h2>
      </header>

      <Toast message={toastMessage} />

      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<ProductListPage showToast={showToast} />} />
          <Route path="/products/new" element={<ProductFormPage showToast={showToast} />} />
          <Route path="/products/:id/edit" element={<ProductFormPage showToast={showToast} />} />
          <Route path="*" element={<Navigate to="/products" replace />} />
        </Routes>
      </main>
    </div>
  );
}
