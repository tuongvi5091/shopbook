# Tính năng Tìm kiếm Nâng cao

## Tổng quan
Hệ thống tìm kiếm đã được cải thiện với nhiều tính năng mới để cung cấp trải nghiệm tìm kiếm tốt hơn cho người dùng.

## Các tính năng đã được triển khai

### 1. Tìm kiếm Đa trường (Multi-field Search)
- **Tìm kiếm theo tên sách**: Tìm kiếm trong trường `title`
- **Tìm kiếm theo tác giả**: Tìm kiếm trong trường `Author.name`
- **Tìm kiếm theo nhà xuất bản**: Tìm kiếm trong trường `Publisher.name`
- **Tìm kiếm theo thể loại**: Tìm kiếm trong trường `Category.name`
- **Tìm kiếm theo mô tả**: Tìm kiếm trong trường `description`
- **Tìm kiếm theo ISBN**: Tìm kiếm trong trường `isbn`

### 2. Gợi ý Tìm kiếm Thông minh
- **Gợi ý từ kết quả**: Hiển thị các gợi ý dựa trên kết quả tìm kiếm hiện tại
- **Gợi ý phổ biến**: Hiển thị các từ khóa tìm kiếm phổ biến
- **Gợi ý ngữ cảnh**: Tạo gợi ý với ngữ cảnh tiếng Việt (ví dụ: "sách [từ khóa]", "tác giả [tên]")

### 3. Highlight Từ khóa
- **Highlight trong tiêu đề**: Làm nổi bật từ khóa tìm kiếm trong tên sách
- **Highlight trong tác giả**: Làm nổi bật từ khóa trong tên tác giả
- **Highlight trong nhà xuất bản**: Làm nổi bật từ khóa trong tên NXB
- **Highlight trong thể loại**: Làm nổi bật từ khóa trong tên thể loại
- **Highlight trong mô tả**: Làm nổi bật từ khóa trong mô tả sách

### 4. Giao diện Dropdown Tìm kiếm
- **Lịch sử tìm kiếm**: Hiển thị các từ khóa đã tìm kiếm trước đó
- **Tìm kiếm phổ biến**: Hiển thị các từ khóa được tìm kiếm nhiều
- **Kết quả sản phẩm**: Hiển thị 5 sản phẩm đầu tiên với thông tin chi tiết
- **Xem tất cả kết quả**: Nút để chuyển đến trang tìm kiếm đầy đủ

### 5. Tối ưu hóa Hiệu suất
- **Debounce**: Trì hoãn 300ms trước khi thực hiện tìm kiếm để tránh quá nhiều request
- **Caching**: Lưu trữ kết quả tìm kiếm trong bộ nhớ để tăng tốc độ
- **Giới hạn cache**: Tự động xóa cache cũ khi đạt giới hạn (50 cho Header, 100 cho SearchPage)

### 6. Bộ lọc Nâng cao
- **Sắp xếp**: Theo độ liên quan, giá, tên, ngày tạo
- **Lọc theo danh mục**: Chọn thể loại cụ thể
- **Lọc theo tác giả**: Chọn tác giả cụ thể
- **Lọc theo giá**: Thiết lập khoảng giá tối thiểu và tối đa

## Cách sử dụng

### Tìm kiếm trong Header
1. Nhập từ khóa vào ô tìm kiếm
2. Xem gợi ý và kết quả trong dropdown
3. Click vào sản phẩm để xem chi tiết
4. Click "Xem tất cả kết quả" để chuyển đến trang tìm kiếm

### Tìm kiếm trong SearchPage
1. Truy cập `/search?q=[từ khóa]`
2. Sử dụng bộ lọc để thu hẹp kết quả
3. Sắp xếp kết quả theo tiêu chí mong muốn
4. Sử dụng phân trang để xem thêm kết quả

## Ví dụ Tìm kiếm

### Tìm kiếm theo tên sách
```
"Harry Potter" → Tìm tất cả sách có tên chứa "Harry Potter"
```

### Tìm kiếm theo tác giả
```
"J.K. Rowling" → Tìm tất cả sách của tác giả J.K. Rowling
```

### Tìm kiếm theo nhà xuất bản
```
"NXB Kim Đồng" → Tìm tất cả sách của NXB Kim Đồng
```

### Tìm kiếm theo thể loại
```
"Tiểu thuyết" → Tìm tất cả sách thuộc thể loại tiểu thuyết
```

## Cải tiến Kỹ thuật

### Backend (server.js)
- Sử dụng Sequelize ORM với `Op.like` để tìm kiếm không phân biệt hoa thường
- Tìm kiếm trong các bảng liên quan (Author, Publisher, Category)
- Tạo gợi ý thông minh từ kết quả tìm kiếm

### Frontend (Header.jsx & SearchPage.jsx)
- Sử dụng React hooks để quản lý state
- Implement debounce để tối ưu hiệu suất
- Sử dụng Map để cache kết quả tìm kiếm
- Highlight từ khóa với regex và JSX

### CSS Styling
- Responsive design cho mobile và desktop
- Animation và transition mượt mà
- Highlight styling với màu sắc nổi bật
- Dropdown với shadow và border radius

## Lưu ý Kỹ thuật

1. **Cache Management**: Cache được giới hạn để tránh memory leak
2. **Error Handling**: Xử lý lỗi API và hiển thị thông báo phù hợp
3. **Performance**: Debounce và caching giúp giảm số lượng request
4. **Accessibility**: Hỗ trợ keyboard navigation và screen reader
5. **Mobile Responsive**: Giao diện tối ưu cho thiết bị di động

## Tương lai

Có thể mở rộng thêm các tính năng:
- Tìm kiếm full-text với Elasticsearch
- Tìm kiếm theo ngữ nghĩa (semantic search)
- Gợi ý dựa trên lịch sử người dùng
- Tìm kiếm voice
- Tìm kiếm theo hình ảnh
