import React from 'react';
import './Blog.css';

const Blog = () => {
  return (
    <div>
      {/* Header */}
      <header>
        <h1>Bookie</h1>
        <nav>
          <a href="#home">Trang Chủ</a>
          <a href="#reviews">Đánh Giá</a>
          <a href="#lists">Danh Sách Sách</a>
          <a href="#about">Về Chúng Tôi</a>
          <a href="#contact">Liên Hệ</a>
        </nav>
      </header>

      {/* Intro Section */}
      <section className="intro">
        <h2>Chào Mừng Đến Với Bookie</h2>
        <p>Một góc nhỏ ấm cúng dành cho những người yêu sách, nơi chúng tôi khám phá văn học, chia sẻ đánh giá, và tôn vinh những câu chuyện truyền cảm hứng. Hãy tham gia cùng chúng tôi trong hành trình qua các trang sách sáng tạo và đọc sách có ý thức.</p>
      </section>

      {/* Featured Posts Section */}
      <section className="featured">
        <h2>Bài Viết Nổi Bật</h2>
        <div className="posts-grid">
          <div className="post-card">
            <img src="https://images.penguinrandomhouse.com/cover/9780525559474" alt="The Midnight Library Cover" />
            <div className="post-content">
              <h3>Đánh Giá: Thư Viện Nửa Đêm</h3>
              <p>Một câu chuyện suy ngẫm về lựa chọn cuộc sống và hối tiếc. Hoàn hảo cho người đọc suy tư.</p>
              <a href="#">Đọc Thêm</a>
            </div>
          </div>
          <div className="post-card">
            <img src="https://images.penguinrandomhouse.com/cover/9780593658437" alt="Fantasy Books Cover" />
            <div className="post-content">
              <h3>Top 10 Sách Fantasy Năm 2024</h3>
              <p>Khám phá thế giới phép thuật và cuộc phiêu lưu sử thi trong danh sách chọn lọc của chúng tôi.</p>
              <a href="#">Đọc Thêm</a>
            </div>
          </div>
          <div className="post-card">
            <img src="https://images.penguinrandomhouse.com/cover/9780374602604" alt="Sally Rooney Cover" />
            <div className="post-content">
              <h3>Tiêu Điểm Tác Giả: Sally Rooney</h3>
              <p>Khám phá những sắc thái của mối quan hệ trong tiểu thuyết đương đại.</p>
              <a href="#">Đọc Thêm</a>
            </div>
          </div>
        </div>
      </section>

      {/* Subscription Section */}
      <section className="subscription">
        <h2>Đăng Ký Nhận Cập Nhật Về Sách</h2>
        <form>
          <input type="email" placeholder="Nhập email của bạn" />
          <button type="submit">Đăng Ký</button>
        </form>
      </section>

      {/* Footer */}
      <footer>
        <p>&copy; 2025 Bookie. Bản quyền thuộc về. | <a href="#">Chính Sách Bảo Mật</a> | <a href="#">Điều Khoản Dịch Vụ</a></p>
      </footer>
    </div>
  );
};

export default Blog;