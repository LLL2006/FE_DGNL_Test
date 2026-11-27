# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:** Bùi Đức Lợi
- **Lớp:** K24-CNTT2
- **Link repository:** (Điền link GitHub cá nhân khi nộp bài)
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 2901246
- **Phiên bản Node.js (gõ `node -v`):** v20.x

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Khởi động API ở chế độ trễ có chủ đích: npm run api:cham
2. Mở trình duyệt và truy cập trang /products
3. Tại ô tìm kiếm (search-input), nhập từ khoá "ban"
4. Ngay lập tức (trong vòng dưới 0.5 giây), xoá từ khoá cũ và nhập từ khoá "chuot"
```

Kết quả hiển thị:

```text
Sau khoảng 0.1 giây, danh sách hiển thị đúng kết quả tìm kiếm cho từ khoá "chuot". Tuy nhiên, sau khoảng 2.5 giây, danh sách sản phẩm bất ngờ bị nhảy về kết quả của từ khoá "ban" (trong khi trên ô tìm kiếm vẫn đang hiển thị từ khoá "chuot").
```

Kết quả đúng:

```text
Danh sách sản phẩm phải luôn hiển thị kết quả khớp với từ khoá hiện tại trên ô tìm kiếm ("chuot"). Khi người dùng thay đổi từ khoá, request cũ ("ban") đang chạy dở phải bị huỷ bỏ ngay lập tức, không được phép ghi đè lên kết quả mới hơn.
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` gặp lỗi **Race Condition** do thiếu cơ chế huỷ request cũ khi các tham số tìm kiếm thay đổi. Khi người dùng nhập liên tục các từ khoá, request cũ có độ trễ mạng lớn (2.5 giây) hoàn thành sau request mới (0.1 giây), dẫn đến hàm `setData()` của request cũ được kích hoạt sau cùng và ghi đè dữ liệu lỗi thời lên giao diện.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | "Viết logic debounce 400ms cho ô input tìm kiếm bằng useEffect và setTimeout trong React để đồng bộ với query params URL" | Sử dụng `setTimeout(..., 400)` và hàm dọn dẹp `return () => clearTimeout(timer)` trong file `ProductListPage.jsx` | **Giữ** | Mã nguồn gọn gàng, dọn dẹp timer chính xác khi người dùng tiếp tục gõ phím, ngăn ngừa việc gửi request API liên tục sau mỗi ký tự | Mở tab Network trong DevTools F12, gõ nhanh từ khoá "ban phim": chỉ có đúng 1 request được gửi đi sau khi người dùng ngừng gõ 400ms |
| 2 | "Cách huỷ request axios khi tham số thay đổi hoặc component unmount bằng AbortController trong custom hook" | Khởi tạo `new AbortController()`, truyền `signal: controller.signal` vào `api.get`, và gọi `controller.abort()` trong hàm cleanup của `useEffect` (trong file `useProductSearch.js`) | **Sửa** | Mã do AI sinh ban đầu chưa xử lý ngoại lệ khi request bị huỷ, dẫn đến console báo lỗi CanceledError màu đỏ | Bổ sung kiểm tra `if (axios.isCancel(err) || err.name === 'CanceledError') return;`. Chạy thử với `npm run api:cham`, console hoàn toàn sạch lỗi, danh sách hiển thị chính xác kết quả mới nhất |

## Ghi chú (không tính điểm)

- **Từ khoá chỉ có khoảng trắng:** Sử dụng `.trim()` khi gửi tham số tìm kiếm và khi kiểm tra tính hợp lệ của trường `name`.
- **Số trang trên URL không hợp lệ:** Trang được chuẩn hoá tự động với `Math.max(1, parseInt(pageParamRaw || '1', 10) || 1)`, nếu người dùng nhập `page=-3` hoặc `page=abc` thì hệ thống tự động đưa về trang 1.
- **Nút phân trang:** Nút `page-prev` tự động bị `disabled` khi ở trang 1; nút `page-next` tự động bị `disabled` khi ở trang cuối cùng (`totalPages`).
