import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./BookList.css";

const BookList = () => {
  const [books, setBooks] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();

  // Lấy query string từ URL (?q=...)
  const queryParams = new URLSearchParams(location.search);
  const keyword = queryParams.get("q") || "";

  useEffect(() => {
    if (!keyword) return;

    fetch(`http://localhost:5000/api/books/search?q=${keyword}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setBooks(data);
        else setBooks([]);
      })
      .catch((err) => {
        console.error("❌ Lỗi khi tìm kiếm:", err);
        setBooks([]);
      });
  }, [keyword]);

  const handleBuyNow = (id) => {
    navigate(`/product/${id}`);
  };

  const formatPrice = (price) =>
    price ? price.toLocaleString("vi-VN") + " VNĐ" : "";

  return (
    <div className="booklist-page">
      <h2>Kết quả tìm kiếm cho: "{keyword}"</h2>
      {books.length === 0 ? (
        <p>Không tìm thấy sản phẩm nào.</p>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <div key={book.id} className="book-card">
              <img src={book.image_url} alt={book.title} />
              <h3>{book.title}</h3>
              <p className="sale-price">{formatPrice(book.price)}</p>
              <button
                className="buy-now-btn"
                onClick={() => handleBuyNow(book.id)}
              >
                Mua ngay
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookList;
