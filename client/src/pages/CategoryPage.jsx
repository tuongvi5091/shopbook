// src/pages/CategoryPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import "./CategoryPage.css";

const formatPrice = (p) =>
  p ? Number(p).toLocaleString("vi-VN") + " VNĐ" : "";

const CategoryPage = () => {
  const { id } = useParams(); // lấy category_id từ URL
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    // gọi API lấy sách theo category
    Promise.all([
      fetch(`/api/categories/${id}`).then(r => r.json()),
      fetch(`/api/books?category_id=${id}`).then(r => r.json())
    ])
      .then(([cateRes, booksRes]) => {
        setCategory(cateRes.data);
        setBooks(booksRes.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Đang tải...</p>;

  return (
    <div className="category-container">
      <h1>{category?.name || "Danh mục"}</h1>
      {books.length === 0 ? (
        <p>Không có sách nào trong danh mục này.</p>
      ) : (
        <div className="category-grid">
          {books.map((b) => (
            <div key={b.book_id} className="book-card"
                 onClick={() => navigate(`/product/${b.book_id}`)}>
              <img src={b.image_url || "https://placehold.co/200x300"} alt={b.title} />
              <h3>{b.title}</h3>
              <p>{formatPrice(b.price)}</p>
            </div>
          ))}
        </div>
      )}
      <Link to="/">← Quay lại Trang chủ</Link>
    </div>
  );
};

export default CategoryPage;
