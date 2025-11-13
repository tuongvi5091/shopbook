// src/pages/OrderDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const formatPrice = (p) => Number(p).toLocaleString("vi-VN") + " VNĐ";

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/orders/${id}`);
        const data = await res.json();
        setOrder(data);
      } catch (e) {
        console.error("Lỗi load order detail", e);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) return <p>Đang tải chi tiết đơn hàng...</p>;
  if (!order) return <p>Không tìm thấy đơn hàng.</p>;

  return (
    <div>
      <h1>Chi tiết đơn hàng #{order.id}</h1>
      <p><b>Ngày đặt:</b> {new Date(order.order_date).toLocaleString()}</p>
      <p><b>Địa chỉ:</b> {order.shipping_address}</p>
      <p><b>Trạng thái:</b> {order.status}</p>
      <p><b>Tổng tiền:</b> {formatPrice(order.total_amount)}</p>

      <h2>Sản phẩm trong đơn</h2>
      {order.OrderItems?.map(item => (
        <div key={item.id} style={{ borderBottom: "1px solid #ddd", margin: "10px 0" }}>
          <img src={item.Book?.image_url} alt={item.Book?.title} width="60" />
          <p><b>{item.Book?.title}</b></p>
          <p>Số lượng: {item.quantity}</p>
          <p>Giá mua: {formatPrice(item.price_at_purchase)}</p>
        </div>
      ))}

      <button onClick={() => navigate("/orders")}>⬅ Quay lại lịch sử</button>
    </div>
  );
};

export default OrderDetail;
