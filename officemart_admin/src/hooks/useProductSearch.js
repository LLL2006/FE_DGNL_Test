// Hook đã sửa để khắc phục Race Condition (Mục 4.3.4)
import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch(params, reloadTrigger) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 1. Tạo AbortController để huỷ request cũ khi tham số thay đổi hoặc component unmount
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/products', {
          params,
          signal: controller.signal,
        });
        setData(res.data.data);
        setTotal(res.data.total);
      } catch (err) {
        // Nếu request bị huỷ bởi chính controller.abort(), bỏ qua không set error
        if (axios.isCancel(err) || err.name === 'CanceledError') {
          return;
        }
        setError(err.response?.data?.message || err.message || 'Lỗi kết nối máy chủ');
      } finally {
        // Chỉ cập nhật trạng thái loading nếu request không bị abort
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    // 2. Dọn dẹp: huỷ request đang chờ nếu dependency thay đổi trước khi có phản hồi
    return () => {
      controller.abort();
    };
  }, [params.q, params.category, params.status, params.page, params.limit, reloadTrigger]);

  return { data, total, loading, error };
}
