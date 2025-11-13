// src/pages/ProfilePage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const ProfilePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    fetch("/api/users/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(res => setUser(res.data));
  }, [navigate]);

  if (!user) return <p>Đang tải...</p>;

  return (
    <div className="profile-container">
      <h1>Tài khoản của tôi</h1>
      <p><b>Username:</b> {user.username}</p>
      <p><b>Email:</b> {user.email}</p>
      <p><b>Vai trò:</b> {user.role}</p>

      <button onClick={() => navigate("/orders")}>
        Xem lịch sử mua hàng
      </button>
    </div>
  );
};

export default ProfilePage;
