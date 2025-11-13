import React, { useState } from 'react';
import './AddBookAdmin.css';

const AddBookAdmin = () => {
  const [bookData, setBookData] = useState({
    name: '',
    author: '',
    price: '',
    description: '',
    image: '',
    category: '',
    stock: ''
  });

  const handleChange = (e) => {
    setBookData({ ...bookData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Logic để thêm sách (có thể kết nối API backend)
    console.log('Sách mới:', bookData);
    alert('Sách đã được thêm thành công!');
    // Reset form sau khi submit
    setBookData({
      name: '',
      author: '',
      price: '',
      description: '',
      image: '',
      category: '',
      stock: ''
    });
  };

  return (
    <div className="admin-add-book-page">
      <header className="admin-header">
        <h1>Quản Trị Viên - Thêm Sách Mới</h1>
        <img src="https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8" alt="Admin Dashboard Banner" className="header-banner" />
      </header>

      <section className="add-book-form-section">
        <form onSubmit={handleSubmit} className="add-book-form">
          <div className="form-group">
            <label>Tên Sách</label>
            <input
              type="text"
              name="name"
              value={bookData.name}
              onChange={handleChange}
              placeholder="Nhập tên sách"
              required
            />
          </div>
          <div className="form-group">
            <label>Tác Giả</label>
            <input
              type="text"
              name="author"
              value={bookData.author}
              onChange={handleChange}
              placeholder="Nhập tên tác giả"
              required
            />
          </div>
          <div className="form-group">
            <label>Giá Bán (VNĐ)</label>
            <input
              type="number"
              name="price"
              value={bookData.price}
              onChange={handleChange}
              placeholder="Nhập giá bán"
              required
              min="0"
            />
          </div>
          <div className="form-group">
            <label>Mô Tả</label>
            <textarea
              name="description"
              value={bookData.description}
              onChange={handleChange}
              placeholder="Nhập mô tả sách"
              required
            ></textarea>
          </div>
          <div className="form-group">
            <label>URL Hình Ảnh</label>
            <input
              type="url"
              name="image"
              value={bookData.image}
              onChange={handleChange}
              placeholder="Nhập URL hình ảnh sách"
              required
            />
          </div>
          <div className="form-group">
            <label>Thể Loại</label>
            <select
              name="category"
              value={bookData.category}
              onChange={handleChange}
              required
            >
              <option value="">Chọn thể loại</option>
              <option value="Fantasy">Fantasy</option>
              <option value="Classic">Classic</option>
              <option value="Adventure">Adventure</option>
              <option value="Romance">Romance</option>
              <option value="Mystery">Mystery</option>
              <option value="Science Fiction">Science Fiction</option>
              <option value="Dystopian">Dystopian</option>
              <option value="Education">Education</option>
              <option value="Self Help">Self Help</option>
              <option value="Business">Business</option>
            </select>
          </div>
          <div className="form-group">
            <label>Số Lượng Tồn Kho</label>
            <input
              type="number"
              name="stock"
              value={bookData.stock}
              onChange={handleChange}
              placeholder="Nhập số lượng tồn kho"
              required
              min="0"
            />
          </div>
          <button type="submit" className="submit-btn">Thêm Sách</button>
        </form>
        <img src="https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8" alt="Book Illustration" className="decorative-image" />
      </section>

      <footer className="admin-footer">
        <p>&copy; 2025 Bookie Admin. Tất cả quyền được bảo lưu.</p>
      </footer>
    </div>
  );
};

export default AddBookAdmin;