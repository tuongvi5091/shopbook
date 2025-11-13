// src/pages/AdminOrders.jsx
import React, { useEffect, useState } from "react";

const formatPrice = (p) => Number(p).toLocaleString("vi-VN") + " ₫";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/orders");
        const data = await res.json();
        console.log(data)
        setOrders(data);
      } catch (err) {
        console.error("Lỗi tải orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await fetch(`http://localhost:5000/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setOrders(prev =>
        prev.map(o => (o.id === orderId ? { ...o, status } : o))
      );
    } catch (err) {
      console.error("Lỗi cập nhật trạng thái:", err);
    }
  };

  if (loading) return <p>Đang tải đơn hàng...</p>;

  return (
    <div className="admin-orders container">
      <h1>Quản lý đơn hàng</h1>
      {orders.map(order => (
        <div key={order.id} className="admin-order-card">
          <p><b>Mã đơn:</b> #{order.id}</p>
          <p><b>Khách hàng:</b> {order.User?.username}</p>
          <p><b>Tổng:</b> {formatPrice(order.total_amount)}</p>
          <p><b>Trạng thái:</b> {order.status}</p>
          <button onClick={() => updateStatus(order.id, "confirmed")}>✅ Xác nhận</button>
          <button onClick={() => updateStatus(order.id, "cancelled")}>❌ Hủy</button>
        </div>
      ))}
    </div>
  );
};

export default AdminOrders;
