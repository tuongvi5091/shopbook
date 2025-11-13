// src/pages/PublisherPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const formatPrice = (p) => (p ? Number(p).toLocaleString("vi-VN") + " VNĐ" : "");

const PublisherPage = () => {
  const { id } = useParams();
  const [publisher, setPublisher] = useState(null);
  const [books, setBooks] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      fetch(`/api/publishers/${id}`).then(r=>r.json()),
      fetch(`/api/books?publisher_id=${id}`).then(r=>r.json())
    ])
      .then(([p, b]) => {
        setPublisher(p.data);
        setBooks(b.data || []);
      });
  }, [id]);

  return (
    <div>
      <h1>Nhà xuất bản: {publisher?.name}</h1>
      <div className="pub-books">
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

export default PublisherPage;
