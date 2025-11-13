import React from "react";
import "./FlashSale.css";

const FlashSale = ({ books }) => {
  const calcDiscount = (original, price) => {
    if (!original || !price) return 0;
    return Math.round(((original - price) / original) * 100);
  };

  return (
    <div className="flashsale-container">
      {books.map((book) => {
        const discount = calcDiscount(book.original_price, book.price);

        return (
          <div key={book.id} className="book-card">
            <img
              src={book.image || "https://via.placeholder.com/200x280"}
              alt={book.title}
              className="book-img"
            />

            <h3 className="book-title">{book.title}</h3>

            <div className="price-wrapper">
              {book.original_price && (
                <span className="old-price">
                  {book.original_price.toLocaleString()} đ
                </span>
              )}
              <span className="new-price">
                {book.price.toLocaleString()} đ
              </span>
              {discount > 0 && (
                <span className="discount-badge">-{discount}%</span>
              )}
            </div>

            <p className="sold">Đã bán {book.sold || 0}</p>

            <button className="buy-now-btn">MUA NGAY</button>
          </div>
        );
      })}
    </div>
  );
};

export default FlashSale;
