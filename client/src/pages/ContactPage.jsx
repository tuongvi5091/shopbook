import React, { useState, useEffect } from 'react';
import './ContactPage.css';
import { useNavigate } from 'react-router-dom';

const ContactPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [map, setMap] = useState(null);
  const [mapCenter] = useState({ lat: 10.7769, lng: 106.7009 }); // Tọa độ TP.HCM
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loggedIn = localStorage.getItem('isLoggedIn');
    if (loggedIn) setIsLoggedIn(true);

    // Load Google Maps API
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&callback=initMap`;
    script.async = true;
    document.body.appendChild(script);

    window.initMap = () => {
      const mapInstance = new window.google.maps.Map(document.getElementById('map'), {
        center: mapCenter,
        zoom: 12,
      });
      new window.google.maps.Marker({
        position: mapCenter,
        map: mapInstance,
        title: "Văn phòng HUNIVA"
      });
      setMap(mapInstance);
    };

    return () => {
      document.body.removeChild(script);
    };
  }, [mapCenter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setResponse('Vui lòng đăng nhập để gửi liên hệ!');
      return;
    }
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      setResponse(data.message || 'Gửi liên hệ thành công');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setResponse('Gửi liên hệ thất bại');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ff6b6b to-gray-200 flex flex-col">
      
      {/* <header className="wider-header">
        <div className="header-top bg-ff6b6b text-white">
          <span className="header-top-text">Đăng ký tài khoản nhận ngay ưu đãi 20% đơn hàng đầu tiên</span>
          <button className="login-register-btn" onClick={() => navigate('/login')}>Đăng nhập / Đăng ký</button>
        </div>
        <div className="header-main bg-white shadow-md">
          <h1 className="logo text-4xl font-extrabold text-ff6b6b">HUNIVA FASHION.</h1>
          <div className="header-buttons">
            <button className="nav-btn" onClick={() => navigate('/trangchu')}>Trang chủ</button>
            <button className="nav-btn" onClick={() => navigate('/gioithieu')}>Giới thiệu</button>
            <button className="nav-btn" onClick={() => navigate('/sanpham')}>Sản phẩm</button>
            <button className="nav-btn" onClick={() => navigate('/tintuc')}>Tin tức</button>
            <button className="nav-btn active">Liên hệ</button>
          </div>
          <div className="header-icons">
            <span className="cursor-pointer hover:text-ff6b6b transition" aria-label="Tài khoản" onClick={() => { isLoggedIn ? navigate('/logout') : navigate('/login'); }}>👤</span>
            <span className="cursor-pointer hover:text-ff6b6b transition" aria-label="Giỏ hàng" onClick={() => navigate('/cart')}>🛒</span>
            <span className="cursor-pointer hover:text-ff6b6b transition" aria-label="Yêu thích" onClick={() => navigate('/wishlist')}>❤️</span>
            <span className="cursor-pointer hover:text-ff6b6b transition" aria-label="So sánh" onClick={() => navigate('/refresh')}>🔄</span>
            <span className="cursor-pointer hover:text-ff6b6b transition" aria-label="Tìm kiếm" onClick={() => navigate('/search')}>🔍</span>
          </div>
        </div>
      </header> */}
      
      <div className="flex-grow flex items-center justify-center p-6">
        <div className="contact-wrapper">
          <div className="contact-left">
            <div className="contact-section">
              <h2 className="contact-title">Liên Hệ Với Chúng Tôi</h2>
              <p className="contact-desc">Bạn có câu hỏi, cần hỗ trợ, hoặc muốn tìm hiểu thêm về dịch vụ của chúng tôi? Đội ngũ của chúng tôi luôn sẵn sàng hỗ trợ bạn.</p>
            </div>
            <div className="contact-map">
  <iframe
    title="Google Map"
    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.496094120155!2d106.6980253153343!3d10.773955592323917!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752ee9311f5977%3A0x837f54d2271d3b90!2zMTA3LzIzIEPGsOG7nWNoIE3hu5FuZyBUaMOgbmggOCwgUGjGsOG7nW5nIDcsIFTDom4gQsOsbmgsIFRow6BuaCBwaOG7kSBI4buNYyBN4bqhbmc!5e0!3m2!1svi!2s!4v1718075270297!5m2!1svi!2s"
    width="100%"
    height="300"
    style={{ border: 0 }}
    allowFullScreen=""
    loading="lazy"
    referrerPolicy="no-referrer-when-downgrade"
  ></iframe>
</div>

            <div className="contact-demo">
              <h3 className="demo-title">Yêu Cầu Thử Dùng</h3>
              <form className="demo-form">
                <input type="text" placeholder="Họ và tên" className="demo-input" />
                <input type="email" placeholder="Email" className="demo-input" />
                <button className="demo-btn">Yêu cầu</button>
              </form>
            </div>
          </div>
          <div className="contact-right">
            <div className="contact-info">
              <h3 className="info-title">Thông Tin Liên Hệ</h3>
              <div className="info-item">
                <span className="info-icon">📍</span>
                <p>107/23 Cạch Mạng Thăng 8, P.7, Tân Bình, TP.HCM</p>
              </div>
              <div className="info-item">
                <span className="info-icon">📞</span>
                <p>(+84) 0313-728-397</p>
              </div>
              <div className="info-item">
                <span className="info-icon">✉️</span>
                <p>info@themonaglobal.com</p>
              </div>
            </div>
            <div className="contact-form-wrapper">
              <h3 className="form-title">Liên Hệ Ngay</h3>
              <form className="contact-form" onSubmit={handleSubmit}>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-input"
                  placeholder="Họ và tên (*)"
                  required
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input"
                  placeholder="Email (*)"
                  required
                />
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="form-input"
                  placeholder="Chủ đề (*)"
                  required
                />
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="form-textarea"
                  placeholder="Nội dung (*)"
                  required
                />
                <button
                  type="submit"
                  className="form-btn"
                >
                  Gửi
                </button>
                {response && <p className="form-response">{response}</p>}
              </form>
            </div>
          </div>
        </div>
      </div>
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-logo">
            <img src="https://example.com/logo-violetvine.png" alt="VioletVine.com" className="footer-logo-img" />
            <p>Lầu 5, 387-389 Hai Bà Trưng Quận 3 TP HCM</p>
            <p>Công Ty Cổ Phần Phát Hành Sách TP HCM - VioletVine</p>
            <p>60 - 62 Lê Lợi, Q.1, TP. HCM, Việt Nam</p>
            <p>Bookie.com nhận đặt hàng trực tuyến và giao hàng tân nơi.</p>
            <p>KHÔNG hỗ trợ đặt mua và nhận hàng trực tiếp tại văn phòng cũng như tất cả Hệ Thống VioletVine trên toàn quốc.</p>
            {/* <a href="#" className="footer-cert">Giấy chứng nhận Đăng ký Kinh doanh số 0304132047 do Sở Kế hoạch và Đầu tư Thành phố Hồ Chí Minh cấp ngày 20/12/2005, sửa đổi lần thứ 10, ngày 20/05/2022.</a> */}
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
          {/* <div className="footer-contact">
            <h4>LIÊN HỆ</h4>
            <p>60 - 62 Lê Lợi, Q.1, TP. HCM</p>
            <p>Email: cskh@violetvine.com.vn</p>
            <p>Hotline: 1900636467</p>
          </div> */}
        </div>
        {/* <div className="footer-apps">
    <img src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" alt="Google Play" />
    <img src="https://www.freepnglogos.com/uploads/app-store-logo-png/download-app-store-logo-png-0.png" alt="App Store" />
  </div> */}
  <div className="footer-payments">
    <img src="https://upload.wikimedia.org/wikipedia/commons/d/d6/Visa_2021.svg" alt="Visa" /> {/* Có thể chuyển sang PNG nếu cần */}
    <img src="https://pngimg.com/uploads/mastercard/mastercard_PNG16.png" alt="Mastercard" />
    <img src="https://upload.wikimedia.org/wikipedia/commons/4/40/JCB_logo.svg" alt="JCB" /> {/* Chuyển sang PNG nếu cần */}
    <img src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" alt="Google Play" />
  </div>
        <p className="footer-copyright">Giấy chứng nhận Đăng ký Kinh doanh số 0304132047 do Sở Kế hoạch và Đầu tư Thành phố Hồ Chí Minh cấp ngày 20/12/2005, sửa đổi lần thứ 10, ngày 20/05/2022.</p>
      </footer>
    </div>
  );
};

export default ContactPage;