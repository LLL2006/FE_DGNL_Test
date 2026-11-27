import React from 'react';
import { categoryNames } from '../data/sample.js';

export default function ProductRow({ product, onEdit, onDelete, categoriesMap }) {
  if (!product) return null;

  // Định dạng giá kiểu Việt Nam: 1290000 -> 1.290.000 ₫
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN').format(price) + ' ₫';
  };

  // Lấy tên danh mục từ categoriesMap (nếu có) hoặc categoryNames trong sample.js
  const getCategoryName = (catId) => {
    if (categoriesMap && categoriesMap[catId]) return categoriesMap[catId];
    return categoryNames[catId] || catId;
  };

  return (
    <tr data-testid="product-row" className="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{getCategoryName(product.category)}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {Number(product.stock) === 0 ? (
          <span style={{ color: '#dc2626', fontWeight: 600 }}>Hết hàng</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={`status-badge ${product.status === 'active' ? 'status-active' : 'status-inactive'}`}
        >
          {product.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác" className="action-buttons">
        <button
          type="button"
          data-testid="edit-button"
          className="btn btn-edit"
          onClick={() => onEdit && onEdit(product.id)}
        >
          Sửa
        </button>
        <button
          type="button"
          data-testid="delete-button"
          className="btn btn-delete"
          onClick={() => onDelete && onDelete(product)}
        >
          Xoá
        </button>
      </td>
    </tr>
  );
}
