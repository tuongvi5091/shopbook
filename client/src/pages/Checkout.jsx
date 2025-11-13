import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Checkout.css";

function Checkout() {
  const navigate = useNavigate();

  // 🔐 Kiểm tra đăng nhập
  useEffect(() => {
    const user = localStorage.getItem("user"); // hoặc "token"
    if (!user) {
      alert("Vui lòng đăng nhập để tiếp tục thanh toán!");
      navigate("/login"); // chuyển qua login
    }
  }, [navigate]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    payment: "cod",
    shipping: "standard",
    agree: false,
  });

  const [cart] = useState([
    { id: 1, title: "Harry Potter", price: 120000, qty: 1 },
    { id: 2, title: "Chúa Nhẫn", price: 150000, qty: 2 },
  ]);

  const [discount, setDiscount] = useState(0);
  const [discountCode, setDiscountCode] = useState("");

  // Xử lý input
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // Áp dụng mã giảm giá
  const applyDiscount = () => {
    if (discountCode === "SALE10") {
      setDiscount(0.1);
      alert("Áp dụng mã giảm giá thành công!");
    } else {
      setDiscount(0);
      alert("Mã giảm giá không hợp lệ.");
    }
  };

  // Submit
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.agree) {
      alert("Bạn cần đồng ý với chính sách & điều khoản mua hàng!");
      return;
    }
    alert("Thanh toán thành công!");
  };

  // Tính toán
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingFee = formData.shipping === "express" ? 40000 : 20000;
  const discountAmount = subtotal * discount;
  const total = subtotal + shippingFee - discountAmount;

  return (
    <div className="checkout-container">
      <h2>Thanh toán</h2>
      <div className="checkout-content">
        {/* Form thông tin */}
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h3>Thông tin khách hàng</h3>
          <input
            type="text"
            name="name"
            placeholder="Họ và tên"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="phone"
            placeholder="Số điện thoại"
            value={formData.phone}
            onChange={handleChange}
            required
          />
          <textarea
            name="address"
            placeholder="Địa chỉ giao hàng"
            value={formData.address}
            onChange={handleChange}
            required
          />

          <h3>Phương thức vận chuyển</h3>
          <select
            name="shipping"
            value={formData.shipping}
            onChange={handleChange}
          >
            <option value="standard">Giao hàng tiêu chuẩn (20,000đ)</option>
            <option value="express">Giao hàng nhanh (40,000đ)</option>
          </select>

          <h3>Phương thức thanh toán</h3>
          <div className="payment-methods">
            <label>
              <input
                type="radio"
                name="payment"
                value="cod"
                checked={formData.payment === "cod"}
                onChange={handleChange}
              />
              📦 Thanh toán khi nhận hàng (COD)
            </label>
            <label>
              <input
                type="radio"
                name="payment"
                value="bank"
                checked={formData.payment === "bank"}
                onChange={handleChange}
              />
              🏦 Chuyển khoản ngân hàng
            </label>
            <label>
              <input
                type="radio"
                name="payment"
                value="momo"
                checked={formData.payment === "momo"}
                onChange={handleChange}
              />
              📱 Ví MoMo
            </label>
          </div>

          <h3>Mã giảm giá</h3>
          <div className="discount-box">
            <input
              type="text"
              placeholder="Nhập mã giảm giá"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
            />
            <button type="button" onClick={applyDiscount}>
              Áp dụng
            </button>
          </div>

          <div className="agree-policy">
            <input
              type="checkbox"
              name="agree"
              checked={formData.agree}
              onChange={handleChange}
            />
            <span>
              Tôi đồng ý với{" "}
              <a href="/terms" target="_blank" rel="noopener noreferrer">
                chính sách & điều khoản mua hàng
              </a>
            </span>
          </div>

          <button type="submit" className="checkout-btn">
            Xác nhận đặt hàng
          </button>
        </form>

        {/* Tóm tắt đơn hàng */}
        <div className="checkout-summary">
          <h3>Đơn hàng của bạn</h3>
          <ul>
            {cart.map((item) => (
              <li key={item.id}>
                <span>
                  {item.title} x {item.qty}
                </span>
                <span>{(item.price * item.qty).toLocaleString()} đ</span>
              </li>
            ))}
          </ul>
          <div className="checkout-total">
            <p>
              <strong>Tạm tính:</strong>
              <span>{subtotal.toLocaleString()} đ</span>
            </p>
            <p>
              <strong>Phí vận chuyển:</strong>
              <span>{shippingFee.toLocaleString()} đ</span>
            </p>
            {discount > 0 && (
              <p>
                <strong>Giảm giá:</strong>
                <span>-{discountAmount.toLocaleString()} đ</span>
              </p>
            )}
            <p className="checkout-grand-total">
              Tổng cộng: {total.toLocaleString()} đ
            </p>
          </div>

          <div className="secure-payment">
            🔒 Thanh toán an toàn - Đảm bảo bảo mật thông tin
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
