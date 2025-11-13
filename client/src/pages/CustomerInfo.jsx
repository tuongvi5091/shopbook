import React from 'react';
import './CustomerInfo.css'; // CSS riêng cho trang thông tin khách hàng

const CustomerInfo = () => {
  // Dữ liệu khách hàng mẫu
  const customer = {
    name: 'Nguyễn Văn A',
    email: 'nguyenvana@example.com',
    phone: '0123456789',
    address: '123 Đường ABC, Quận 1, TP. Hồ Chí Minh',
    avatar: 'https://cdn-icons-png.flaticon.com/512/149/149071.png', // Ảnh đại diện mẫu
    orders: [
      { id: 1, date: '01/08/2025', total: '500.000 VNĐ', status: 'Đã giao' },
      { id: 2, date: '15/07/2025', total: '300.000 VNĐ', status: 'Đang xử lý' },
    ]
  };

  return (
    <div className="customer-info-page">
      {/* Top Banner từ trang home cũ */}
      <div className="top-banner">
        <img 
          src="https://cdn1.fahasa.com/media/wysiwyg/Thang-08-2025/header_sinhnhat_1263X60.png" 
          alt="Header Banner" 
          className="banner-image" 
          style={{ width: '100%', height: 'auto' }} 
        />
      </div>

      {/* Header từ trang home cũ */}
      <header className="header">
        <img src="/img/bn1.jpg" alt="Bookie.com" className="logo" />
        <div className="hamburger">☰</div>
        {/* Tìm kiếm nâng cấp - Di chuyển vào header */}
        <div className="search-bar">
          <input
            type="text"
            placeholder="Sách giáo khoa bộ"
            className="search-input"
          />
          <button className="search-btn">🔍</button>
        </div>
        <nav className="menu">
          <a href="/notifications">
            <img src="https://cdn-icons-png.flaticon.com/512/1828/1828400.png" alt="Thông Báo" className="icon" />
          </a>
          <a href="/cart">
            <img src="https://cdn-icons-png.flaticon.com/512/263/263142.png" alt="Giỏ Hàng" className="icon" />
          </a>
          <a href="/account">
            <img src="https://cdn-icons-png.flaticon.com/512/149/149071.png" alt="Tài Khoản" className="icon" />
          </a>
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Flag_of_Vietnam.svg/23px-Flag_of_Vietnam.svg.png" alt="Cờ Việt Nam" className="flag" />
        </nav>
      </header>

      {/* Nội dung thông tin khách hàng */}
      <div className="customer-container">
        <h1>Thông Tin Khách Hàng</h1>
        
        {/* Hồ sơ khách hàng */}
        <div className="profile-section">
          <img src={customer.avatar} alt="Avatar" className="avatar" />
          <div className="profile-info">
            <h2>{customer.name}</h2>
            <p><strong>Email:</strong> {customer.email}</p>
            <p><strong>Số điện thoại:</strong> {customer.phone}</p>
            <p><strong>Địa chỉ:</strong> {customer.address}</p>
            <button className="edit-btn">Chỉnh Sửa Thông Tin</button>
          </div>
        </div>

        {/* Lịch sử đơn hàng */}
        <div className="orders-section">
          <h2>Lịch Sử Đơn Hàng</h2>
          <table className="orders-table">
            <thead>
              <tr>
                <th>Mã Đơn Hàng</th>
                <th>Ngày Đặt</th>
                <th>Tổng Tiền</th>
                <th>Trạng Thái</th>
              </tr>
            </thead>
            <tbody>
              {customer.orders.map(order => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.date}</td>
                  <td>{order.total}</td>
                  <td>{order.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer từ trang home cũ */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-logo">
            <img src="https://example.com/logo-violetvine.png" alt="VioletVine.com" className="footer-logo-img" />
            <p>Lầu 5, 387-389 Hai Bà Trưng Quận 3 TP HCM</p>
            <p>Công Ty Cổ Phần Phát Hành Sách TP HCM - VioletVine</p>
            <p>60 - 62 Lê Lợi, Q.1, TP. HCM, Việt Nam</p>
            <p>Bookie.com nhận đặt hàng trực tuyến và giao hàng tân nơi.</p>
            <p>KHÔNG hỗ trợ đặt mua và nhận hàng trực tiếp tại văn phòng cũng như tất cả Hệ Thống VioletVine trên toàn quốc.</p>
          </div>
          <div className="footer-column">
            <h4>DỊCH VỤ</h4>
            <ul>
              <li>Điều khoản sử dụng</li>
              <li>Chính sách bảo mật thông tin cá nhân</li>
              <li>Chính sách bảo mật thanh toán</li>
              <li>Giới thiệu VioletVine</li>
              <li>Hệ thống trung tâm - nhà sách</li>
            </ul>
          </div>
          <div className="footer-column">
            <h4>HỖ TRỢ</h4>
            <ul>
              <li>Chính sách đổi - trả - hoàn tiền</li>
              <li>Chính sách bảo hành - bồi hoàn</li>
              <li>Chính sách vận chuyển</li>
              <li>Chính sách khách sỉ</li>
              <li>Phương thức thanh toán và xuất HĐ</li>
            </ul>
          </div>
          <div className="footer-column">
            <h4>TÀI KHOẢN CỦA TÔI</h4>
            <ul>
              <li>Đăng nhập/Tạo mới</li>
              <li>Thay đổi mật khẩu</li>
              <li>Chi tiết tài khoản</li>
              <li>Lịch sử mua hàng</li>
            </ul>
          </div>
        </div>
        <div className="footer-payments">
          <img src="https://upload.wikimedia.org/wikipedia/commons/d/d6/Visa_2021.svg" alt="Visa" />
          <img src="https://pngimg.com/uploads/mastercard/mastercard_PNG16.png" alt="Mastercard" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/4/40/JCB_logo.svg" alt="JCB" />
          <img src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" alt="Google Play" />
        </div>
        <p className="footer-copyright">Giấy chứng nhận Đăng ký Kinh doanh số 0304132047 do Sở Kế hoạch và Đầu tư Thành phố Hồ Chí Minh cấp ngày 20/12/2005, sửa đổi lần thứ 10, ngày 20/05/2022.</p>
      </footer>
    </div>
  );
};

export default CustomerInfo;