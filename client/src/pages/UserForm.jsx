import React, { useState } from 'react';
import './UserForm.css';
import { useNavigate } from 'react-router-dom';
import Chatbox from '../components/Chatbox';

const UserForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(true);
  const navigate = useNavigate();

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Vui lòng điền đầy đủ thông tin!');
      setLoading(false);
      return;
    }
    if (!isValidEmail(email)) {
      setError('Email không hợp lệ!');
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự!');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });
      const data = await response.json();

      if (response.ok) {
        setError('');
        alert('Thêm người dùng thành công!');
        navigate('/admin/users');
      } else {
        setError(data.message || 'Thêm người dùng thất bại!');
      }
    } catch (err) {
      setError('Lỗi kết nối server!');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseForm = () => setShowForm(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-ff6b6b to-gray-200 flex flex-col">
      <header className="wider-header">
        <div className="header-top bg-ff6b6b text-white">
          <span className="header-top-text">Quản lý người dùng - Thêm mới ưu đãi</span>
          <button className="login-register-btn" onClick={() => navigate('/login')}>Đăng nhập</button>
        </div>
        <div className="header-main bg-white shadow-md">
          <h1 className="logo text-4xl font-extrabold text-ff6b6b">HUNIVA ADMIN</h1>
          <div className="header-buttons">
            <button className="nav-btn" onClick={() => navigate('/admin')}>Trang chủ</button>
            <button className="nav-btn" onClick={() => navigate('/admin/users')}>Người dùng</button>
            <button className="nav-btn" onClick={() => navigate('/admin/products')}>Sản phẩm</button>
          </div>
          <div className="header-icons">
            <span className="cursor-pointer hover:text-ff6b6b transition">👤</span>
          </div>
        </div>
      </header>
      <div className="flex-1 flex items-center justify-center p-6">
        {showForm && (
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md border-4 border-double border-ff6b6b">
            <button
              className="absolute top-4 right-4 text-3xl text-gray-600 hover:text-ff6b6b transition"
              onClick={handleCloseForm}
              style={{ border: 'none' }}
            >
              ×
            </button>
            <h2 className="text-ff6b6b text-center mb-8">Thêm Người Dùng</h2>
            <div className="space-y-8">
              <div>
                <label htmlFor="email" className="label-align text-sm font-medium text-gray-700 text-left mb-2" style={{ paddingRight: '23.5rem' }}>Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Email *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-ff6b6b focus:border-transparent transition"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label htmlFor="password" className="label-align text-sm font-medium text-gray-700 text-left mb-2" style={{ paddingRight: '20rem' }}>Mật khẩu</label>
                <input
                  id="password"
                  type="password"
                  placeholder="Mật khẩu *"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-ff6b6b focus:border-transparent transition"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label htmlFor="role" className="label-align text-sm font-medium text-gray-700 text-left mb-2" style={{ paddingRight: '23.5rem' }}>Quyền</label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-ff6b6b focus:border-transparent transition"
                  disabled={loading}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <button
                onClick={handleSubmit}
                className={`w-full bg-ff6b6b text-white py-3 rounded-xl hover:bg-ff4d4d transition duration-300 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={loading}
              >
                {loading ? 'Đang xử lý...' : 'Thêm người dùng'}
              </button>
              {error && <p className="text-center text-ff6b6b text-sm font-medium">{error}</p>}
            </div>
          </div>
        )}
      </div>
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-logo">
            <h1 className="logo text-2xl font-extrabold text-ff6b6b">HUNIVA ADMIN</h1>
          </div>
          <div className="footer-info">
            <p className="text-gray-600">Địa chỉ: 107/23 Cạch Mạng Thăng 8, TP.HCM</p>
            <p className="text-gray-600">Số điện thoại: (84) 913-728-397</p>
            <p className="text-gray-600">Email: admin@huniva.com</p>
          </div>
        </div>
      </footer>
      <Chatbox onClose={() => {}} />
    </div>
  );
};

export default UserForm;