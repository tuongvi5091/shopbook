import React, { useState } from 'react';
import './RegisterPage.css';
import { useNavigate } from 'react-router-dom';
import Chatbox from '../components/Chatbox';

const RegisterPage = () => {
  const [activeTab, setActiveTab] = useState('login'); // Mặc định là đăng nhập
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(true);

  // Cho đăng ký: Sử dụng số điện thoại, OTP
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [otpMethod, setOtpMethod] = useState('sms'); // sms hoặc zalo
  const [showOtpInput, setShowOtpInput] = useState(false); // Hiển thị input OTP sau khi gửi
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  const navigate = useNavigate();

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isValidPhone = (phone) => {
    const phoneRegex = /^(0[1-9][0-9]{8,9})$/;
    return phoneRegex.test(phone);
  };

  const handleLogin = async (e) => {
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
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (response.ok) {
        setError('');
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('user', data.user || email);
        localStorage.setItem('token', data.token || '');
        localStorage.setItem('role', data.role || 'user');
        if (data.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/Home');
        }
      } else {
        setError(data.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin!');
      }
    } catch (err) {
      setError('Lỗi kết nối server. Vui lòng thử lại sau!');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setError('');
    if (!isValidPhone(phone)) {
      setError('Số điện thoại không hợp lệ!');
      return;
    }
    // Giả lập gửi OTP
    setLoading(true);
    try {
      // API call to send OTP
      // await fetch('/api/send-otp', { method: 'POST', body: JSON.stringify({ phone, method: otpMethod }) });
      setShowOtpInput(true);
    } catch (err) {
      setError('Gửi OTP thất bại!');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!phone || !otp || !newPassword || !confirmNewPassword) {
      setError('Vui lòng điền đầy đủ thông tin!');
      setLoading(false);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Mật khẩu không khớp!');
      setLoading(false);
      return;
    }
    if (newPassword.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự!');
      setLoading(false);
      return;
    }

    try {
      // API call to verify OTP and register
      // const response = await fetch('/api/register-otp', { method: 'POST', body: JSON.stringify({ phone, otp, password: newPassword }) });
      // if (response.ok) {
      setError('');
      alert('Đăng ký thành công! Vui lòng đăng nhập.');
      setActiveTab('login');
      // } else {
      //   setError('Đăng ký thất bại!');
      // }
    } catch (err) {
      setError('Đăng ký thất bại!');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    if (!email) {
      setError('Vui lòng nhập email để khôi phục mật khẩu!');
      return;
    }
    alert(`Yêu cầu khôi phục mật khẩu đã được gửi đến ${email}. Vui lòng kiểm tra email!`);
  };

  const handleCloseForm = () => {
    setShowForm(false);
  };

  return (
    <div className="page-container">
      <div className="content-container">
        {showForm && (
          <div className="auth-form">
            <button
              className="close-btn"
              onClick={handleCloseForm}
              aria-label="Close form"
              style={{ border: 'none' }}
            >
              ×
            </button>
            <div className="tab-container">
              <button
                className={`tab ${activeTab === 'login' ? 'active' : ''}`}
                onClick={() => setActiveTab('login')}
              >
                Đăng nhập
              </button>
              <button
                className={`tab ${activeTab === 'register' ? 'active' : ''}`}
                onClick={() => setActiveTab('register')}
              >
                Đăng ký
              </button>
            </div>
            <div className="form-content">
              {activeTab === 'login' ? (
                <>
                  <div className="input-group">
                    <label htmlFor="email" className="input-label">Email</label>
                    <input
                      id="email"
                      type="email"
                      placeholder="Tên tài khoản hoặc email *"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-field"
                      required
                      disabled={loading}
                    />
                  </div>
                  <div className="input-group relative">
                    <div className="password-header">
                      <label htmlFor="password" className="input-label">Mật khẩu</label>
                      <button
                        onClick={handleForgotPassword}
                        className="forgot-password"
                        disabled={loading}
                        style={{ border: 'none', background: 'none' }}
                      >
                        Quên mật khẩu?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Mật khẩu *"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="input-field pr-10"
                        required
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="show-password"
                        style={{ border: 'none', background: 'none', top: '50%', transform: 'translateY(-50%)', verticalAlign: 'middle', lineHeight: '1.5rem', padding: '0' }}
                        disabled={loading}
                      >
                        {showPassword ? "👁️" : "👁️‍🗨️"}
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={handleLogin}
                    className={`login-btn ${loading ? 'loading' : ''}`}
                    disabled={loading}
                  >
                    {loading ? 'Đang xử lý...' : 'Đăng nhập'}
                  </button>
                  {/* <p className="register-text">
                    Không phải là thành viên? <span className="register-link" onClick={() => setActiveTab('register')}>Tạo tài khoản</span>
                  </p> */}
                </>
              ) : (
                <>
                  <div className="input-group">
                    <label htmlFor="phone" className="input-label">Số điện thoại</label>
                    <input
                      id="phone"
                      type="tel"
                      placeholder="Nhập số điện thoại *"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="input-field"
                      required
                      disabled={loading}
                    />
                  </div>
                  <div className="otp-method">
                    <button className={`method-btn ${otpMethod === 'sms' ? 'active' : ''}`} onClick={() => setOtpMethod('sms')}>Tin nhắn SMS</button>
                    <button className={`method-btn ${otpMethod === 'zalo' ? 'active' : ''}`} onClick={() => setOtpMethod('zalo')}>Zalo ZNS</button>
                  </div>
                  <button onClick={handleSendOtp} className="send-otp-btn" disabled={loading || showOtpInput}>
                    Gửi mã xác nhận OTP
                  </button>
                  {showOtpInput && (
                    <>
                      <div className="input-group">
                        <label htmlFor="otp" className="input-label">Mã xác nhận OTP</label>
                        <input
                          id="otp"
                          type="text"
                          placeholder="6 ký tự"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          className="input-field"
                          required
                          disabled={loading}
                        />
                      </div>
                      <div className="input-group relative">
                        <label htmlFor="newPassword" className="input-label">Mật khẩu</label>
                        <div className="relative">
                          <input
                            id="newPassword"
                            type={showNewPassword ? "text" : "password"}
                            placeholder="Nhập mật khẩu *"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="input-field pr-10"
                            required
                            disabled={loading}
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="show-password"
                            style={{ border: 'none', background: 'none', top: '50%', transform: 'translateY(-50%)', verticalAlign: 'middle', lineHeight: '1.5rem', padding: '0' }}
                            disabled={loading}
                          >
                            {showNewPassword ? "👁️" : "👁️‍🗨️"}
                          </button>
                        </div>
                        <p className="input-note">Hiển</p>
                      </div>
                      <button
                        onClick={handleRegister}
                        className={`login-btn ${loading ? 'loading' : ''}`}
                        disabled={loading}
                      >
                        {loading ? 'Đang xử lý...' : 'Đăng ký'}
                      </button>
                      <button onClick={() => setShowOtpInput(false)} className="cancel-btn">Hủy</button>
                      <p className="terms-text">
                        Bằng việc đăng ký, bạn đã đồng ý với Fahasa.com về <a href="/terms" className="terms-link">Điều khoản dịch vụ & Chính sách bảo mật</a>
                      </p>
                    </>
                  )}
                  <p className="register-text">
                    Đã có tài khoản? <span className="register-link" onClick={() => setActiveTab('login')}>Đăng nhập</span>
                  </p>
                  {error && (
                    <p className="error-message">{error}</p>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <Chatbox onClose={() => {}} />
    </div>
  );
};

export default RegisterPage;