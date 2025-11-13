# Hệ thống Giảm giá Sách

## Tổng quan
Hệ thống giảm giá cho phép admin thiết lập phần trăm giảm giá khác nhau cho từng cuốn sách, giúp tăng tính linh hoạt trong việc quản lý giá bán và khuyến mãi.

## Các tính năng đã triển khai

### 1. **Database Schema**
- Thêm trường `discount_percentage` vào bảng `books`
- Kiểu dữ liệu: `DECIMAL(5, 2)` (hỗ trợ từ 0.00% đến 100.00%)
- Giá trị mặc định: 0 (không giảm giá)

### 2. **Backend API**

#### Cập nhật Model Book
```javascript
const Book = sequelize.define('Book', {
  // ... các trường khác
  discount_percentage: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
  // ...
});
```

#### Hàm mapWithId tự động tính giá
- `original_price`: Giá gốc của sách
- `discounted_price`: Giá sau khi giảm
- `discount_amount`: Số tiền được giảm
- `has_discount`: Boolean cho biết có giảm giá hay không

#### API Endpoints
- `PUT /api/books/:id` - Cập nhật discount cho một sách
- `PUT /api/books/bulk-discount` - Cập nhật discount cho nhiều sách cùng lúc

### 3. **Frontend Components**

#### ProductCard
- Hiển thị badge giảm giá
- Hiển thị giá gốc (gạch ngang) và giá sau giảm
- Sử dụng dữ liệu từ API

#### Home Page
- Cập nhật logic hiển thị giá
- Sử dụng `has_discount` và `discounted_price` từ API
- Hiển thị badge giảm giá

#### ProductDetail
- Hiển thị thông tin giá đầy đủ
- Sử dụng `discount_percentage` từ API
- Hiển thị giá gốc và giá sau giảm

#### SearchPage
- Hiển thị giá với discount trong kết quả tìm kiếm
- Highlight từ khóa tìm kiếm
- Hiển thị thông tin discount

#### Header (Search Dropdown)
- Hiển thị giá với discount trong dropdown tìm kiếm
- Caching kết quả tìm kiếm

### 4. **Cart System**

#### CartContext
- `getTotalPrice()`: Tính tổng giá sau giảm
- `getTotalSavings()`: Tính tổng tiền tiết kiệm
- `getOriginalTotal()`: Tính tổng giá gốc

#### Cart Component
- Hiển thị giá gốc và giá sau giảm cho từng sản phẩm
- Hiển thị tổng tiết kiệm
- Hiển thị badge giảm giá

### 5. **Admin Management**

#### DiscountManager Component
- Giao diện quản lý discount cho admin
- Cập nhật discount cho từng sách riêng lẻ
- Cập nhật discount hàng loạt cho nhiều sách
- Validation input (0-100%)
- Hiển thị thông tin giá trước và sau giảm

#### Tính năng Admin
- Chọn nhiều sách để cập nhật discount hàng loạt
- Input validation cho phần trăm giảm giá
- Hiển thị thông tin tiết kiệm
- Nút xóa discount (đặt về 0%)

## Cách sử dụng

### Cho Admin

#### Quản lý Discount
1. Truy cập trang Admin
2. Sử dụng DiscountManager component
3. Chọn sách cần cập nhật discount
4. Nhập phần trăm giảm giá (0-100%)
5. Click "Áp dụng" để cập nhật

#### Cập nhật hàng loạt
1. Chọn checkbox "Chọn tất cả" hoặc chọn sách cụ thể
2. Nhập phần trăm giảm giá
3. Click "Áp dụng cho X sách"

#### Cập nhật từng sách
1. Nhập phần trăm giảm giá vào ô input của từng sách
2. Hệ thống tự động cập nhật khi blur khỏi input

### Cho Người dùng

#### Xem giá giảm
- Giá gốc hiển thị với gạch ngang
- Giá sau giảm hiển thị nổi bật
- Badge hiển thị phần trăm giảm giá

#### Trong giỏ hàng
- Hiển thị tổng tiền tiết kiệm
- Hiển thị giá gốc và giá sau giảm
- Tính toán tổng cộng dựa trên giá sau giảm

## Công thức tính toán

### Giá sau giảm
```
discounted_price = original_price × (1 - discount_percentage / 100)
```

### Số tiền tiết kiệm
```
savings = original_price - discounted_price
```

### Tổng tiết kiệm trong giỏ hàng
```
total_savings = Σ(original_price - discounted_price) × quantity
```

## Validation

### Backend
- `discount_percentage` phải từ 0 đến 100
- Kiểm tra sách tồn tại trước khi cập nhật
- Validation cho bulk update

### Frontend
- Input validation cho phần trăm giảm giá
- Hiển thị thông báo lỗi khi validation fail
- Auto-save khi blur khỏi input

## CSS Styling

### Discount Badge
```css
.discount-badge {
  background: #28a745;
  color: white;
  padding: 2px 6px;
  border-radius: 3px;
  font-weight: 600;
}
```

### Price Display
```css
.original-price {
  text-decoration: line-through;
  color: #999;
}

.discounted-price {
  color: #e74c3c;
  font-weight: 600;
}
```

### Savings Info
```css
.savings-info {
  background: #e8f5e8;
  border-left: 4px solid #28a745;
}
```

## API Examples

### Cập nhật discount cho một sách
```javascript
PUT /api/books/123
{
  "discount_percentage": 15.5
}
```

### Cập nhật discount hàng loạt
```javascript
PUT /api/books/bulk-discount
{
  "book_ids": [1, 2, 3, 4, 5],
  "discount_percentage": 20
}
```

### Response từ API
```javascript
{
  "book_id": 123,
  "title": "Tên sách",
  "price": 100000,
  "discount_percentage": 15.5,
  "original_price": 100000,
  "discounted_price": 84500,
  "discount_amount": 15500,
  "has_discount": true
}
```

## Lưu ý kỹ thuật

1. **Performance**: Sử dụng caching cho kết quả tìm kiếm
2. **Validation**: Kiểm tra input ở cả frontend và backend
3. **UX**: Auto-save khi blur khỏi input
4. **Responsive**: Giao diện tối ưu cho mobile
5. **Error Handling**: Hiển thị thông báo lỗi rõ ràng

## Tương lai

Có thể mở rộng thêm:
- Giảm giá theo thời gian (flash sale)
- Giảm giá theo số lượng mua
- Giảm giá cho thành viên VIP
- Coupon codes
- Giảm giá theo danh mục sách
- Lịch sử thay đổi giá
