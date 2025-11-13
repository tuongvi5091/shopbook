import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./SearchBar.css"; // 👈 style riêng

function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // gọi API search
  const handleSearch = async (value) => {
    setQuery(value);
    if (!value.trim()) {
      setResults([]);
      return;
    }
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/books/search?q=${value}&limit=5`
      );
      setResults(res.data.data || []);
    } catch (err) {
      console.error("❌ Search API error:", err);
    } finally {
      setLoading(false);
    }
  };

  // chọn 1 sách
  const handleSelect = (bookId) => {
    setQuery("");
    setResults([]);
    navigate(`/product/${bookId}`); // 👈 đi tới trang chi tiết
  };

  return (
    <div className="searchbar-container">
      <input
        type="text"
        placeholder="🔎 Tìm sách..."
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        className="search-input"
      />
      {loading && <div className="loading">Đang tìm...</div>}
      {results.length > 0 && (
        <ul className="results-list">
          {results.map((book) => (
            <li
              key={book.book_id}
              className="result-item"
              onClick={() => handleSelect(book.book_id)}
            >
              <img src={book.image_url} alt={book.title} />
              <div>
                <p className="title">{book.title}</p>
                {book.has_discount ? (
                  <p className="price">
                    <span className="discounted">
                      {book.discounted_price.toFixed(2)} ₫
                    </span>
                    <span className="original">
                      {book.original_price.toFixed(2)} ₫
                    </span>
                  </p>
                ) : (
                  <p className="price">{book.price.toFixed(2)} ₫</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default SearchBar;
