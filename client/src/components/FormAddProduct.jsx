import React, { useState } from 'react';
import './FormAddProduct.css';
import { useNavigate } from 'react-router-dom';

const FormAddProduct = () => {
  const [formData, setFormData] = useState({
    tenSanPham: '',
    gia: '',
    danhMuc: '',
    soLuongTon: '',
    hinhAnh: '',
    moTa: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, hinhAnh: file.name });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.tenSanPham || !formData.gia || !formData.danhMuc || !formData.soLuongTon || !formData.hinhAnh || !formData.moTa) {
      setError('Vui lòng điền đầy đủ thông tin!');
      setLoading(false);
      return;
    }
    if (isNaN(formData.gia) || formData.gia <= 0) {
      setError('Giá phải là số dương!');
      setLoading(false);
      return;
    }
    if (isNaN(formData.soLuongTon) || formData.soLuongTon < 0) {
      setError('Số lượng tồn kho phải là số không âm!');
      setLoading(false);
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('tenSanPham', formData.tenSanPham);
      formDataToSend.append('gia', formData.gia);
      formDataToSend.append('danhMuc', formData.danhMuc);
      formDataToSend.append('soLuongTon', formData.soLuongTon);
      formDataToSend.append('hinhAnh', formData.hinhAnh);
      formDataToSend.append('moTa', formData.moTa);

      const response = await fetch('/api/products', {
        method: 'POST',
        body: formDataToSend,
      });
      const data = await response.json();

      if (response.ok) {
        setError('');
        alert('Thêm sản phẩm thành công!');
        setFormData({ tenSanPham: '', gia: '', danhMuc: '', soLuongTon: '', hinhAnh: '', moTa: '' });
        navigate('/danh-sach-san-pham');
      } else {
        setError(data.message || 'Thao tác thất bại!');
      }
    } catch (err) {
      setError('Lỗi kết nối server!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ff6b6b to-gray-200 flex flex-col">
      <header className="wider-header">
        <div className="header-top bg-ff6b6b text-white">
          <span className="header-top-text">Đăng ký tài khoản nhận ngay ưu đãi 20% đơn hàng đầu tiên</span>
          <button className="login-register-btn" onClick={() => navigate('/login')}>Đăng nhập / Đăng ký</button>
        </div>
        <div className="header-main bg-white shadow-md">
          <h1 className="logo text-4xl font-extrabold text-ff6b6b">HUNIVA FASHION.</h1>
          <div className="header-buttons">
            <button className="nav-btn" onClick={() => navigate('/Home')}>Trang chủ</button>
            <button className="nav-btn" onClick={() => navigate('/gioithieu')}>Giới thiệu</button>
            <button className="nav-btn" onClick={() => navigate('/sanpham')}>Sản phẩm</button>
            <button className="nav-btn" onClick={() => navigate('/tintuc')}>Tin tức</button>
            <button className="nav-btn" onClick={() => navigate('/contact')}>Liên hệ</button>
          </div>
          <div className="header-icons">
            <span className="cursor-pointer hover:text-ff6b6b transition" aria-label="Tài khoản">👤</span>
            <span className="cursor-pointer hover:text-ff6b6b transition" aria-label="Giỏ hàng" onClick={() => navigate('/cart')}>🛒</span>
            <span className="cursor-pointer hover:text-ff6b6b transition" aria-label="Yêu thích">❤️</span>
            <span className="cursor-pointer hover:text-ff6b6b transition" aria-label="So sánh">🔄</span>
            <span className="cursor-pointer hover:text-ff6b6b transition" aria-label="Tìm kiếm">🔍</span>
          </div>
        </div>
      </header>
      <div className="flex-grow flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-xl border-4 border-double border-ff6b6b">
          <h2 className="text-2xl font-bold text-center mb-6">Thêm Sản Phẩm Thời Trang Nữ</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <table className="w-full">
              <tbody>
                <tr>
                  <td className="pr-4">
                    <label className="block text-sm font-medium text-gray-700">Tên Sản Phẩm</label>
                    <input
                      type="text"
                      name="tenSanPham"
                      value={formData.tenSanPham}
                      onChange={handleChange}
                      className="mt-1 p-2 w-full border rounded"
                      placeholder="VD: Áo sơ mi nữ"
                      required
                      disabled={loading}
                    />
                  </td>
                  <td>
                    <label className="block text-sm font-medium text-gray-700">Giá</label>
                    <input
                      type="number"
                      name="gia"
                      value={formData.gia}
                      onChange={handleChange}
                      className="mt-1 p-2 w-full border rounded"
                      placeholder="VD: 120000"
                      required
                      disabled={loading}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="pr-4">
                    <label className="block text-sm font-medium text-gray-700">Danh Mục</label>
                    <select
                      name="danhMuc"
                      value={formData.danhMuc}
                      onChange={handleChange}
                      className="mt-1 p-2 w-full border rounded"
                      required
                      disabled={loading}
                    >
                      <option value="">--Chọn danh mục--</option>
                      <option value="Áo">Áo</option>
                      <option value="Quần">Quần</option>
                      <option value="Váy">Váy</option>
                      <option value="Phụ kiện">Phụ kiện</option>
                    </select>
                  </td>
                  <td>
                    <label className="block text-sm font-medium text-gray-700">Số Lượng Tồn Kho</label>
                    <input
                      type="number"
                      name="soLuongTon"
                      value={formData.soLuongTon}
                      onChange={handleChange}
                      className="mt-1 p-2 w-full border rounded"
                      placeholder="VD: 100"
                      required
                      disabled={loading}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="pr-4" colSpan="2">
                    <label className="block text-sm font-medium text-gray-700">Mô tả Sản Phẩm</label>
                    <textarea
                      name="moTa"
                      value={formData.moTa}
                      onChange={handleChange}
                      className="mt-1 p-2 w-full border rounded h-16"
                      placeholder="VD: Áo sơ mi nữ cao cấp, chất liệu cotton mềm mại..."
                      required
                      disabled={loading}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="pr-4" colSpan="2">
                    <label className="block text-sm font-medium text-gray-700">Ảnh Sản Phẩm</label>
                    <div className="mt-1 p-2 border-2 border-dashed border-gray-300 rounded text-center">
                      <p>Kéo & thả ảnh tại đây</p>
                      <input
                        type="file"
                        name="hinhAnh"
                        onChange={handleFileChange}
                        className="hidden"
                        id="fileInput"
                        disabled={loading}
                      />
                      <label htmlFor="fileInput" className="cursor-pointer text-ff6b6b underline">
                        Duyệt file
                      </label>
                    </div>
                    <input
                      type="text"
                      name="hinhAnh"
                      value={formData.hinhAnh}
                      onChange={handleChange}
                      className="mt-2 p-2 w-full border rounded"
                      placeholder="Upload"
                      readOnly
                      disabled={loading}
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="2" className="text-center">
                    <div className="flex justify-center gap-4">
                      <button
                        type="submit"
                        className={`bg-ff6b6b text-white py-2 px-4 rounded-lg hover:bg-ff4d4d transition ${loading ? 'opacity-50' : ''}`}
                        disabled={loading}
                      >
                        {loading ? 'Đang xử lý...' : 'Thêm Sản Phẩm'}
                      </button>
                      <button
                        type="button"
                        className="bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition"
                        onClick={() => navigate('/danh-sach-san-pham')}
                      >
                        Hủy
                      </button>
                    </div>
                  </td>
                </tr>
                {error && (
                  <tr>
                    <td colSpan="2" className="text-center">
                      <p className="text-ff6b6b text-sm">{error}</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </form>
        </div>
      </div>
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-logo">
            <h1 className="logo text-2xl font-extrabold text-ff6b6b">HUNIVA FASHION.</h1>
          </div>
          <div className="footer-info">
            <p className="text-gray-600">Địa chỉ: 107/23 Cạch Mạng Thăng 8, P.7, Q.Tân Bình, TP.HCM</p>
            <p className="text-gray-600">Số điện thoại: (84) 913-728-397</p>
            <p className="text-gray-600">Email: info@themonaglobal.com</p>
          </div>
          <div className="footer-hours">
            <p className="text-gray-600">Thứ hai - Thứ sáu: 09:00 - 18:00</p>
            <p className="text-gray-600">Thứ bảy: 09:00 - 15:00</p>
            <p className="text-gray-600">Chủ nhật: 09:00 - 12:00</p>
          </div>
          <div className="footer-payment">
            <img src="/294654_visa_icon.png" alt="Visa" className="payment-icon" />
            <img src="/mastercard.png" alt="Mastercard" className="payment-icon" />
            <img src="/paypal.png" alt="Paypal" className="payment-icon" />
          </div>
        </div>
      </footer>
    </div>
  );
};

export default FormAddProduct;