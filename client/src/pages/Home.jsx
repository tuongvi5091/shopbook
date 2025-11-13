import React, { useState, useEffect } from 'react';
import './Home.css';
import { useNavigate } from 'react-router-dom';
import axios from "axios";
import { FaBook, FaMoneyBillWave, FaBoxOpen, FaSort } from "react-icons/fa";

// ✅ Lấy API_URL từ .env
const API_URL = import.meta.env.VITE_API_URL || '/api';

const Home = () => {
  const [books, setBooks] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [suggestedQueries, setSuggestedQueries] = useState([]);
  const [filters, setFilters] = useState({
    category: '',
    priceRange: '',
    publisher: '',
    stock: ''
  });
  const [sortOption, setSortOption] = useState('');
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  const bannerImages = [
    "https://cdn1.fahasa.com/media/magentothem/banner7/Trangtapvo_t8_resize_840x320.png",
    "https://cdn1.fahasa.com/media/magentothem/banner7/TrangConan_Resize_840x320.png",
    "https://cdn1.fahasa.com/media/magentothem/banner7/Trangdungcuhoctap_840x320.png",
    "https://cdn1.fahasa.com/media/magentothem/banner7/TrangUuDaiT8_840x320_1.png"
  ];

  // Load tất cả sách khi vào trang
  useEffect(() => {
    axios.get("/api/books")
      .then(res => {
        console.log("📖 API response:", res.data);
        setBooks(Array.isArray(res.data) ? res.data : res.data.data || []);
      })
      .catch(err => console.error("❌ Error fetching books:", err));
  }, []);

  // Hiện popup 5s
  useEffect(() => {
    setShowPopup(true);
    const timer = setTimeout(() => setShowPopup(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  // Slide auto chuyển
  useEffect(() => {
    const slideTimer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % bannerImages.length);
    }, 3000);
    return () => clearInterval(slideTimer);
  }, [bannerImages.length]);

  // Flash Sale countdown
  useEffect(() => {
    const endTime = new Date();
    endTime.setHours(23, 59, 59, 999);
    const countdown = setInterval(() => {
      const now = new Date();
      const diff = endTime - now;
      if (diff <= 0) {
        clearInterval(countdown);
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
      } else {
        setTimeLeft({
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / (1000 * 60)) % 60),
          seconds: Math.floor((diff / 1000) % 60)
        });
      }
    }, 1000);
    return () => clearInterval(countdown);
  }, []);

  // Logic search từ API gợi ý
  useEffect(() => {
    if (searchTerm.trim()) {
      fetch(`${API_URL}/search?q=${encodeURIComponent(searchTerm)}`)
        .then(res => res.json())
        .then(data => {
          // 👉 Log ra console để xem API trả về cái gì
        console.log("🔎 Search API response:", data);
        
          setSuggestedQueries(Array.isArray(data.suggestions) ? data.suggestions : []);
          setSearchResults(Array.isArray(data.products) ? data.products : []);
          console.log(searchResults);
          
        })
        .catch(err => {
          console.error("❌ Lỗi Search API:", err);
          setSuggestedQueries([]);
          setSearchResults([]);
        });
    } else {
      setSuggestedQueries([]);
      setSearchResults([]);
    }
  }, [searchTerm]);

  // Lọc & Sắp xếp
  const applyFiltersAndSorting = () => {
    let result = [...books];

    if (filters.category) {
      result = result.filter(b => b.category?.toLowerCase() === filters.category.toLowerCase());
    }
    if (filters.publisher) {
      result = result.filter(b => b.publisher?.toLowerCase().includes(filters.publisher.toLowerCase()));
    }
    if (filters.stock === 'in') {
      result = result.filter(b => b.stock_quantity > 0);
    } else if (filters.stock === 'out') {
      result = result.filter(b => b.stock_quantity <= 0);
    }
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      result = result.filter(b => b.price >= min && b.price <= max);
    }

    // Sắp xếp
    if (sortOption === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOption === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortOption === 'newest') {
      result.sort((a, b) => new Date(b.release_date) - new Date(a.release_date));
    } else if (sortOption === 'bestseller') {
      result.sort((a, b) => b.sold - a.sold);
    }

    return result;
  };

  const filteredBooks = applyFiltersAndSorting();

  // ================== Helper UI ==================
  const handleBuyNow = id => {
    navigate(`/product/${id}`);
    setShowPopup(false);
  };

  const formatPrice = price =>
    price || price === 0 ? Number(Math.round(price * 1000)).toLocaleString('vi-VN') + ' đ' : '';

  const getImageUrl = (book) => {
    if (!book.image_url) return "/images/placeholder.png";
    if (book.image_url.startsWith("http")) return book.image_url;
    return `${API_URL}/images/${book.image_url}`;
  };

  const getStockStatus = (stock) => {
    if (stock <= 0) return 'Hết hàng';
    if (stock < 10) return 'Sắp hết';
    return '';
  };

  // ================== Render Book Card ==================
  const renderBookCard = (book) => {
    // Sử dụng discount từ API
    const discountPercent = book.discount_percentage || 0;
    const hasDiscount = book.has_discount || false;

    const sold = Math.floor((book.book_id * 12345 % 100000) / 100) + 10;
    const barWidth = Math.min((sold / 1000) * 100, 100);

    return (
      <div className="book-card" key={book.book_id}>
        <div className="book-image">
          <img src={getImageUrl(book)} alt={book.title} />
          {hasDiscount && discountPercent > 0 && (
            <span className="discount-badge">-{discountPercent}%</span>
          )}
        </div>
        <h3>{book.title}</h3>
        <div className="price-wrapper">
          {hasDiscount && book.original_price && (
            <span className="original-price">{formatPrice(book.original_price)}</span>
          )}
          <span className="sale-price">
            {formatPrice(hasDiscount ? book.discounted_price : book.price)}
          </span>
        </div>
        <div className="stock-status">
          <span className={getStockStatus(book.stock_quantity) ? 'low-stock' : ''}>
            {getStockStatus(book.stock_quantity)}
          </span>
          <span className="sold-count">Đã bán {sold}</span>
        </div>
        <div className="sold-bar" style={{ width: `${barWidth}%` }}></div>
        <button className="buy-now-btn" onClick={() => handleBuyNow(book.book_id)}>Mua ngay</button>
      </div>
    );
  };

  return (
    <div className="home-page">
      {/* Popup */}
      {showPopup && (
        <div className="popup-overlay">
          <div className="popup-content">
            <button className="close-btn" onClick={() => setShowPopup(false)}>×</button>
            <img
              src="https://image.moengage.com/tr:w-497,h-612,c-maintain_ratio/fahasamoengage/images/202508190745458440057YUPMIRemindFreeshipt4960x12002pngfahasamoengage/images.png"
              alt="Promotion Popup"
              className="popup-image"
            />
          </div>
        </div>
      )}

      {/* Bộ lọc & sắp xếp */}
      <div className="filter-sort-bar">
        <div className="filter-group">
          <FaBook className="filter-icon" />
          <select onChange={e => setFilters({ ...filters, category: e.target.value })}>
            <option value="">Thể loại</option>
            <option value="tiểu thuyết">Tiểu thuyết</option>
            <option value="kinh tế">Kinh tế</option>
            <option value="giáo trình">Giáo trình</option>
          </select>
        </div>

        <div className="filter-group">
          <FaMoneyBillWave className="filter-icon" />
          <select onChange={e => setFilters({ ...filters, priceRange: e.target.value })}>
            <option value="">Khoảng giá</option>
            <option value="0-50000">0 - 50,000đ</option>
            <option value="50000-200000">50,000 - 200,000đ</option>
            <option value="200000-1000000">200,000 - 1,000,000đ</option>
          </select>
        </div>

        <div className="filter-group">
          <FaBoxOpen className="filter-icon" />
          <select onChange={e => setFilters({ ...filters, stock: e.target.value })}>
            <option value="">Tình trạng</option>
            <option value="in">Còn hàng</option>
            <option value="out">Hết hàng</option>
          </select>
        </div>

        <div className="filter-group">
          <FaSort className="filter-icon" />
          <select onChange={e => setSortOption(e.target.value)}>
            <option value="">Sắp xếp</option>
            <option value="price-asc">Giá ↑</option>
            <option value="price-desc">Giá ↓</option>
            <option value="newest">Mới nhất</option>
            <option value="bestseller">Bán chạy</option>
          </select>
        </div>
      </div>

      {/* Slider */}
      <div className="banner-slider">
        {bannerImages.map((img, idx) => (
          <img key={idx} src={img} className={idx === currentSlide ? "active" : ""} alt={`Banner ${idx + 1}`} />
        ))}
      </div>

      {/* Flash Sale */}
      <section className="flash-sale">
        <div className="flash-sale-header">
          <h2>Flash Sale Hôm Nay</h2>
          <div className="countdown">
            {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
          </div>
        </div>
        <div className="book-grid">
          {filteredBooks.slice(0, 8).map(renderBookCard)}
        </div>
      </section>

      {/* Main content */}
      <main>
        <section className="grid-section">
          <h2>Sách nổi bật</h2>
          <div className="book-grid">{filteredBooks.slice(0, 15).map(renderBookCard)}</div>
        </section>
        <section className="grid-section">
          <h2>Sách mới</h2>
          <div className="book-grid">{filteredBooks.slice(15, 30).map(renderBookCard)}</div>
        </section>
        <section className="grid-section">
          <h2>Sách bán chạy</h2>
          <div className="book-grid">{filteredBooks.slice(30, 45).map(renderBookCard)}</div>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-logo">
            <img src="https://example.com/logo-violetvine.png" alt="Bookie.com" className="footer-logo-img" />
            <p>Lầu 5, 387-389 Hai Bà Trưng Quận 3 TP HCM</p>
            <p>Công Ty Cổ Phần Phát Hành Sách TP HCM - Bookie</p>
            <p>60 - 62 Lê Lợi, Q.1, TP. HCM, Việt Nam</p>
            <p>Bookie.com nhận đặt hàng trực tuyến và giao hàng tận nơi.</p>
            <p>KHÔNG hỗ trợ đặt mua và nhận hàng trực tiếp tại văn phòng cũng như tất cả Hệ Thống Bookie trên toàn quốc.</p>
          </div>
          <div className="footer-column">
            <h4>DỊCH VỤ</h4>
            <ul>
              <li>Điều khoản sử dụng</li>
              <li>Chính sách bảo mật thông tin cá nhân</li>
              <li>Chính sách bảo mật thanh toán</li>
              <li>Giới thiệu Bookie</li>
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
        <p className="footer-copyright">
          Giấy chứng nhận Đăng ký Kinh doanh số 0304132047 do Sở Kế hoạch và Đầu tư Thành phố Hồ Chí Minh cấp ngày 20/12/2005, sửa đổi lần thứ 10, ngày 20/05/2022.
        </p>
      </footer>
    </div>
  );
};

export default Home;
