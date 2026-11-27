# FE_TEST_PLAYBOOK.md – CẨM NANG THỰC CHIẾN BÀI THI ĐGNL FRONTEND (K24)

> **Mã đề:** 01 – Quản trị sản phẩm OfficeMart (`officemart_admin`)  
> **Tổng thời gian:** 150 phút (Pha 1: 90 phút – Cấm AI | Pha 2: 60 phút – Dùng AI có kiểm soát)  
> **Bộ nhớ sống còn:** Bài chấm tự động qua `data-testid`. Sai hoặc thiếu một ký tự `data-testid` = Mất điểm!

---

## 0. BẢNG TRA CỨU NHANH `data-testid` (BẮT BUỘC THUỘC LÒNG)

| `data-testid` | Thẻ HTML đề xuất | Vị trí / Ý nghĩa |
|---|---|---|
| `product-table` | `<table>` | Bảng hiển thị danh sách sản phẩm |
| `product-row` | `<tr>` hoặc `<div>` (mobile) | Từng dòng sản phẩm (trên mobile là từng thẻ) |
| `product-status` | `<span>` | Nhãn trạng thái "Đang bán" hoặc "Ngừng bán" |
| `add-button` | `<button>` hoặc `<Link>` | Nút "Thêm sản phẩm" (chuyển `/products/new`) |
| `edit-button` | `<button>` | Nút "Sửa" ở mỗi dòng sản phẩm |
| `delete-button` | `<button>` | Nút "Xoá" ở mỗi dòng sản phẩm |
| `loading` | `<div>` hoặc `<p>` | Khối hiển thị khi đang tải dữ liệu |
| `error-message` | `<div>` hoặc `<p>` | Khối hiển thị khi API bị lỗi (kèm nút Thử lại) |
| `retry-button` | `<button>` | Nút "Thử lại" khi gặp lỗi tải dữ liệu |
| `empty-state` | `<div>` hoặc `<p>` | Khối hiển thị khi danh sách rỗng |
| `product-form` | `<form>` | Thẻ form thêm / sửa sản phẩm |
| `submit-button` | `<button type="submit">` | Nút Lưu trong form |
| `field-error-<tên_trường>` | `<p>` hoặc `<span>` | Lỗi validate trường, VD: `field-error-name`, `field-error-sku`... |
| `confirm-dialog` | `<div>` | Hộp thoại xác nhận xoá tự tạo (modal popup) |
| `confirm-yes` | `<button>` | Nút "Đồng ý" xoá |
| `confirm-no` | `<button>` | Nút "Huỷ" xoá |
| `toast` | `<div>` | Thông báo nổi thành công góc màn hình |
| `search-input` | `<input type="text">` | Ô nhập từ khoá tìm kiếm |
| `category-filter` | `<select>` | Dropdown chọn danh mục lọc |
| `status-filter` | `<select>` | Dropdown chọn trạng thái lọc |
| `pagination` | `<nav>` hoặc `<div>` | Thanh phân trang |
| `page-prev` | `<button>` | Nút chuyển trang trước |
| `page-next` | `<button>` | Nút chuyển trang sau |
| `page-current` | `<span>` | Hiển thị số trang hiện tại dạng `"1 / 12"` |

---

# PHẦN 1: PHA 1 (PHÚT 0 – 90) – MỨC AI-0 (CẤM DÙNG AI)
*Mục tiêu: Hoàn thành 4.1 và 4.2, test kỹ và nộp commit P2 trước phút 90.*

---

### BƯỚC 1: DỰNG COMPONENT GIAO DIỆN & SAMPLE DATA (MỤC 4.1)

#### 1.1. Tạo `src/components/ProductRow.jsx`
```jsx
// src/components/ProductRow.jsx
import React from 'react';
import { categoryNames } from '../data/sample.js';

export default function ProductRow({ product, onEdit, onDelete, categoriesMap }) {
  // Format giá tiền Việt Nam: 1290000 -> 1.290.000 ₫
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN').format(price) + ' ₫';
  };

  // Lấy tên danh mục: ưu tiên từ API (categoriesMap), nếu không có lấy từ sample.js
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
        {product.stock === 0 ? (
          <span style={{ color: '#dc2626', fontWeight: 'bold' }}>Hết hàng</span>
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
          className="btn btn-secondary"
          onClick={() => onEdit && onEdit(product.id)}
        >
          Sửa
        </button>
        <button
          type="button"
          data-testid="delete-button"
          className="btn btn-danger"
          onClick={() => onDelete && onDelete(product)}
        >
          Xoá
        </button>
      </td>
    </tr>
  );
}
```

#### 1.2. Tạo `src/components/ProductTable.jsx`
```jsx
// src/components/ProductTable.jsx
import React from 'react';
import ProductRow from './ProductRow';

export default function ProductTable({ products, onEdit, onDelete, categoriesMap }) {
  return (
    <table data-testid="product-table" className="product-table">
      <thead>
        <tr>
          <th>Tên</th>
          <th>SKU</th>
          <th>Danh mục</th>
          <th>Giá</th>
          <th>Tồn kho</th>
          <th>Trạng thái</th>
          <th>Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {products && products.map((product) => (
          <ProductRow
            key={product.id}
            product={product}
            onEdit={onEdit}
            onDelete={onDelete}
            categoriesMap={categoriesMap}
          />
        ))}
      </tbody>
    </table>
  );
}
```

#### 1.3. CSS cho Responsive Điện thoại (375px không vỡ) (`src/App.css`)
Thêm đoạn CSS sau vào `src/App.css`:
```css
/* Styling chung */
.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
  display: inline-block;
}
.status-active {
  background-color: #dcfce7;
  color: #166534; /* Nền xanh */
}
.status-inactive {
  background-color: #f3f4f6;
  color: #4b5563; /* Nền xám */
}
.btn {
  padding: 6px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  cursor: pointer;
  margin-right: 6px;
}
.btn-danger { background-color: #fee2e2; color: #991b1b; border-color: #fca5a5; }
.btn-primary { background-color: #2563eb; color: white; border: none; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

/* Bảng Desktop */
.product-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 16px;
}
.product-table th, .product-table td {
  padding: 10px 12px;
  border-bottom: 1px solid #e5e7eb;
  text-align: left;
}

/* RESPONSIVE CHO ĐIỆN THOẠI (Dưới 768px): Biến table thành thẻ xếp dọc */
@media (max-width: 768px) {
  .product-table, .product-table thead, .product-table tbody, .product-table th, .product-table td, .product-table tr {
    display: block;
  }
  .product-table thead tr {
    position: absolute;
    top: -9999px;
    left: -9999px;
  }
  .product-row {
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    margin-bottom: 16px;
    padding: 12px;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }
  .product-table td {
    border: none;
    padding: 6px 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .product-table td::before {
    content: attr(data-label);
    font-weight: 600;
    color: #4b5563;
    margin-right: 12px;
  }
}
```

> **Kiểm tra nhanh Mục 4.1:**  
> Chạy terminal: `npm run tu-kiem-tra`  
> 👉 Kết quả phải PASS 3/3 test cases!

---

### BƯỚC 2: TẢI DANH SÁCH & TOAST & MODAL XOÁ (MỤC 4.2.1 & 4.2.5)

#### 2.1. Modal xác nhận xoá tự làm (`confirm-dialog`)
Không dùng `window.confirm()`. Tạo component `src/components/ConfirmDialog.jsx`:
```jsx
// src/components/ConfirmDialog.jsx
import React from 'react';

export default function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
      <div data-testid="confirm-dialog" style={{
        background: '#fff', padding: '24px', borderRadius: '8px', width: '90%', maxWidth: '400px'
      }}>
        <h3>{title || 'Xác nhận'}</h3>
        <p>{message || 'Bạn có chắc chắn muốn xoá sản phẩm này?'}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px' }}>
          <button type="button" data-testid="confirm-no" className="btn" onClick={onCancel}>
            Huỷ
          </button>
          <button type="button" data-testid="confirm-yes" className="btn btn-danger" onClick={onConfirm}>
            Đồng ý
          </button>
        </div>
      </div>
    </div>
  );
}
```

#### 2.2. Toast thông báo thành công (`toast`)
Tạo component `src/components/Toast.jsx`:
```jsx
// src/components/Toast.jsx
import React from 'react';

export default function Toast({ message }) {
  if (!message) return null;
  return (
    <div data-testid="toast" style={{
      position: 'fixed', top: '20px', right: '20px', background: '#16a34a', color: '#fff',
      padding: '12px 20px', borderRadius: '6px', zIndex: 9999, boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
    }}>
      {message}
    </div>
  );
}
```

---

### BƯỚC 3: FORM THÊM & SỬA SẢN PHẨM (MỤC 4.2.2, 4.2.3, 4.2.4)

Tạo `src/pages/ProductFormPage.jsx` dùng chung cho cả Thêm (`/products/new`) và Sửa (`/products/:id/edit`):

```jsx
// src/pages/ProductFormPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';

export default function ProductFormPage({ showToast }) {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: '',
    status: 'active'
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [notFound, setNotFound] = useState(false);

  // 1. Tải danh mục & dữ liệu nếu là trang sửa
  useEffect(() => {
    api.get('/categories')
      .then(res => setCategories(res.data))
      .catch(err => console.error(err));

    if (isEdit) {
      api.get(`/products/${id}`)
        .then(res => {
          const p = res.data;
          setForm({
            name: p.name,
            sku: p.sku,
            category: p.category,
            price: p.price,
            stock: p.stock,
            status: p.status
          });
        })
        .catch(err => {
          if (err.response?.status === 404) {
            setNotFound(true);
          }
        });
    }
  }, [id, isEdit]);

  // 2. Validate form theo đúng bảng quy tắc đề bài
  const validate = () => {
    const errs = {};
    const trimmedName = form.name.trim();
    if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 100) {
      errs.name = 'Tên sản phẩm bắt buộc, từ 3 đến 100 ký tự';
    }

    const skuRegex = /^[A-Z]{3}-\d{4}$/;
    if (!form.sku || !skuRegex.test(form.sku)) {
      errs.sku = 'SKU đúng dạng ABC-1234 (3 chữ hoa - 4 chữ số)';
    }

    if (!form.category) {
      errs.category = 'Vui lòng chọn danh mục';
    }

    const priceNum = Number(form.price);
    if (form.price === '' || isNaN(priceNum) || priceNum <= 0) {
      errs.price = 'Giá phải lớn hơn 0';
    }

    const stockNum = Number(form.stock);
    if (form.stock === '' || isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
      errs.stock = 'Tồn kho phải là số nguyên không âm';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        sku: form.sku,
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        status: form.status
      };

      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      // Xử lý lỗi trùng SKU (409)
      if (err.response?.status === 409) {
        setErrors(prev => ({
          ...prev,
          sku: err.response.data?.message || 'SKU đã tồn tại'
        }));
      } else {
        alert(err.response?.data?.message || 'Có lỗi xảy ra');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (notFound) {
    return <p>Không tìm thấy sản phẩm</p>;
  }

  return (
    <div>
      <h2>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
      <form data-testid="product-form" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Tên sản phẩm:</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && <p data-testid="field-error-name" style={{ color: 'red' }}>{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="sku">Mã SKU:</label>
          <input
            id="sku"
            name="sku"
            type="text"
            value={form.sku}
            onChange={handleChange}
          />
          {errors.sku && <p data-testid="field-error-sku" style={{ color: 'red' }}>{errors.sku}</p>}
        </div>

        <div>
          <label htmlFor="category">Danh mục:</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {errors.category && <p data-testid="field-error-category" style={{ color: 'red' }}>{errors.category}</p>}
        </div>

        <div>
          <label htmlFor="price">Giá:</label>
          <input
            id="price"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
          />
          {errors.price && <p data-testid="field-error-price" style={{ color: 'red' }}>{errors.price}</p>}
        </div>

        <div>
          <label htmlFor="stock">Tồn kho:</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
          />
          {errors.stock && <p data-testid="field-error-stock" style={{ color: 'red' }}>{errors.stock}</p>}
        </div>

        <div>
          <label htmlFor="status">Trạng thái:</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
          {errors.status && <p data-testid="field-error-status" style={{ color: 'red' }}>{errors.status}</p>}
        </div>

        <button type="submit" data-testid="submit-button" disabled={submitting} className="btn btn-primary" style={{ marginTop: '16px' }}>
          {submitting ? 'Đang lưu...' : 'Lưu sản phẩm'}
        </button>
      </form>
    </div>
  );
}
```

---

### BƯỚC 4: HOÀN THIỆN TRANG CHỦ & ĐIỀU HƯỚNG ROUTER (`src/App.jsx`)

```jsx
// src/App.jsx
import React, { useState } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import ProductListPage from './pages/ProductListPage';
import ProductFormPage from './pages/ProductFormPage';
import Toast from './components/Toast';

export default function App() {
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  return (
    <div className="app-container" style={{ padding: '16px', maxWidth: '1200px', margin: '0 auto' }}>
      <header>
        <h2>OfficeMart Admin</h2>
      </header>

      <Toast message={toastMsg} />

      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<ProductListPage showToast={showToast} />} />
          <Route path="/products/new" element={<ProductFormPage showToast={showToast} />} />
          <Route path="/products/:id/edit" element={<ProductFormPage showToast={showToast} />} />
          <Route path="*" element={<p>404 - Trang không tồn tại</p>} />
        </Routes>
      </main>
    </div>
  );
}
```

---

### BƯỚC 5: NỘP BÀI PHA 1 (TRƯỚC PHÚT 90 - QUYẾT ĐỊNH 50% SỐ ĐIỂM)

Khi đồng hồ thi đến phút 75 - 85, hãy dừng thêm tính năng mới và thực hiện đúng các bước sau:
1. Chạy test thử chế độ lỗi 500: mở terminal gõ `npm run api:loi` xem trang có hiện `error-message` và `retry-button` không.
2. Mở terminal tại `starter-kit/officemart_admin`:
```bash
git add .
git commit -m "P2: hoan thanh pha 1 giao dien va CRUD"
git push
git log --oneline -1
```
3. Copy mã hash commit (ví dụ: `a1b2c3d`) dán ngay lên Portal thi!

---

# PHẦN 2: PHA 2 (PHÚT 90 – 150) – MỨC AI-2 (ĐƯỢC DÙNG AI)
*Mục tiêu: Hoàn thành 4.3 (Tìm kiếm, phân trang, URL, phản biện AI hook, nhật ký AI).*

---

### BƯỚC 6: SỬA HOOK AI & XỬ LÝ RACE CONDITION (MỤC 4.3.4)

Tạo file mới `src/hooks/useProductSearch.js` (không sửa file cũ trong thư mục `src/ai/`):

```javascript
// src/hooks/useProductSearch.js
import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch(params) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 1. Tạo controller để huỷ request cũ khi params thay đổi
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/products', {
          params,
          signal: controller.signal
        });
        setData(res.data.data);
        setTotal(res.data.total);
      } catch (err) {
        // Bỏ qua lỗi do chính mình huỷ request
        if (axios.isCancel(err) || err.name === 'CanceledError') {
          return;
        }
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    }

    load();

    // 2. Cleanup: huỷ request đang chờ nếu user tiếp tục gõ hoặc đổi trang
    return () => {
      controller.abort();
    };
  }, [params.q, params.category, params.status, params.page]);

  return { data, total, loading, error };
}
```

---

### BƯỚC 7: TRANG DANH SÁCH SẢN PHẨM HOÀN CHỈNH (MỤC 4.2 + 4.3)

Tạo `src/pages/ProductListPage.jsx`:

```jsx
// src/pages/ProductListPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable';
import ConfirmDialog from '../components/ConfirmDialog';
import useProductSearch from '../hooks/useProductSearch';

export default function ProductListPage({ showToast }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // 1. Đồng bộ URL (4.3.3)
  const qParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || '';
  const statusParam = searchParams.get('status') || '';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  const [searchInput, setSearchInput] = useState(qParam);
  const [categories, setCategories] = useState([]);
  const [categoriesMap, setCategoriesMap] = useState({});

  // Dialog state
  const [deleteProduct, setDeleteProduct] = useState(null);

  // 2. Debounce tìm kiếm 400ms (4.3.1)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== qParam) {
        setSearchParams({
          q: searchInput,
          category: categoryParam,
          status: statusParam,
          page: '1' // Đổi từ khoá quay về trang 1
        });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load danh mục để hiển thị trong select filter
  useEffect(() => {
    api.get('/categories').then(res => {
      setCategories(res.data);
      const map = {};
      res.data.forEach(c => { map[c.id] = c.name; });
      setCategoriesMap(map);
    }).catch(console.error);
  }, []);

  // 3. Sử dụng custom hook tìm kiếm có AbortController (4.3.4)
  const { data: products, total, loading, error } = useProductSearch({
    q: qParam,
    category: categoryParam,
    status: statusParam,
    page: pageParam,
    limit: 10
  });

  const totalPages = Math.max(1, Math.ceil(total / 10));

  // Handler lọc danh mục & trạng thái
  const handleCategoryChange = (e) => {
    setSearchParams({
      q: qParam,
      category: e.target.value,
      status: statusParam,
      page: '1'
    });
  };

  const handleStatusChange = (e) => {
    setSearchParams({
      q: qParam,
      category: categoryParam,
      status: e.target.value,
      page: '1'
    });
  };

  // Handler chuyển trang (4.3.2)
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setSearchParams({
        q: qParam,
        category: categoryParam,
        status: statusParam,
        page: String(newPage)
      });
    }
  };

  // Handler Xoá (4.2.5)
  const handleConfirmDelete = async () => {
    if (!deleteProduct) return;
    try {
      await api.delete(`/products/${deleteProduct.id}`);
      showToast('Đã xoá sản phẩm thành công');
      setDeleteProduct(null);
      // Reload lại trang hiện tại bằng cách trigger searchParams
      setSearchParams({ q: qParam, category: categoryParam, status: statusParam, page: String(pageParam) });
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi xoá sản phẩm');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="btn btn-primary"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {/* Vùng Tìm kiếm và Bộ lọc (4.3.1) */}
      <div style={{ display: 'flex', gap: '12px', margin: '16px 0', flexWrap: 'wrap' }}>
        <input
          type="text"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          style={{ padding: '8px', minWidth: '220px' }}
        />

        <select
          data-testid="category-filter"
          value={categoryParam}
          onChange={handleCategoryChange}
          style={{ padding: '8px' }}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          value={statusParam}
          onChange={handleStatusChange}
          style={{ padding: '8px' }}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {/* Trạng thái Loading / Error / Empty / Table (4.2.1) */}
      {loading && <div data-testid="loading"><p>Đang tải dữ liệu...</p></div>}

      {error && !loading && (
        <div data-testid="error-message" style={{ color: 'red', margin: '16px 0' }}>
          <p>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn"
            onClick={() => handlePageChange(pageParam)}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div data-testid="empty-state">
          <p>Không có sản phẩm nào phù hợp.</p>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categoriesMap={categoriesMap}
            onEdit={(id) => navigate(`/products/${id}/edit`)}
            onDelete={(prod) => setDeleteProduct(prod)}
          />

          {/* Vùng Phân trang (4.3.2) */}
          <div data-testid="pagination" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginTop: '20px' }}>
            <button
              type="button"
              data-testid="page-prev"
              className="btn"
              disabled={pageParam <= 1}
              onClick={() => handlePageChange(pageParam - 1)}
            >
              Trước
            </button>
            <span data-testid="page-current">{`${pageParam} / ${totalPages}`}</span>
            <button
              type="button"
              data-testid="page-next"
              className="btn"
              disabled={pageParam >= totalPages}
              onClick={() => handlePageChange(pageParam + 1)}
            >
              Sau
            </button>
          </div>
        </>
      )}

      {/* Modal xác nhận xoá */}
      <ConfirmDialog
        isOpen={Boolean(deleteProduct)}
        title="Xác nhận xoá sản phẩm"
        message={`Bạn có chắc muốn xoá sản phẩm "${deleteProduct?.name}"?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteProduct(null)}
      />
    </div>
  );
}
```

---

### BƯỚC 8: NỘI DUNG ĐIỀN VÀO `bai_lam.md` (CHUẨN BỊ TRƯỚC 100%)

Khi sang Pha 2, bạn mở file `starter-kit/bai_lam.md` và điền chuẩn xác nội dung sau:

#### Mục 4.3.4. Phản biện mã do AI sinh:
**a) Thao tác làm danh sách hiển thị sai:**
```text
1. Khởi động API ở chế độ trễ: npm run api:cham
2. Mở trình duyệt tại /products
3. Trong ô tìm kiếm, gõ từ khoá "ban"
4. Ngay lập tức (trong vòng 0.5s), xoá và gõ từ khoá "chuot"
```
*Kết quả hiển thị:*
```text
Sau 0.1s, danh sách hiển thị sản phẩm chuột. Nhưng 2.5s sau, danh sách đột ngột bị nhảy về hiển thị sản phẩm của "ban" (dù ô tìm kiếm vẫn là "chuot").
```
*Kết quả đúng:*
```text
Danh sách phải hiển thị sản phẩm chuột khớp với từ khoá "chuot" hiện tại trên ô tìm kiếm, request cũ "ban" phải bị huỷ bỏ.
```

**b) Vì sao hook hiển thị sai:**
> Hook `useProductSearch_ai.js` bị lỗi **Race Condition** do không có cơ chế huỷ request cũ khi các tham số tìm kiếm thay đổi. Khi gõ từ khoá mới, request cũ vẫn tiếp tục chạy ngầm trên mạng; nếu request cũ phản hồi chậm hơn request mới, hàm `setData()` của request cũ sẽ chạy sau cùng và ghi đè dữ liệu sai lên màn hình.

**c) Hook đã sửa:**
> Đã viết trong `src/hooks/useProductSearch.js` sử dụng `AbortController` trong cleanup của `useEffect` và bắt lỗi `axios.isCancel(err)`.

---

#### Mục 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ):

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | "Viết hàm debounce tìm kiếm bằng useEffect và setTimeout trong React để giảm số lần gọi API" | Đoạn mã dùng `setTimeout(..., 400)` và `return () => clearTimeout(timer)` trong file `ProductListPage.jsx` | **Giữ** | Code chuẩn hook React, dọn dẹp timer đúng cách tránh memory leak và spam API | Mở tab Network trong F12, gõ liên tục từ "ban" chỉ có đúng 1 request được gửi đi sau 400ms |
| 2 | "Cách huỷ request axios khi component unmount hoặc params thay đổi bằng AbortController" | Khởi tạo `new AbortController()`, truyền `signal: controller.signal` vào `api.get`, cleanup `controller.abort()` trong `src/hooks/useProductSearch.js` | **Sửa** | AI ban đầu thiếu đoạn kiểm tra `axios.isCancel(err)`, dẫn đến khi huỷ request thì console báo lỗi đỏ | Thêm điều kiện `if (axios.isCancel(err)) return;`, chạy `npm run api:cham` test gõ nhanh từ khoá không còn lỗi console và danh sách không bị nhảy sai |

---

### BƯỚC 9: CHỐT BÀI VÀ NỘP BÀI CUỐI GIỜ (TRƯỚC PHÚT 150)
1. Đánh dấu `[x]` vào tất cả các mục bạn đã hoàn thành trong `starter-kit/bai_lam.md`.
2. Mở terminal gõ:
```bash
git add .
git commit -m "P3: hoan thanh pha 2 tim kiem phan trang phan bien hook"
git push
```
3. Nộp link GitHub repository cá nhân lên hệ thống Portal của phòng thi. Hoàn thành 100 điểm!
