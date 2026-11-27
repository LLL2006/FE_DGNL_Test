import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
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
    status: 'active',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);

  // Tải danh mục và thông tin sản phẩm (nếu đang ở chế độ sửa)
  useEffect(() => {
    api.get('/categories')
      .then((res) => {
        setCategories(res.data);
      })
      .catch((err) => {
        console.error('Lỗi tải danh mục:', err);
      });

    if (isEdit) {
      setLoadingProduct(true);
      api.get(`/products/${id}`)
        .then((res) => {
          const p = res.data;
          setForm({
            name: p.name ?? '',
            sku: p.sku ?? '',
            category: p.category ?? '',
            price: p.price ?? '',
            stock: p.stock ?? '',
            status: p.status ?? 'active',
          });
        })
        .catch((err) => {
          if (err.response?.status === 404) {
            setNotFound(true);
          } else {
            console.error('Lỗi tải sản phẩm:', err);
          }
        })
        .finally(() => {
          setLoadingProduct(false);
        });
    }
  }, [id, isEdit]);

  // Kiểm tra dữ liệu (Validate)
  const validate = () => {
    const errs = {};

    // name: Bắt buộc, 3 đến 100 ký tự sau khi bỏ khoảng trắng ở đầu và cuối
    const trimmedName = typeof form.name === 'string' ? form.name.trim() : '';
    if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 100) {
      errs.name = 'Tên sản phẩm bắt buộc, từ 3 đến 100 ký tự';
    }

    // sku: Bắt buộc, đúng dạng ABC-1234
    const skuRegex = /^[A-Z]{3}-\d{4}$/;
    if (!form.sku || !skuRegex.test(form.sku)) {
      errs.sku = 'SKU có dạng ABC-1234: 3 chữ in hoa, gạch ngang, 4 chữ số';
    }

    // category: Bắt buộc chọn
    if (!form.category) {
      errs.category = 'Vui lòng chọn danh mục';
    }

    // price: Số lớn hơn 0
    const priceNum = Number(form.price);
    if (form.price === '' || form.price === null || isNaN(priceNum) || priceNum <= 0) {
      errs.price = 'Giá phải lớn hơn 0';
    }

    // stock: Số nguyên, không âm
    const stockNum = Number(form.stock);
    if (
      form.stock === '' ||
      form.stock === null ||
      isNaN(stockNum) ||
      !Number.isInteger(stockNum) ||
      stockNum < 0
    ) {
      errs.stock = 'Tồn kho là số nguyên không âm';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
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
        status: form.status || 'active',
      };

      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        if (showToast) showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        if (showToast) showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      if (err.response?.status === 409) {
        // Lỗi SKU trùng lặp từ server
        setErrors((prev) => ({
          ...prev,
          sku: err.response.data?.message || 'SKU đã tồn tại',
        }));
      } else {
        alert(err.response?.data?.message || 'Có lỗi xảy ra khi lưu dữ liệu');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (notFound) {
    return (
      <div className="form-container" style={{ textAlign: 'center', marginTop: '40px' }}>
        <h2>Không tìm thấy sản phẩm</h2>
        <Link to="/products" className="btn btn-primary" style={{ marginTop: '16px' }}>
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  if (loadingProduct) {
    return (
      <div className="form-container" style={{ textAlign: 'center', marginTop: '40px' }}>
        <p>Đang tải thông tin sản phẩm...</p>
      </div>
    );
  }

  return (
    <div className="form-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '20px', margin: 0 }}>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <Link to="/products" className="btn">
          Quay lại
        </Link>
      </div>

      <form data-testid="product-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm *</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Nhập tên sản phẩm (3-100 ký tự)"
          />
          {errors.name && (
            <p data-testid="field-error-name" className="error-text">
              {errors.name}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="sku">Mã SKU *</label>
          <input
            id="sku"
            name="sku"
            type="text"
            value={form.sku}
            onChange={handleChange}
            placeholder="Ví dụ: ABC-1234"
          />
          {errors.sku && (
            <p data-testid="field-error-sku" className="error-text">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục *</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p data-testid="field-error-category" className="error-text">
              {errors.category}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="price">Giá (VNĐ) *</label>
          <input
            id="price"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
            placeholder="Nhập giá > 0"
          />
          {errors.price && (
            <p data-testid="field-error-price" className="error-text">
              {errors.price}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="stock">Tồn kho *</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
            placeholder="Số nguyên không âm"
          />
          {errors.stock && (
            <p data-testid="field-error-stock" className="error-text">
              {errors.stock}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
          {errors.status && (
            <p data-testid="field-error-status" className="error-text">
              {errors.status}
            </p>
          )}
        </div>

        <div style={{ marginTop: '24px' }}>
          <button
            type="submit"
            data-testid="submit-button"
            className="btn btn-primary"
            disabled={submitting}
            style={{ width: '100%', padding: '10px' }}
          >
            {submitting ? 'Đang lưu...' : 'Lưu sản phẩm'}
          </button>
        </div>
      </form>
    </div>
  );
}
