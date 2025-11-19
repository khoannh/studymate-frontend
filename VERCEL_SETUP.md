# Hướng dẫn cấu hình Vercel để tránh lỗi Mixed Content

## Vấn đề
Frontend đang chạy trên HTTPS (Vercel) nhưng đang cố gọi API qua HTTP → Browser chặn (Mixed Content Policy).

## Giải pháp

### Bước 1: Xóa hoặc sửa biến môi trường trên Vercel (KHUYẾN NGHỊ)

1. Vào **Vercel Dashboard** → Chọn project của bạn
2. Vào **Settings** → **Environment Variables**
3. Tìm biến `VITE_API_BASE_URL`
4. **XÓA** biến này hoặc set thành `/api`

### Bước 2: Redeploy

Sau khi xóa/sửa biến môi trường:
- Vào tab **Deployments**
- Click **Redeploy** trên deployment mới nhất
- Hoặc push một commit mới để trigger auto-deploy

## Cách hoạt động

### Tự động phát hiện và sửa lỗi
Code đã được cập nhật với helper function `getApiBase()` trong `src/utils/apiConfig.js`:
- **Tự động phát hiện**: Nếu `VITE_API_BASE_URL` là HTTP URL và đang chạy trên HTTPS, sẽ tự động chuyển sang `/api` proxy
- **Fallback**: Nếu không có `VITE_API_BASE_URL`, tự động dùng `/api`
- **`/api` proxy**: Được cấu hình trong `vercel.json` để proxy requests đến backend server

### Kết quả
- Tất cả API calls sẽ đi qua HTTPS proxy → Không còn Mixed Content error
- Code đã được cập nhật ở các file quan trọng: `rooms.js`, `account.js`, `login.js`, `api.js`
- Các file khác vẫn hoạt động với fallback `/api`

## Lưu ý

- **WebSocket**: Có thể cần cấu hình riêng nếu WebSocket không hoạt động qua proxy
- **Local development**: Vẫn có thể set `VITE_API_BASE_URL=http://localhost:8080` trong file `.env.local` (file này không commit lên git)
- **Production**: Ngay cả khi biến môi trường được set thành HTTP URL, code sẽ tự động chuyển sang `/api` khi chạy trên HTTPS

