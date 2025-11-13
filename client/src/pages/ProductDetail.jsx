import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from "react-helmet-async";
import './ProductDetail.css';

// Hàm format giá tiền
const formatPrice = (price) =>
  price || price === 0
    ? Number(Math.round(price * 1000)).toLocaleString('vi-VN') + ' đ'
    : '';

/**
 * Helfpers to normalize API responses
 */
const extractBookFromResponse = (resp) => {
  // resp is parsed JSON from fetch(...).then(r => r.json())
  if (!resp) return null;

  // If API returns array directly
  if (Array.isArray(resp)) return resp[0] || null;

  // If API returns wrapper { success: true, data: ... } or { data: ... }
  if (typeof resp === 'object') {
    if ('data' in resp) {
      const d = resp.data;
      if (!d) return null;
      if (Array.isArray(d)) return d[0] || null;
      return d;
    }
    // If API returns { success: true, ... } but no data: try entire object as book
    if ('book_id' in resp || 'id' in resp || 'title' in resp) {
      return resp;
    }
  }

  return null;
};

const extractArrayFromResponse = (resp) => {
  if (!resp) return [];
  if (Array.isArray(resp)) return resp;
  if (typeof resp === 'object') {
    if ('data' in resp && Array.isArray(resp.data)) return resp.data;
    // sometimes API returns { success:true, data: { ... } } for single item -> wrap into array
    if ('data' in resp && resp.data && !Array.isArray(resp.data)) return [resp.data];
    // fallback: if raw object contains many book-like keys? not safe => return []
  }
  return [];
};

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('desc');
  const [zoom, setZoom] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Popup state
  const [popup, setPopup] = useState({ show: false, message: '', type: 'success' });

  // Hàm mở popup
  const showPopup = (message, type = 'success') => {
    setPopup({ show: true, message, type });
    setTimeout(() => {
      setPopup({ show: false, message: '', type: 'success' });
    }, 2000);
  };

  // Load chi tiết sách
  useEffect(() => {
    setLoading(true);
    setError(null);

    fetch(`/api/books/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error(`API error: ${r.status} ${r.statusText}`);
        return r.json();
      })
      .then((response) => {
        console.log('[ProductDetail] /api/books/:id response ->', response);
        const bookData = extractBookFromResponse(response);
        if (!bookData || Object.keys(bookData).length === 0) {
          throw new Error('Data sách rỗng - kiểm tra backend query cho ID này');
        }
        setBook(bookData);
        // ensure qty not exceed stock
        if (bookData.stock_quantity && bookData.stock_quantity < qty) {
          setQty(Math.max(1, bookData.stock_quantity));
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Lỗi fetch book:', err);
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  // Load danh sách liên quan
  useEffect(() => {
    fetch(`/api/books`)
      .then((r) => {
        if (!r.ok) throw new Error(`API error: ${r.status} ${r.statusText}`);
        return r.json();
      })
      .then((response) => {
        console.log('[ProductDetail] /api/books (related) response ->', response);
        const relatedData = extractArrayFromResponse(response);
        setRelated(relatedData);
      })
      .catch((err) => {
        console.error('Lỗi fetch related:', err);
        setRelated([]);
      });
  }, []);

  // Lọc sản phẩm liên quan
  const relatedFiltered = useMemo(() => {
    if (!book || !Array.isArray(related)) return [];
    return related
      .filter(
        (b) =>
          b.book_id !== book.book_id &&
          (b.category_id === book.category_id || !book.category_id)
      )
      .slice(0, 6);
  }, [book, related]);

  // Sử dụng discount từ API
  const discountPct = useMemo(() => {
    return book?.discount_percentage || 0;
  }, [book]);

  // Thêm sản phẩm vào giỏ
  const addToCart = () => {
    if (!book) {
      showPopup('Không có sản phẩm để thêm', 'error');
      return;
    }
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const idx = cart.findIndex((i) => i.book_id === book.book_id);

    if (idx >= 0) cart[idx].qty += qty;
    else cart.push({ ...book, qty });

    localStorage.setItem('cart', JSON.stringify(cart));

    showPopup('🛒 Đã thêm sản phẩm vào giỏ hàng!', 'success');
  };

  // Giới hạn số lượng khi nhập/tăng giảm
  const handleQtyChange = (val) => {
    if (!book) return;
    const n = Number(val) || 1;
    if (book.stock_quantity !== undefined && n > book.stock_quantity) {
      showPopup(`⚠️ Chỉ còn ${book.stock_quantity} sản phẩm trong kho!`, 'error');
      setQty(book.stock_quantity);
    } else if (n < 1) {
      setQty(1);
    } else {
      setQty(n);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="pd-container">
        <div className="pd-skeleton">Đang tải sản phẩm...</div>
      </div>
    );
  }

  // Error
  if (error || !book) {
    return (
      <div className="pd-container">
        <div className="pd-error">
          {error || 'Sản phẩm không tồn tại. Kiểm tra ID hoặc server.'}
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {book?.title
            ? `${book.title} - Bookie.com`
            : 'Chi tiết sản phẩm - Bookie.com'}
        </title>
        <meta
          name="description"
          content={book?.description || 'Mô tả sản phẩm sách tại Bookie.com'}
        />
      </Helmet>

      <div className="pd-container">
        {/* Breadcrumb */}
        <nav className="pd-breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <Link
            to={`/category/${encodeURIComponent(
              book.Category?.name || 'tat-ca'
            )}`}
          >
            {book.Category?.name || 'Danh mục'}
          </Link>
          <span>/</span>
          <span className="current">{book.title}</span>
        </nav>

        {/* Nội dung chính */}
        <div className="pd-main">
          {/* Hình ảnh */}
          <div className="pd-gallery">
            <div
              className={`pd-image ${zoom ? 'zoom' : ''}`}
              onMouseEnter={() => setZoom(true)}
              onMouseLeave={() => setZoom(false)}
            >
              <img
                src={
                  book.image_url ||
                  'https://placehold.co/300x300?text=No+Image'
                }
                alt={book.title || 'Sản phẩm'}
              />
            </div>
          </div>

          {/* Thông tin */}
          <div className="pd-info">
            <h1 className="pd-title">{book.title || 'Tiêu đề không có'}</h1>
            {book.Author?.name && (
              <div className="pd-author">
                Tác giả: <b>{book.Author.name}</b>
              </div>
            )}

            {book.stock_quantity !== undefined && (
              <div
                className={`pd-stock ${
                  book.stock_quantity > 0 ? 'in' : 'out'
                }`}
              >
                {book.stock_quantity > 0
                  ? `Còn hàng (${book.stock_quantity})`
                  : 'Hết hàng'}
              </div>
            )}

            {book.stock_quantity > 0 && book.stock_quantity <= 5 && (
              <div className="pd-warning">
                ⏰ Nhanh tay! Chỉ còn {book.stock_quantity} sản phẩm.
              </div>
            )}

            <div className="pd-prices">
              {book.has_discount && book.original_price && (
                <span className="pd-original">
                  {formatPrice(book.original_price)}
                </span>
              )}
              <span className="pd-sale">
                {formatPrice(book.has_discount ? book.discounted_price : book.price)}
              </span>
              {book.has_discount && discountPct > 0 && (
                <span className="pd-badge">-{discountPct}%</span>
              )}
            </div>

            <div className="pd-actions sticky">
              <div className="qty">
                <button
                  onClick={() => handleQtyChange(qty - 1)}
                  disabled={qty <= 1}
                >
                  −
                </button>
                <input
                  type="number"
                  min="1"
                  max={book.stock_quantity}
                  value={qty}
                  onChange={(e) =>
                    handleQtyChange(Number(e.target.value) || 1)
                  }
                />
                <button
                  onClick={() => handleQtyChange(qty + 1)}
                  disabled={book.stock_quantity !== undefined && qty >= book.stock_quantity}
                >
                  +
                </button>
              </div>

              <button
                className="btn-primary"
                disabled={book.stock_quantity === 0}
                onClick={addToCart}
              >
                Thêm vào giỏ
              </button>
              <button
                className="btn-outline"
                onClick={() =>
                  navigate(`/checkout?item=${book.book_id}&qty=${qty}`)
                }
              >
                Mua ngay
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="pd-tabs">
          <div className="tabs-head">
            <button
              className={activeTab === 'desc' ? 'active' : ''}
              onClick={() => setActiveTab('desc')}
            >
              Mô tả
            </button>
            <button
              className={activeTab === 'detail' ? 'active' : ''}
              onClick={() => setActiveTab('detail')}
            >
              Chi tiết
            </button>
            <button
              className={activeTab === 'review' ? 'active' : ''}
              onClick={() => setActiveTab('review')}
            >
              Đánh giá
            </button>
          </div>
          <div className="tabs-body">
            {activeTab === 'desc' && (
              <div className="tab-pane">
                {book.description ? (
                  <p className="pd-desc">{book.description}</p>
                ) : (
                  <p className="pd-desc">Chưa có mô tả cho sản phẩm này.</p>
                )}
              </div>
            )}
            {activeTab === 'detail' && (
              <div className="tab-pane">
                <ul className="pd-specs">
                  <li>
                    <span>Tác giả</span>
                    <b>{book.Author?.name || '—'}</b>
                  </li>
                  <li>
                    <span>Danh mục</span>
                    <b>{book.Category?.name || '—'}</b>
                  </li>
                  <li>
                    <span>Giá</span>
                    <b>{formatPrice(book.price)}</b>
                  </li>
                  {book.original_price && (
                    <li>
                      <span>Giá gốc</span>
                      <b>{formatPrice(book.original_price)}</b>
                    </li>
                  )}
                  <li>
                    <span>Tình trạng</span>
                    <b>{book.stock_quantity > 0 ? 'Còn hàng' : 'Hết hàng'}</b>
                  </li>
                </ul>
              </div>
            )}
            {activeTab === 'review' && (
              <div className="tab-pane">
                <p>
                  Chưa có đánh giá. Hãy là người đầu tiên đánh giá sản phẩm này!
                </p>
                <button
                  className="btn-outline"
                  onClick={() => alert('Tính năng review demo')}
                >
                  Viết đánh giá
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sản phẩm liên quan */}
        {relatedFiltered.length > 0 && (
          <section className="pd-related">
            <h2>Sản phẩm liên quan</h2>
            <div className="rel-grid">
              {relatedFiltered.map((b) => (
                <div
                  key={b.book_id}
                  className="rel-card"
                  onClick={() => navigate(`/product/${b.book_id}`)}
                >
                  <div className="rel-img">
                    <img src={b.image_url} alt={b.title} />
                  </div>
                  <div className="rel-name" title={b.title}>
                    {b.title}
                  </div>
                  <div className="rel-price">
                    {b.original_price && (
                      <span className="orig">
                        {formatPrice(b.original_price)}
                      </span>
                    )}
                    <span className="sale">{formatPrice(b.price)}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="footer">
          <div className="footer-container">
            <div className="footer-logo">
              <img
                src="https://example.com/logo-violetvine.png"
                alt="Bookie.com"
                className="footer-logo-img"
              />
              <p>Lầu 5, 387-389 Hai Bà Trưng Quận 3 TP HCM</p>
              <p>Công Ty Cổ Phần Phát Hành Sách TP HCM - Bookie</p>
              <p>60 - 62 Lê Lợi, Q.1, TP. HCM, Việt Nam</p>
              <p>
                Bookie.com nhận đặt hàng trực tuyến và giao hàng tận nơi. KHÔNG
                hỗ trợ đặt mua và nhận hàng trực tiếp tại văn phòng cũng như tất
                cả Hệ Thống Bookie trên toàn quốc.
              </p>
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
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/d/d6/Visa_2021.svg"
              alt="Visa"
            />
            <img
              src="https://pngimg.com/uploads/mastercard/mastercard_PNG16.png"
              alt="Mastercard"
            />
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/4/40/JCB_logo.svg"
              alt="JCB"
            />
            <img
              src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
              alt="Google Play"
            />
          </div>
          <p className="footer-copyright">
            Giấy chứng nhận Đăng ký Kinh doanh số 0304132047 do Sở Kế hoạch và
            Đầu tư Thành phố Hồ Chí Minh cấp ngày 20/12/2005, sửa đổi lần thứ
            10, ngày 20/05/2022.
          </p>
        </footer>
      </div>

      {/* Popup thông báo */}
      {popup.show && (
        <div className={`popup ${popup.type}`}>
          <p>{popup.message}</p>
        </div>
      )}
    </>
  );
};

export default ProductDetail;
  