import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import UserMenu from "./UserMenu";
import "./Header.css";

const API_URL = import.meta.env.VITE_API_URL || "/api";

const Header = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestedQueries, setSuggestedQueries] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [popularSearches, setPopularSearches] = useState([]);
  const [searchCache, setSearchCache] = useState(new Map());
  const navigate = useNavigate();
  const searchTimeoutRef = useRef(null);
  const dropdownRef = useRef(null);

  // Load search history and popular searches
  useEffect(() => {
    const savedHistory = localStorage.getItem('searchHistory');
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }

    // Load popular searches
    fetch(`${API_URL}/popular-searches`)
      .then(res => res.json())
      .then(data => setPopularSearches(data || []))
      .catch(err => console.error("Error loading popular searches:", err));
  }, []);

  // Save search history to localStorage
  const saveSearchHistory = useCallback((term) => {
    if (!term.trim()) return;
    
    const newHistory = [term, ...searchHistory.filter(item => item !== term)].slice(0, 5);
    setSearchHistory(newHistory);
    localStorage.setItem('searchHistory', JSON.stringify(newHistory));
  }, [searchHistory]);

  // Debounced search function with caching
  const debouncedSearch = useCallback((term) => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(async () => {
      if (!term.trim()) {
        setSuggestedQueries([]);
        setSearchResults([]);
        setIsSearching(false);
        return;
      }

      // Check cache first
      const cacheKey = term.toLowerCase().trim();
      if (searchCache.has(cacheKey)) {
        const cachedData = searchCache.get(cacheKey);
        setSuggestedQueries(cachedData.suggestions);
        setSearchResults(cachedData.products);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      try {
        const url = `${API_URL}/search?q=${encodeURIComponent(term)}&limit=5`;
        console.log('Header search URL:', url);
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Header search response:', data);
        
        const suggestions = Array.isArray(data.suggestions) ? data.suggestions : [];
        const products = Array.isArray(data.products) ? data.products : [];
        
        setSuggestedQueries(suggestions);
        setSearchResults(products);
        
        // Cache the results (limit cache size to 50 entries)
        if (searchCache.size >= 50) {
          const firstKey = searchCache.keys().next().value;
          searchCache.delete(firstKey);
        }
        searchCache.set(cacheKey, { suggestions, products });
        
      } catch (err) {
        console.error("❌ Lỗi Search API:", err);
        setSuggestedQueries([]);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300); // 300ms debounce
  }, [searchCache]);

  // Handle search term change
  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, debouncedSearch]);

  // Handle click outside dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleBuyNow = (id) => {
    navigate(`/product/${id}`);
    setShowDropdown(false);
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchTerm(suggestion);
    saveSearchHistory(suggestion);
    navigate(`/search?q=${encodeURIComponent(suggestion)}`);
    setShowDropdown(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      saveSearchHistory(searchTerm);
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
      setShowDropdown(false);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setShowDropdown(value.trim().length > 0);
  };

  const handleInputFocus = () => {
    if (searchTerm.trim().length > 0 || searchHistory.length > 0 || popularSearches.length > 0) {
      setShowDropdown(true);
    }
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
  };

  const formatPrice = (price) =>
    price ? Number(Math.round(price * 1000)).toLocaleString("vi-VN") + " đ" : "";

  const getImageUrl = (book) => {
    if (!book.image_url) return "https://placehold.co/60x80";
    if (book.image_url.startsWith("http")) return book.image_url;
    return `${API_URL}/images/${book.image_url}`;
  };

  const highlightSearchTerm = (text, searchTerm) => {
    if (!text || !searchTerm) return text;
    
    const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="search-highlight">{part}</mark>
      ) : part
    );
  };

  return (
    <header className="header">
      <div className="logo">BOOKIE.COM</div>

      {/* Search box */}
      <div className="search-container" ref={dropdownRef}>
        <form onSubmit={handleSearchSubmit} className="search-form">
          <input
            type="text"
            placeholder="Tìm sách, tác giả, ISBN..."
            value={searchTerm}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            className="search-input"
          />
          <button type="submit" className="search-button" disabled={isSearching}>
            {isSearching ? (
              <div className="search-spinner"></div>
            ) : (
              "🔍"
            )}
          </button>
        </form>

        {showDropdown && (
          <div className="search-dropdown">
            {/* Search History */}
            {searchHistory.length > 0 && !searchTerm.trim() && (
              <div className="search-history">
                <div className="section-header">
                  <span className="section-title">Lịch sử tìm kiếm</span>
                  <button 
                    className="clear-history-btn"
                    onClick={clearSearchHistory}
                    title="Xóa lịch sử"
                  >
                    ✕
                  </button>
                </div>
                {searchHistory.map((term, index) => (
                  <div
                    key={index}
                    className="history-item"
                    onClick={() => handleSuggestionClick(term)}
                  >
                    <span className="history-icon">🕒</span>
                    {term}
                  </div>
                ))}
              </div>
            )}

            {/* Popular Searches */}
            {searchHistory.length === 0 && popularSearches.length > 0 && !searchTerm.trim() && (
              <div className="popular-searches">
                <div className="section-title">Tìm kiếm phổ biến</div>
                <div className="popular-tags">
                  {popularSearches.slice(0, 8).map((term, index) => (
                    <span
                      key={index}
                      className="popular-tag"
                      onClick={() => handleSuggestionClick(term)}
                    >
                      {term}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {suggestedQueries.length > 0 && searchTerm.trim() && (
              <div className="suggested-queries">
                <div className="section-title">Gợi ý tìm kiếm</div>
                {suggestedQueries.map((suggestion, index) => (
                  <div
                    key={index}
                    className="suggestion-item"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    <span className="suggestion-icon">💡</span>
                    {suggestion}
                  </div>
                ))}
              </div>
            )}

            {/* Products */}
            {searchResults.length > 0 && searchTerm.trim() && (
              <div className="suggested-products">
                <div className="section-title">Sản phẩm tìm thấy</div>
                {searchResults.slice(0, 5).map(book => (
                  <div
                    key={book.book_id}
                    className="search-result-item"
                    onClick={() => handleBuyNow(book.book_id)}
                  >
                    <img src={getImageUrl(book)} alt={book.title} />
                    <div className="result-info">
                      <h4 className="result-title">{highlightSearchTerm(book.title, searchTerm)}</h4>
                      {book.Author && (
                        <p className="result-author">Tác giả: {highlightSearchTerm(book.Author.name, searchTerm)}</p>
                      )}
                      {book.Publisher && (
                        <p className="result-publisher">NXB: {highlightSearchTerm(book.Publisher.name, searchTerm)}</p>
                      )}
                      {book.Category && (
                        <p className="result-category">Thể loại: {highlightSearchTerm(book.Category.name, searchTerm)}</p>
                      )}
                      <div className="price-info">
                        {book.has_discount && book.original_price && (
                          <span className="original-price">{formatPrice(book.original_price)}</span>
                        )}
                        <span className="sale-price">
                          {formatPrice(book.has_discount ? book.discounted_price : book.price)}
                        </span>
                        {book.has_discount && book.discount_percentage > 0 && (
                          <span className="discount-badge">-{book.discount_percentage}%</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {searchResults.length > 5 && (
                  <div 
                    className="view-all-results"
                    onClick={() => {
                      saveSearchHistory(searchTerm);
                      navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
                      setShowDropdown(false);
                    }}
                  >
                    Xem tất cả kết quả ({searchResults.length}+)
                  </div>
                )}
              </div>
            )}

            {/* No Results */}
            {searchTerm.trim() && !isSearching && suggestedQueries.length === 0 && searchResults.length === 0 && (
              <div className="no-results">
                <div className="no-results-icon">🔍</div>
                <p>Không tìm thấy kết quả nào</p>
                <p className="no-results-suggestion">Thử tìm kiếm với từ khóa khác</p>
              </div>
            )}

            {/* Loading */}
            {isSearching && (
              <div className="search-loading">
                <div className="loading-spinner"></div>
                <p>Đang tìm kiếm...</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Icons */}
      <div className="header-icons">
        <a href="/notifications">
          <img
            src="https://cdn-icons-png.flaticon.com/512/3913/3913275.png"
            alt="Notifications"
            className="header-icon"
          />
        </a>
        <a href="/cart">
          <img
            src="https://cdn-icons-png.flaticon.com/512/263/263142.png"
            alt="Cart"
            className="header-icon"
          />
        </a>
        <UserMenu />
      </div>
    </header>
  );
};

export default Header;
