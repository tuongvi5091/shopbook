-- Script để thêm trường discount_percentage vào bảng books
-- Chạy script này để cập nhật database

-- Thêm cột discount_percentage vào bảng books
ALTER TABLE books 
ADD COLUMN discount_percentage DECIMAL(5,2) DEFAULT 0.00 
COMMENT 'Phần trăm giảm giá (0.00 - 100.00)';

-- Cập nhật một số sách mẫu với discount khác nhau
UPDATE books SET discount_percentage = 10.00 WHERE book_id = 1;
UPDATE books SET discount_percentage = 15.50 WHERE book_id = 2;
UPDATE books SET discount_percentage = 20.00 WHERE book_id = 3;
UPDATE books SET discount_percentage = 5.00 WHERE book_id = 4;
UPDATE books SET discount_percentage = 25.00 WHERE book_id = 5;

-- Kiểm tra kết quả
SELECT 
    book_id,
    title,
    price,
    discount_percentage,
    ROUND(price * (1 - discount_percentage / 100), 2) as discounted_price,
    ROUND(price * discount_percentage / 100, 2) as savings
FROM books 
WHERE discount_percentage > 0
LIMIT 10;
