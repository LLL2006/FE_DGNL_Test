import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import useProductSearch from '../hooks/useProductSearch.js';

export default function ProductListPage({ showToast }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // 1. Đọc trạng thái từ URL (Mục 4.3.3)
  const qParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || '';
  const statusParam = searchParams.get('status') || '';
  const pageParamRaw = searchParams.get('page');
  const pageParam = Math.max(1, parseInt(pageParamRaw || '1', 10) || 1);

  // State cục bộ cho ô tìm kiếm để người dùng gõ mượt mà
  const [searchInput, setSearchInput] = useState(qParam);
  const [categories, setCategories] = useState([]);
  const [categoriesMap, setCategoriesMap] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // Đồng bộ khi URL thay đổi từ bên ngoài (ví dụ bấm nút Back/Forward)
  useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  // Tải danh sách categories cho ô category-filter
  useEffect(() => {
    api.get('/categories')
      .then((res) => {
        setCategories(res.data);
        const map = {};
        res.data.forEach((c) => {
          map[c.id] = c.name;
        });
        setCategoriesMap(map);
      })
      .catch((err) => {
        console.error('Lỗi lấy danh mục:', err);
      });
  }, []);

  // 2. Debounce 400ms cho ô tìm kiếm search-input (Mục 4.3.1)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== qParam) {
        updateParams({ q: searchInput, page: 1 });
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Hàm tiện ích cập nhật searchParams trên URL
  const updateParams = (newValues) => {
    const nextQ = newValues.q !== undefined ? newValues.q : qParam;
    const nextCategory = newValues.category !== undefined ? newValues.category : categoryParam;
    const nextStatus = newValues.status !== undefined ? newValues.status : statusParam;
    const nextPage = newValues.page !== undefined ? newValues.page : pageParam;

    const params = {};
    if (nextQ) params.q = nextQ;
    if (nextCategory) params.category = nextCategory;
    if (nextStatus) params.status = nextStatus;
    if (nextPage > 1) params.page = String(nextPage);

    setSearchParams(params);
  };

  // 3. Tải danh sách bằng custom hook đã sửa chống race condition (Mục 4.3.4)
  const { data: products, total, loading, error } = useProductSearch(
    {
      q: qParam,
      category: categoryParam,
      status: statusParam,
      page: pageParam,
      limit: 10,
    },
    reloadTrigger
  );

  const totalPages = Math.max(1, Math.ceil(total / 10));

  // Handler đổi bộ lọc
  const handleCategoryChange = (e) => {
    updateParams({ category: e.target.value, page: 1 });
  };

  const handleStatusChange = (e) => {
    updateParams({ status: e.target.value, page: 1 });
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      updateParams({ page: newPage });
    }
  };

  // Handler thử lại khi có lỗi (Mục 4.2.1)
  const handleRetry = () => {
    setReloadTrigger((prev) => prev + 1);
  };

  // Handler xoá sản phẩm (Mục 4.2.5)
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      if (showToast) showToast('Đã xoá sản phẩm');
      setDeleteTarget(null);
      // Gọi lại danh sách sau khi xoá
      setReloadTrigger((prev) => prev + 1);
    } catch (err) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra khi xoá');
    }
  };

  return (
    <div>
      <div className="page-header">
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

      {/* Vùng tìm kiếm và bộ lọc (Mục 4.3.1) */}
      <div className="filter-bar">
        <input
          type="text"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select
          data-testid="category-filter"
          value={categoryParam}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          value={statusParam}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {/* Trạng thái tải dữ liệu (Mục 4.2.1) */}
      {loading && (
        <div data-testid="loading" style={{ padding: '24px', textAlign: 'center', color: '#6b7280' }}>
          <p>Đang tải danh sách sản phẩm...</p>
        </div>
      )}

      {/* Trạng thái lỗi (Mục 4.2.1) */}
      {error && !loading && (
        <div
          data-testid="error-message"
          style={{
            backgroundColor: '#fee2e2',
            border: '1px solid #fca5a5',
            borderRadius: '6px',
            padding: '16px',
            margin: '16px 0',
            color: '#991b1b',
          }}
        >
          <p style={{ margin: '0 0 12px 0' }}>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn"
            onClick={handleRetry}
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Trạng thái rỗng (Mục 4.2.1) */}
      {!loading && !error && products.length === 0 && (
        <div
          data-testid="empty-state"
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            padding: '40px 20px',
            textAlign: 'center',
            color: '#6b7280',
            border: '1px solid #e5e7eb',
          }}
        >
          <p style={{ margin: 0, fontSize: '15px' }}>Không có sản phẩm nào phù hợp.</p>
        </div>
      )}

      {/* Bảng sản phẩm */}
      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categoriesMap={categoriesMap}
            onEdit={(id) => navigate(`/products/${id}/edit`)}
            onDelete={(prod) => setDeleteTarget(prod)}
          />

          {/* Phân trang (Mục 4.3.2) */}
          <div data-testid="pagination" className="pagination-container">
            <button
              type="button"
              data-testid="page-prev"
              className="btn"
              disabled={pageParam <= 1}
              onClick={() => handlePageChange(pageParam - 1)}
            >
              Trước
            </button>
            <span data-testid="page-current" style={{ fontWeight: 500, fontSize: '14px' }}>
              {`${pageParam} / ${totalPages}`}
            </span>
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

      {/* Hộp xác nhận xoá tự làm (Mục 4.2.5) */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Xác nhận xoá sản phẩm"
        message={`Bạn có chắc chắn muốn xoá sản phẩm "${deleteTarget?.name}" (SKU: ${deleteTarget?.sku}) không?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
