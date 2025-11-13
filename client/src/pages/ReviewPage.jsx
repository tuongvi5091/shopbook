// src/pages/ReviewPage.jsx
import React, { useEffect, useState } from "react";

const ReviewPage = ({ bookId }) => {
  const [reviews, setReviews] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    fetch(`/api/reviews?book_id=${bookId}`)
      .then(r => r.json())
      .then(res => setReviews(res.data || []));
  }, [bookId]);

  const handleSubmit = () => {
    fetch(`/api/reviews`, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ book_id: bookId, content: text })
    }).then(() => {
      setText("");
      window.location.reload();
    });
  };

  return (
    <div>
      <h3>Đánh giá sản phẩm</h3>
      {reviews.map((r,i) => (
        <p key={i}>• {r.content}</p>
      ))}
      <textarea value={text} onChange={e=>setText(e.target.value)} />
      <button onClick={handleSubmit}>Gửi đánh giá</button>
    </div>
  );
};

export default ReviewPage;
