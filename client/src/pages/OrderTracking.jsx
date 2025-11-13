import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import "./OrderTracking.css";

function OrderTracking() {
  const { orderId } = useParams();
  const [status, setStatus] = useState("processing"); // processing -> shipping -> completed

  useEffect(() => {
    // Giả lập cập nhật trạng thái đơn hàng sau 5s và 10s
    const timer1 = setTimeout(() => setStatus("shipping"), 5000);
    const timer2 = setTimeout(() => setStatus("completed"), 10000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  const steps = [
    { key: "processing", label: "Đang xử lý" },
    { key: "shipping", label: "Đang vận chuyển" },
    { key: "completed", label: "Hoàn thành" },
  ];

  return (
    <div className="order-tracking">
      <div className="tracking-card">
        <h2>📦 Theo dõi đơn hàng #{orderId}</h2>
        <div className="tracking-steps">
          {steps.map((step, index) => (
            <div
              key={step.key}
              className={`step ${status === step.key ? "active" : ""} ${
                steps.findIndex((s) => s.key === status) > index ? "done" : ""
              }`}
            >
              <div className="circle">{index + 1}</div>
              <p>{step.label}</p>
            </div>
          ))}
        </div>

        <div className="tracking-actions">
          <Link to="/" className="btn-home">⬅ Về trang chủ</Link>
        </div>
      </div>
    </div>
  );
}

export default OrderTracking;
