import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const PrivateRoute = ({ children, requiredRole = null }) => {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");
  
  // Kiểm tra token
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Kiểm tra user data
  if (!userStr) {
    localStorage.removeItem("token");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  try {
    const user = JSON.parse(userStr);
    
    // Kiểm tra role nếu có yêu cầu
    if (requiredRole && user.role !== requiredRole) {
      // Nếu không có quyền, redirect về trang chủ
      return <Navigate to="/" replace />;
    }
    
    return children;
  } catch (error) {
    // Nếu parse JSON lỗi, xóa data và redirect về login
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
};

export default PrivateRoute;
