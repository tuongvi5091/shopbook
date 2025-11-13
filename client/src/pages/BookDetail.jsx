import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import './BookDetail.css';

const API = 'http://localhost:5000';

const fmt = n => Number(n || 0).toLocaleString('vi-VN') + ' VNĐ';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [qty, setQty] = useState(1);
  const [previewOpen, setPreviewOpen] = useState(false);

  const userId = Number(localStorage.getItem('user_id') || 1); // giả lập

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API}/api/books/${id}`);
        const data = await res.json();
        setBook(data);
      } catch (e) {
        setBook(null);
      }
    })();
  }, [id]);

  const image = (b) => {
    if (!b?.image_url) return 'https://via.placeholder.com/280x360?text=No+Image';
    return b.image_url.startsWith('http') ? b.image_url : `${API}/images/${b.image_url}`;
  };

  const addToCart = async () => {
    try {
      await fetch(`${API}/api/cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, book_id: book.book_id, quantity: qty }),
      });
      alert('Đã thêm vào giỏ hàng!');
    } catch {
      alert('Không thể thêm vào giỏ!');
    }
  };

  const buyNow = async () => {
    // tạo đơn ngay với 1 item
    try {
      const payload = {
        user_id: userId,
        shipping_address: 'Địa chỉ mặc định',
        items: [{ book_id: book.book_id, quantity: qty, price: book.price }],
      };
      const res = await fetch(`${API}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data?.order_id) {
        alert(`Đặt hàng thành công! Mã đơn #${data.order_id}`);
      } else {
        alert('Đặt hàng thất bại!');
      }
    } catch {
      alert('Đặt hàng lỗi!');
    }
  };

  if (!book) return <div className="book-detail-page"><p>Đang tải...</p></div>;

  const percent =
    book.original_price && book.price
      ? Math.round(((book.original_price - book.price) / book.original_price) * 100)
      : null;

  return (
    <div className="book-detail-page">
      <div className="book-detail-container">
        <div className="book-info">
          <div className="book-image-section">
            <img src={image(book)} alt={book.title} className="book-main-image" />
            <button className="preview-btn" onClick={() => setPreviewOpen(true)}>Xem thử (Preview)</button>
          </div>
          <div className="book-details">
            <h1>{book.title}</h1>
            <div className="price-section">
              {book.original_price && <p className="original-price">{fmt(book.original_price)}</p>}
              <p className="sale-price">{fmt(book.price)}</p>
              {percent ? <span className="discount-badge">-{percent}%</span> : null}
            </div>

            <div className="meta">
              <div><b>ISBN:</b> {book.isbn}</div>
              <div><b>Năm XB:</b> {book.publication_year || '-'}</div>
              <div><b>Tồn kho:</b> {book.stock_quantity}</div>
              <div><b>Thể loại (ID):</b> {book.category_id}</div>
              <div><b>Nhà XB (ID):</b> {book.publisher_id}</div>
            </div>

            <div className="quantity-section">
              <label>Số lượng:</label>
              <input type="number" min="1" value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value || 1)))} />
            </div>

            <div className="action-buttons">
              <button className="add-to-cart-btn" onClick={addToCart}>Thêm vào giỏ</button>
              <button className="buy-now-btn" onClick={buyNow}>Mua ngay</button>
            </div>

            <div className="ratings-section">
              <h3>Đánh giá</h3>
              <p>Chưa có đánh giá. (để trống API sau này)</p>
              <form className="review-form" onSubmit={(e)=>e.preventDefault()}>
                <textarea placeholder="Viết đánh giá..."></textarea>
                <button type="submit">Gửi</button>
              </form>
            </div>
          </div>
        </div>

        <div className="description-section">
          <h2>Giới thiệu sách</h2>
          <p>{book.description || 'Đang cập nhật mô tả...'}</p>
        </div>
      </div>

      {previewOpen && (
        <div className="preview-modal" onClick={() => setPreviewOpen(false)}>
          <div className="preview-content" onClick={e=>e.stopPropagation()}>
            <button className="close-preview" onClick={() => setPreviewOpen(false)}>×</button>
            <h3>Xem thử: {book.title}</h3>
            <img src={image(book)} alt="preview" style={{maxWidth:'100%'}} />
          </div>
        </div>
      )}
    </div>
  );
}
