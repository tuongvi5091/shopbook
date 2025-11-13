import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './UserMenu.css';

const UserMenu = () => {
  const [showMenu, setShowMenu] = useState(false);
  const navigate = useNavigate();
  
  const userStr = localStorage.getItem('user');
  let user = null;

  try {
    user = userStr ? JSON.parse(userStr) : null;
  } catch {
    // fallback nếu user chỉ là string, ví dụ "user1"
    user = userStr;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    navigate('/login');
  };

  const handleProfile = () => {
    navigate('/profile');
    setShowMenu(false);
  };

  const handleAdmin = () => {
    navigate('/admin');
    setShowMenu(false);
  };

  if (!user) {
    return (
      <div className="user-menu">
        <button 
          className="login-btn"
          onClick={() => navigate('/login')}
        >
          Đăng nhập
        </button>
      </div>
    );
  }

  return (
    <div className="user-menu">
      <div 
        className="user-avatar"
        onClick={() => setShowMenu(!showMenu)}
      >
        <span className="avatar-text">
          {typeof user === "object"
            ? (user.full_name ? user.full_name.charAt(0).toUpperCase() : user.username.charAt(0).toUpperCase())
            : user.charAt(0).toUpperCase()}
        </span>
      </div>
      
      {showMenu && typeof user === "object" && (
        <div className="dropdown-menu">
          <div className="user-info">
            <div className="user-name">{user.full_name || user.username}</div>
            <div className="user-email">{user.email}</div>
            <div className="user-role">
              {user.role === 'admin' ? '👑 Quản trị viên' : '👤 Khách hàng'}
            </div>
          </div>
          
          <div className="menu-divider"></div>
          
          <div className="menu-items">
            <button className="menu-item" onClick={handleProfile}>
              👤 Thông tin cá nhân
            </button>
            
            {user.role === 'admin' && (
              <button className="menu-item" onClick={handleAdmin}>
                ⚙️ Quản trị
              </button>
            )}
            
            <button className="menu-item logout" onClick={handleLogout}>
              🚪 Đăng xuất
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;

