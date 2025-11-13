import React from "react";
import { useLocation, useParams, Link } from "react-router-dom";
import "./OrderSuccess.css";

function OrderSuccess() {
  const { state } = useLocation();
  const { orderId } = useParams();

  if (!state) {
    return (
      <div className="order-success">
        <h2>Không tìm thấy đơn hàng!</h2>
        <Link to="/">Quay về trang chủ</Link>
      </div>
    );
  }

  const { formData, cart, total } = state;

  return (
    <div className="order-success">
      <h2>🎉 Đặt hàng thành công!</h2>
      <p>Mã đơn hàng của bạn: <strong>{orderId}</strong></p>

      <div className="order-info">
        <h3>Thông tin khách hàng</h3>
        <p><strong>Họ tên:</strong> {formData.name}</p>
        <p><strong>Email:</strong> {formData.email}</p>
        <p><strong>Số điện thoại:</strong> {formData.phone}</p>
        <p><strong>Địa chỉ:</strong> {formData.address}</p>
        <p><strong>Phương thức thanh toán:</strong> {formData.payment.toUpperCase()}</p>
      </div>

      <div className="order-summary">
        <h3>Đơn hàng của bạn</h3>
        <ul>
          {cart.map((item) => (
            <li key={item.id}>
              {item.title} x {item.qty} — {(item.price * item.qty).toLocaleString()} đ
            </li>
          ))}
        </ul>
        <h3 className="order-total">Tổng cộng: {total.toLocaleString()} đ</h3>
      </div>

      <div className="order-actions">
        <Link to="/" className="btn-home">🏠 Về trang chủ</Link>
        <Link to="/shop" className="btn-shop">🛍️ Tiếp tục mua sắm</Link>
      </div>
    </div>
  );
}

export default OrderSuccess;
