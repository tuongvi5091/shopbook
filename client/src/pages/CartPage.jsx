import React, { useEffect, useState } from "react";
import "./CartPage.css";

const API_URL = "http://localhost:5000/api"; // chỉnh theo server bạn

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const userId = localStorage.getItem("user_id"); // lưu sau khi login

  useEffect(() => {
    if (userId) {
      fetch(`${API_URL}/cart?user_id=${userId}`)
        .then((res) => res.json())
        .then((data) => {
          setCartItems(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Error loading cart:", err);
          setLoading(false);
        });
    }
  }, [userId]);

  const handleQuantityChange = async (cart_id, change) => {
    const item = cartItems.find((i) => i.cart_id === cart_id);
    if (!item) return;
    const newQty = item.quantity + change;
    if (newQty < 1) return;

    const updated = cartItems.map((i) =>
      i.cart_id === cart_id ? { ...i, quantity: newQty } : i
    );
    setCartItems(updated);
  };

  const handleRemove = async (cart_id) => {
    try {
      await fetch(`${API_URL}/cart/${cart_id}`, { method: "DELETE" });
      setCartItems(cartItems.filter((i) => i.cart_id !== cart_id));
    } catch (err) {
      console.error("Xoá item thất bại:", err);
    }
  };

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + (item.Book?.price || 0) * item.quantity,
    0
  );

  const handleCheckout = () => {
    window.location.href = "/checkout"; // chuyển qua trang Checkout
  };

  if (loading) return <div className="cart-loading">Đang tải giỏ hàng...</div>;

  return (
    <div className="cart-container">
      <h2>🛒 Giỏ hàng của bạn</h2>
      {cartItems.length === 0 ? (
        <p className="empty-cart">Giỏ hàng trống</p>
      ) : (
        <div className="cart-table">
          {cartItems.map((item) => (
            <div className="cart-item" key={item.cart_id}>
              <img
                src={item.Book?.image_url || "/no-image.png"}
                alt={item.Book?.title}
                className="cart-item-image"
              />
              <div className="cart-item-info">
                <h4>{item.Book?.title}</h4>
                <p className="author">Tác giả: {item.Book?.Author?.name || "N/A"}</p>
                <p className="price">{Number(item.Book?.price).toLocaleString()} đ</p>
                <div className="quantity-control">
                  <button onClick={() => handleQuantityChange(item.cart_id, -1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => handleQuantityChange(item.cart_id, +1)}>+</button>
                </div>
              </div>
              <div className="cart-item-actions">
                <p className="item-total">
                  {(item.Book?.price * item.quantity).toLocaleString()} đ
                </p>
                <button
                  className="remove-btn"
                  onClick={() => handleRemove(item.cart_id)}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {cartItems.length > 0 && (
        <div className="cart-summary">
          <h3>Tổng cộng: {totalPrice.toLocaleString()} đ</h3>
          <button className="checkout-btn" onClick={handleCheckout}>
            Thanh toán
          </button>
        </div>
      )}
    </div>
  );
}
