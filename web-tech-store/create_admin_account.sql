-- Script tạo tài khoản admin mẫu
-- Chạy script này để tạo tài khoản admin

-- Tạo tài khoản admin
INSERT INTO Users (username, password, email, full_name, role, created_at) 
VALUES (
    'admin', 
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: password
    'admin@bookstore.com', 
    'Administrator', 
    'admin', 
    NOW()
);

-- Tạo tài khoản customer mẫu
INSERT INTO Users (username, password, email, full_name, phone, role, created_at) 
VALUES (
    'customer', 
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: password
    'customer@bookstore.com', 
    'Customer User', 
    '0123456789',
    'customer', 
    NOW()
);

-- Kiểm tra tài khoản đã tạo
SELECT user_id, username, email, full_name, role, created_at 
FROM Users 
WHERE role IN ('admin', 'customer')
ORDER BY created_at DESC;

