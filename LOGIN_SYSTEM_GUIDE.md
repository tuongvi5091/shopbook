# Hướng dẫn Hệ thống Đăng nhập

## Tổng quan
Hệ thống đăng nhập đã được hoàn thiện với khả năng đăng nhập vào Home (cho customer) và Admin (cho admin). Hệ thống hỗ trợ đăng nhập bằng username hoặc email.

## Các tính năng đã triển khai

### 1. **Backend API**

#### Authentication Endpoints
- `POST /api/users/login` - Đăng nhập
- `POST /api/users/register` - Đăng ký tài khoản
- `GET /api/users/me` - Lấy thông tin user hiện tại

#### Middleware Authentication
- Kiểm tra JWT token
- Bảo vệ routes theo role (admin/customer)
- Tự động redirect nếu không có quyền

### 2. **Frontend Components**

#### LoginPage
- Giao diện đăng nhập/đăng ký
- Hỗ trợ đăng nhập bằng username hoặc email
- Validation form đầy đủ
- Thông báo lỗi và thành công
- Auto redirect sau khi đăng nhập

#### PrivateRoute
- Bảo vệ routes yêu cầu đăng nhập
- Kiểm tra role (admin/customer)
- Tự động redirect về login nếu chưa đăng nhập

#### UserMenu
- Hiển thị thông tin user trong header
- Menu dropdown với các tùy chọn
- Nút đăng xuất
- Hiển thị role (admin/customer)

### 3. **Database**

#### User Model
- `user_id`: ID người dùng
- `username`: Tên đăng nhập (unique)
- `email`: Email (unique)
- `password`: Mật khẩu đã hash
- `full_name`: Tên đầy đủ
- `role`: Vai trò (admin/customer)
- `created_at`: Ngày tạo

## Cách sử dụng

### 1. **Thiết lập Database**

Chạy script SQL để tạo tài khoản mẫu:
```sql
-- Chạy file create_admin_account.sql
-- Tạo tài khoản admin: admin/password
-- Tạo tài khoản customer: customer/password
```

### 2. **Đăng nhập**

#### Tài khoản Admin
- **Username**: `admin`
- **Password**: `password`
- **Email**: `admin@bookstore.com`
- **Sau khi đăng nhập**: Tự động chuyển đến `/admin`

#### Tài khoản Customer
- **Username**: `customer`
- **Password**: `password`
- **Email**: `customer@bookstore.com`
- **Sau khi đăng nhập**: Tự động chuyển đến `/` (Home)

### 3. **Đăng ký tài khoản mới**

1. Truy cập `/login`
2. Chuyển sang tab "Đăng ký"
3. Điền thông tin:
   - Username (tối thiểu 3 ký tự)
   - Email (định dạng hợp lệ)
   - Số điện thoại (10-11 số)
   - Mật khẩu (tối thiểu 6 ký tự, có chữ và số)
4. Click "Đăng ký"
5. Tự động chuyển về tab đăng nhập

### 4. **Quản lý tài khoản**

#### UserMenu (Header)
- Click vào avatar user để mở menu
- Xem thông tin cá nhân
- Truy cập trang quản trị (nếu là admin)
- Đăng xuất

#### Protected Routes
- `/admin/*` - Chỉ admin mới truy cập được
- `/profile` - Cần đăng nhập
- `/orders` - Cần đăng nhập
- `/checkout` - Cần đăng nhập

## API Documentation

### Login Request
```javascript
POST /api/users/login
{
  "username": "admin", // hoặc
  "email": "admin@bookstore.com",
  "password": "password"
}
```

### Login Response
```javascript
{
  "token": "jwt_token_here",
  "user": {
    "user_id": 1,
    "username": "admin",
    "email": "admin@bookstore.com",
    "full_name": "Administrator",
    "role": "admin",
    "created_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Đăng nhập thành công"
}
```

### Register Request
```javascript
POST /api/users/register
{
  "username": "newuser",
  "email": "user@example.com",
  "password": "password123",
  "full_name": "New User",
  "phone": "0123456789"
}
```

## Security Features

### 1. **Password Hashing**
- Sử dụng bcrypt để hash mật khẩu
- Salt rounds: 10

### 2. **JWT Token**
- Token hết hạn sau 7 ngày
- Chứa thông tin user_id, username, role
- Tự động refresh khi cần

### 3. **Input Validation**
- Frontend validation cho form
- Backend validation cho API
- Kiểm tra email format, password strength

### 4. **Role-based Access**
- Admin routes được bảo vệ
- Customer chỉ truy cập được trang customer
- Tự động redirect nếu không có quyền

## Error Handling

### Frontend
- Hiển thị thông báo lỗi rõ ràng
- Validation real-time
- Loading states
- Success notifications

### Backend
- HTTP status codes chuẩn
- Error messages tiếng Việt
- Logging chi tiết
- Graceful error handling

## Files đã tạo/cập nhật

### Backend
- `server/routes/user.routes.js` - API endpoints
- `server/middlewares/auth.js` - Authentication middleware
- `server/models/user.model.js` - User model

### Frontend
- `client/src/pages/LoginPage.jsx` - Trang đăng nhập
- `client/src/pages/LoginPage.css` - CSS cho login
- `client/src/components/PrivateRoute.jsx` - Route protection
- `client/src/components/UserMenu.jsx` - User menu
- `client/src/components/UserMenu.css` - CSS cho user menu
- `client/src/components/Header.jsx` - Cập nhật header
- `client/src/App.jsx` - Cập nhật routes

### Database
- `create_admin_account.sql` - Script tạo tài khoản mẫu

## Troubleshooting

### 1. **Không đăng nhập được**
- Kiểm tra API_URL trong .env
- Kiểm tra database connection
- Kiểm tra tài khoản đã tồn tại chưa

### 2. **Token hết hạn**
- Tự động redirect về login
- Cần đăng nhập lại

### 3. **Không truy cập được admin**
- Kiểm tra role trong database
- Đảm bảo đã đăng nhập với tài khoản admin

### 4. **Lỗi validation**
- Kiểm tra format email
- Kiểm tra độ dài password
- Kiểm tra username đã tồn tại

## Tương lai

Có thể mở rộng thêm:
- Remember me functionality
- Password reset
- Email verification
- Two-factor authentication
- Social login (Google, Facebook)
- User profile management
- Admin user management
- Session management
- Rate limiting

