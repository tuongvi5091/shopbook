// WishlistPage.js
import React from 'react';
import './WishlistPage.css';

const WishlistPage = () => {
  // Fake data wishlist với ảnh thực
  const wishlist = [
    { id: 1, name: 'Harry Potter và Hòn Đá Phù Thủy', price: '200.000 VNĐ', image: 'https://m.media-amazon.com/images/I/81YOuOGFCJL._AC_UF1000,1000_QL80_.jpg' },
    { id: 2, name: 'Chúa Nhẫn - Hội Đồng Nhẫn', price: '300.000 VNĐ', image: 'https://m.media-amazon.com/images/I/71jLBXtWJWL._AC_UF1000,1000_QL80_.jpg' },
  ];

  return (
    <div className="wishlist-page">
      <h1>Sách đang theo dõi</h1>
      {wishlist.length > 0 ? (
        <div className="wishlist-grid">
          {wishlist.map(book => (
            <div key={book.id} className="book-card">
              <img src={book.image} alt={book.name} />
              <h3>{book.name}</h3>
              <p>{book.price}</p>
              <button>Thêm vào giỏ</button>
              <button>Xóa</button>
            </div>
          ))}
        </div>
      ) : (
        <p>Chưa theo dõi sách nào.</p>
      )}
    </div>
  );
};

export default WishlistPage;