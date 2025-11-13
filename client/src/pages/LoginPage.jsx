import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../pages/LoginPage.css";
import Chatbox from "../components/Chatbox";

const API_URL = import.meta.env.VITE_API_URL; // ✅ lấy từ .env

// ✅ Validate helper cho form Đăng ký
const validateRegister = (data) => {
  if (!data.username || data.username.length < 3) {
    return "Tên đăng nhập phải có ít nhất 3 ký tự!";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(data.email)) {
    return "Email không hợp lệ!";
  }
  const phoneRegex = /^[0-9]{10,11}$/;
  if (!phoneRegex.test(data.phone)) {
    return "Số điện thoại phải gồm 10-11 số!";
  }
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/;
  if (!passwordRegex.test(data.password)) {
    return "Mật khẩu phải ≥6 ký tự, gồm ít nhất 1 chữ và 1 số!";
  }
  return null; // hợp lệ
};

const LoginPage = () => {
  const [activeTab, setActiveTab] = useState("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const navigate = useNavigate();

  // State login
  const [loginData, setLoginData] = useState({
    usernameOrEmail: "",
    password: "",
  });

  // State register
  const [registerData, setRegisterData] = useState({
    username: "",
    email: "",
    phone: "",
    password: "",
  });

  // Handle change
  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleRegisterChange = (e) => {
    setRegisterData({ ...registerData, [e.target.name]: e.target.value });
  };

  // ✅ Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
    const isEmail = loginData.usernameOrEmail.includes("@");
    const requestBody = { password: loginData.password };
    if (isEmail) requestBody.email = loginData.usernameOrEmail;
    else requestBody.username = loginData.usernameOrEmail;

    const res = await fetch(`${API_URL}/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    const data = await res.json();

    if (res.ok) {
      const userRole = data.user.role; // lấy role từ DB

      // Lưu vào localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", userRole);
      localStorage.setItem("user", JSON.stringify(data.user));

      setSuccess("Đăng nhập thành công! Chuyển hướng...");

      // Điều hướng dựa vào role
      setTimeout(() => {
        if (userRole === "admin") {
          window.location.href = "http://localhost:5173/admin";
        } else if (userRole === "customer") {
          window.location.href = "http://localhost:5173/";
        } else {
          setError("Role không xác định!");
        }
      }, 800);
    } else {
      setError(data.error || "Sai tài khoản hoặc mật khẩu!");
    }
  } catch (err) {
    console.error("Login error:", err);
    setError("Không kết nối được server!");
  }

  setLoading(false);
};

  // ✅ Register
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const validationError = validateRegister(registerData);
    if (validationError) {
      setError(validationError);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registerData),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("Đăng ký thành công! Vui lòng đăng nhập.");
        setActiveTab("login");
        setRegisterData({ username: "", email: "", phone: "", password: "" });
      } else {
        setError(data.error || "Đăng ký thất bại!");
      }
    } catch (err) {
      setError("Không kết nối được server!");
    }
    setLoading(false);
  };

  // Reset khi đổi tab
  const switchTab = (tab) => {
    setActiveTab(tab);
    setError("");
    setSuccess("");
  };

  return (
    <div className="page-container">
      <div className="content-container">
        <div className="auth-form">
          <div className="tab-container">
            <button
              className={`tab ${activeTab === "login" ? "active" : ""}`}
              onClick={() => switchTab("login")}
              type="button"a
            >
              Đăng nhập
            </button>
            <button
              className={`tab ${activeTab === "register" ? "active" : ""}`}
              onClick={() => switchTab("register")}
              type="button"
            >
              Đăng ký
            </button>
          </div>

          {/* LOGIN */}
          {activeTab === "login" && (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="usernameOrEmail">Tên đăng nhập / Email</label>
                <input
                  id="usernameOrEmail"
                  type="text"
                  name="usernameOrEmail"
                  placeholder="Nhập tài khoản hoặc email"
                  value={loginData.usernameOrEmail}
                  onChange={handleLoginChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Mật khẩu</label>
                <div className="input-wrapper">
                  <input
                    id="password"
                    type={showLoginPassword ? "text" : "password"}
                    name="password"
                    placeholder="Nhập mật khẩu"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    required
                  />
                  <button
                    type="button"
                    className="toggle-visibility"
                    onClick={() => setShowLoginPassword((v) => !v)}
                  >
                    {showLoginPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-submit">
                {loading ? "Đang xử lý..." : "Đăng nhập"}
              </button>
              {error && <p className="error-message">{error}</p>}
              {success && <p className="success-message">{success}</p>}
            </form>
          )}

          {/* REGISTER */}
          {activeTab === "register" && (
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label htmlFor="usernameReg">Tên đăng nhập</label>
                <input
                  id="usernameReg"
                  type="text"
                  name="username"
                  placeholder="Nhập tên đăng nhập"
                  value={registerData.username}
                  onChange={handleRegisterChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Nhập email"
                  value={registerData.email}
                  onChange={handleRegisterChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Số điện thoại</label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  placeholder="Nhập số điện thoại"
                  value={registerData.phone}
                  onChange={handleRegisterChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="passwordReg">Mật khẩu</label>
                <div className="input-wrapper">
                  <input
                    id="passwordReg"
                    type={showRegisterPassword ? "text" : "password"}
                    name="password"
                    placeholder="Nhập mật khẩu"
                    value={registerData.password}
                    onChange={handleRegisterChange}
                    required
                  />
                  <button
                    type="button"
                    className="toggle-visibility"
                    onClick={() => setShowRegisterPassword((v) => !v)}
                  >
                    {showRegisterPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-submit">
                {loading ? "Đang xử lý..." : "Đăng ký"}
              </button>
              {error && <p className="error-message">{error}</p>}
              {success && <p className="success-message">{success}</p>}
            </form>
          )}
        </div>
      </div>
      <Chatbox onClose={() => {}} />
    </div>
  );
};

export default LoginPage;
