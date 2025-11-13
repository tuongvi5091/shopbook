// src/pages/OrderHistory.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const formatPrice = (p) => Number(p).toLocaleString("vi-VN") + " ₫";

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const userId = localStorage.getItem("userId");
        const res = await fetch(`http://localhost:5000/api/orders/user/${userId}`);
        const data = await res.json();
        setOrders(data);
      } catch (err) {
        console.error("Lỗi tải orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) return <p>Đang tải đơn hàng...</p>;

  return (
    <div className="order-history container">
      <h1>Lịch sử đơn hàng</h1>
      {orders.length === 0 ? (
        <p>Bạn chưa có đơn hàng nào.</p>
      ) : (
        orders.map(order => (
          <div key={order.id} className="order-card">
            <p><b>Mã đơn:</b> #{order.id}</p>
            <p><b>Ngày đặt:</b> {new Date(order.order_date).toLocaleString()}</p>
            <p><b>Tổng tiền:</b> {formatPrice(order.total_amount)}</p>
            <p><b>Trạng thái:</b> {order.status}</p>
            <button onClick={() => navigate(`/orders/${order.id}`)}>Xem chi tiết</button>
          </div>
        ))
      )}
    </div>
  );
};

export default OrderHistory;
