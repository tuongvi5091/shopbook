import React, { useContext, useState } from 'react';
import { CartContext } from './CartContext';
import './Cart.css';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, calculateTotal } = useContext(CartContext);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const shipFee = calculateTotal() > 200000 ? 0 : 30000; // Miễn phí ship nếu > 200k như Tiki

  const handleApplyCoupon = () => {
    if (coupon === 'GROK10') {
      setDiscount(0.1); // Giảm 10%
      alert('Áp mã thành công!');
    } else {
      alert('Mã không hợp lệ!');
    }
  };

  const totalAfterDiscount = calculateTotal() * (1 - discount) + shipFee;

  const handleCheckout = () => {
    if (!address) return alert('Vui lòng nhập địa chỉ!');
    alert(`Đơn hàng thành công! Tổng tiền: ${totalAfterDiscount.toLocaleString()} VNĐ. Phương thức: ${paymentMethod.toUpperCase()}.`);
    // Redirect VNPay/MoMo nếu chọn (giả lập, tham khảo Fahasa/Vinabook)
    if (paymentMethod === 'vnpay') {
      window.location.href = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html'; // Link sandbox VNPay
    } else if (paymentMethod === 'momo') {
      window.location.href = 'https://test.momo.vn/gw_payment/transactionProcessor'; // Link sandbox MoMo
    }
  };

  return (
    <div className="cart-page">
      <h1>Giỏ hàng</h1>
      {cart.length === 0 ? (
        <p>Giỏ hàng trống!</p>
      ) : (
        <div className="cart-items">
          {cart.map((item) => (
            <div key={item.id} className="cart-item">
              <img src={item.image} alt={item.name} className="cart-image" />
              <div className="cart-info">
                <h3>{item.name}</h3>
                <p>Giá: {item.price}</p>
                <div className="quantity">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                </div>
                <p>Tổng: {(parseFloat(item.price.replace(/[^0-9]/g, '')) * item.quantity).toLocaleString()} VNĐ</p>
                <button className="remove-btn" onClick={() => removeFromCart(item.id)}>Xóa</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="cart-summary">
        <h2>Tổng tiền hàng: {calculateTotal().toLocaleString()} VNĐ</h2>
        <div className="coupon-section">
          <input type="text" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Mã giảm giá" />
          <button onClick={handleApplyCoupon}>Áp dụng</button>
        </div>
        <p>Giảm giá: {(discount * 100)}%</p>
        <p>Phí ship: {shipFee === 0 ? 'Miễn phí' : shipFee.toLocaleString() + ' VNĐ'}</p>
        <h3>Tổng thanh toán: {totalAfterDiscount.toLocaleString()} VNĐ</h3>
      </div>

      <div className="checkout-section">
        <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Địa chỉ giao hàng" />
        <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
          <option value="cod">Thanh toán khi nhận hàng</option>
          <option value="vnpay">VNPay</option>
          <option value="momo">MoMo</option>
        </select>
        <button className="checkout-btn" onClick={handleCheckout}>Thanh toán</button>
      </div>
    </div>
  );
};

export default Cart;