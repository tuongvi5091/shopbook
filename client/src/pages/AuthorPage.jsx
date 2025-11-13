// src/pages/AuthorPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const formatPrice = (p) => (p ? Number(p).toLocaleString("vi-VN") + " VNĐ" : "");

const AuthorPage = () => {
  const { id } = useParams(); // author_id
  const [author, setAuthor] = useState(null);
  const [books, setBooks] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      fetch(`/api/authors/${id}`).then(r => r.json()),
      fetch(`/api/books?author_id=${id}`).then(r => r.json())
    ])
      .then(([a, b]) => {
        setAuthor(a.data);
        setBooks(b.data || []);
      });
  }, [id]);

  return (
    <div>
      <h1>Tác giả: {author?.name}</h1>
      <p>{author?.bio}</p>
      <h2>Sách của tác giả</h2>
      <div className="author-books">
        {books.map(b => (
          <div key={b.book_id} onClick={()=>navigate(`/product/${b.book_id}`)}>
            <img src={b.image_url} alt={b.title}/>
            <p>{b.title}</p>
            <span>{formatPrice(b.price)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AuthorPage;
