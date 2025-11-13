// src/pages/Payment.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Payment = () => {
  const navigate = useNavigate();
  const cart = JSON.parse(localStorage.getItem("checkout_cart") || "[]");
  const address = localStorage.getItem("checkout_address") || "";
  const user = JSON.parse(localStorage.getItem("user"));

  const [method, setMethod] = useState("cod");
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const handlePlaceOrder = async () => {
    const orderData = {
      user_id: user?.id,
      shipping_address: address,
      items: cart.map(i => ({
        book_id: i.book_id,
        quantity: i.qty,
        price: i.price,
      })),
      note: `Thanh toán bằng ${method}`
    };

    try {
      const res = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });
      const data = await res.json();
      if (data.id) {
        alert("Đặt hàng thành công!");
        localStorage.removeItem("cart");
        localStorage.removeItem("checkout_cart");
        localStorage.removeItem("checkout_address");
        navigate("/orders");
      } else {
        alert("Có lỗi khi đặt hàng!");
      }
    } catch (e) {
      console.error(e);
      alert("Không kết nối được server!");
    }
  };

  return (
    <div>
      <h1>Phương thức thanh toán</h1>
      <p>Địa chỉ: {address}</p>
      <p>Tổng tiền: {total.toLocaleString("vi-VN")} VNĐ</p>

      <select value={method} onChange={(e) => setMethod(e.target.value)}>
        <option value="cod">Thanh toán khi nhận hàng (COD)</option>
        <option value="momo">Ví MoMo</option>
        <option value="vnpay">VNPay</option>
      </select>

      <button onClick={handlePlaceOrder}>Xác nhận đặt hàng</button>
    </div>
  );
};

export default Payment;
