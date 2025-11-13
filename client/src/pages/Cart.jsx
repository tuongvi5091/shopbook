import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import "./Cart.css";

const Cart = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);

  // Hàm format tiền đ
  const formatPrice = (price) =>
    price || price === 0 ? Number(Math.round(price * 1000)).toLocaleString('vi-VN') + ' đ' : '';

  useEffect(() => {
    const localCart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCartItems(localCart);
    console.log("Cart Items:", localCart);  // Thêm dòng này để in ra console
  }, []);

  const removeItem = (book_id) => {
    const updated = cartItems.filter((i) => i.book_id !== book_id);
    setCartItems(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
  };

  const updateQty = (book_id, newQty) => {
    if (newQty < 1) return; // không cho nhỏ hơn 1
    const updated = cartItems.map((i) =>
      i.book_id === book_id ? { ...i, qty: newQty } : i
    );
    setCartItems(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
  };

  const total = cartItems.reduce((sum, i) => {
    const price = i.has_discount ? i.discounted_price : i.price;
    return sum + Math.round(price * 1000) * i.qty;
  }, 0);

  const originalTotal = cartItems.reduce((sum, i) => {
    const price = i.original_price || i.price;
    return sum + Math.round(price * 1000) * i.qty;
  }, 0);

  const totalSavings = originalTotal - total;

  return (
    <div className="cart-container">
      <h1 className="cart-title">Giỏ hàng</h1>
      {cartItems.length === 0 ? (
        <p className="empty-cart">Giỏ hàng của bạn đang trống.</p>
      ) : (
        <>
          <table className="cart-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Giá</th>
                <th>Số lượng</th>
                <th>Tổng</th>
                <th>Xóa</th>
              </tr>
            </thead>
            <tbody>
              {cartItems.map((i) => (
                <tr key={i.book_id}>
                  <td className="cart-product">
                    <img
                      src={i.image}
                      alt={i.title}
                      className="cart-image"
                    />
                    <span>{i.title}</span>
                  </td>
                  <td>
                    <div className="price-info">
                      {i.has_discount && i.original_price && (
                        <span className="original-price">{formatPrice(i.original_price)}</span>
                      )}
                      <span className="current-price">
                        {formatPrice(i.has_discount ? i.discounted_price : i.price)}
                      </span>
                      {i.has_discount && i.discount_percentage > 0 && (
                        <span className="discount-badge">-{i.discount_percentage}%</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <button
                      className="cart-btn qty"
                      onClick={() => updateQty(i.book_id, i.qty - 1)}
                    >
                      -
                    </button>
                    <span className="cart-qty">{i.qty}</span>
                    <button
                      className="cart-btn qty"
                      onClick={() => updateQty(i.book_id, i.qty + 1)}
                    >
                      +
                    </button>
                  </td>
                  <td>
                    {formatPrice((i.has_discount ? i.discounted_price : i.price) * i.qty)}
                  </td>
                  <td>
                    <button
                      className="cart-btn delete"
                      onClick={() => removeItem(i.book_id)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cart-summary">
            {totalSavings > 0 && (
              <div className="savings-info">
                <div className="original-total">
                  Tổng gốc: <span>{formatPrice(originalTotal / 1000)}</span>
                </div>
                <div className="savings">
                  Bạn đã tiết kiệm: <span className="savings-amount">{formatPrice(totalSavings / 1000)}</span>
                </div>
              </div>
            )}
            <div className="cart-total">
              Tổng cộng: <span>{formatPrice(total / 1000)}</span>
            </div>
            <button
              className="checkout-btn"
              onClick={() => navigate("/checkout")}
            >
              Thanh toán
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;