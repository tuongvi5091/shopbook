// src/pages/SearchPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./SearchPage.css";

const API_URL = import.meta.env.VITE_API_URL || "/api";

const formatPrice = (p) => (p ? Number(p).toLocaleString("vi-VN") + " VNĐ" : "");

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const SearchPage = () => {
  const query = useQuery();
  const keyword = query.get("q") || "";
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("relevance");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedAuthor, setSelectedAuthor] = useState("");
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [searchCache, setSearchCache] = useState(new Map());

  const itemsPerPage = 12;

  // Fetch categories and authors
  useEffect(() => {
    // Fetch categories
    fetch(`${API_URL}/categories`)
      .then(res => res.json())
      .then(data => setCategories(data || []))
      .catch(err => console.error("Error fetching categories:", err));

    // Fetch authors
    fetch(`${API_URL}/authors`)
      .then(res => res.json())
      .then(data => setAuthors(data || []))
      .catch(err => console.error("Error fetching authors:", err));
  }, []);

  // Search function with debounce and caching
  const searchBooks = useCallback(async (searchKeyword, page = 1, sort = sortBy, filters = {}) => {
    if (!searchKeyword.trim()) {
      setBooks([]);
      setTotalResults(0);
      return;
    }

    // Create cache key
    const cacheKey = `${searchKeyword.toLowerCase().trim()}_${page}_${sort}_${JSON.stringify(filters)}`;
    
    // Check cache first
    if (searchCache.has(cacheKey)) {
      const cachedData = searchCache.get(cacheKey);
      setBooks(cachedData.products);
      setTotalResults(cachedData.total);
      setCurrentPage(page);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({
        q: searchKeyword,
        page: page.toString(),
        limit: itemsPerPage.toString(),
        sort: sort,
        ...filters
      });

      console.log('Searching with URL:', `${API_URL}/search?${params}`);
      const response = await fetch(`${API_URL}/search?${params}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Search response:', data);
      
      const products = data.products || [];
      const total = data.total || 0;
      
      setBooks(products);
      setTotalResults(total);
      setCurrentPage(page);
      
      // Cache the results (limit cache size to 100 entries)
      if (searchCache.size >= 100) {
        const firstKey = searchCache.keys().next().value;
        searchCache.delete(firstKey);
      }
      searchCache.set(cacheKey, { products, total });
      
    } catch (error) {
      console.error("Search error:", error);
      setBooks([]);
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  }, [sortBy, itemsPerPage, searchCache]);

  // Initial search
  useEffect(() => {
    if (keyword) {
      searchBooks(keyword, 1, sortBy, {
        category: selectedCategory,
        author: selectedAuthor,
        minPrice: priceRange.min,
        maxPrice: priceRange.max
      });
    }
  }, [keyword, searchBooks, sortBy, selectedCategory, selectedAuthor, priceRange]);

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    searchBooks(keyword, 1, newSort, {
      category: selectedCategory,
      author: selectedAuthor,
      minPrice: priceRange.min,
      maxPrice: priceRange.max
    });
  };

  const handleFilterChange = () => {
    searchBooks(keyword, 1, sortBy, {
      category: selectedCategory,
      author: selectedAuthor,
      minPrice: priceRange.min,
      maxPrice: priceRange.max
    });
  };

  const handlePageChange = (page) => {
    searchBooks(keyword, page, sortBy, {
      category: selectedCategory,
      author: selectedAuthor,
      minPrice: priceRange.min,
      maxPrice: priceRange.max
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getImageUrl = (book) => {
    if (!book.image_url) return "https://placehold.co/200x300";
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

  const totalPages = Math.ceil(totalResults / itemsPerPage);

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>Kết quả tìm kiếm cho: "{keyword}"</h1>
        <p className="search-results-count">
          {loading ? "Đang tìm kiếm..." : `${totalResults} kết quả`}
        </p>
      </div>

      <div className="search-content">
        {/* Filters Sidebar */}
        <div className={`filters-sidebar ${showFilters ? 'show' : ''}`}>
          <div className="filters-header">
            <h3>Bộ lọc</h3>
            <button 
              className="close-filters"
              onClick={() => setShowFilters(false)}
            >
              ✕
            </button>
          </div>

          <div className="filter-section">
            <h4>Sắp xếp theo</h4>
            <select 
              value={sortBy} 
              onChange={(e) => handleSortChange(e.target.value)}
              className="filter-select"
            >
              <option value="relevance">Liên quan nhất</option>
              <option value="price_asc">Giá thấp đến cao</option>
              <option value="price_desc">Giá cao đến thấp</option>
              <option value="title_asc">Tên A-Z</option>
              <option value="title_desc">Tên Z-A</option>
              <option value="newest">Mới nhất</option>
            </select>
          </div>

          <div className="filter-section">
            <h4>Danh mục</h4>
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="filter-select"
            >
              <option value="">Tất cả danh mục</option>
              {categories.map(cat => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-section">
            <h4>Tác giả</h4>
            <select 
              value={selectedAuthor} 
              onChange={(e) => setSelectedAuthor(e.target.value)}
              className="filter-select"
            >
              <option value="">Tất cả tác giả</option>
              {authors.map(author => (
                <option key={author.author_id} value={author.author_id}>
                  {author.name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-section">
            <h4>Khoảng giá</h4>
            <div className="price-range">
              <input
                type="number"
                placeholder="Từ"
                value={priceRange.min}
                onChange={(e) => setPriceRange({...priceRange, min: e.target.value})}
                className="price-input"
              />
              <span>-</span>
              <input
                type="number"
                placeholder="Đến"
                value={priceRange.max}
                onChange={(e) => setPriceRange({...priceRange, max: e.target.value})}
                className="price-input"
              />
            </div>
            <button 
              onClick={handleFilterChange}
              className="apply-filters-btn"
            >
              Áp dụng
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="search-main">
          <div className="search-toolbar">
            <button 
              className="toggle-filters"
              onClick={() => setShowFilters(!showFilters)}
            >
              🔍 Bộ lọc
            </button>
          </div>

          {loading ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Đang tìm kiếm...</p>
            </div>
          ) : books.length === 0 ? (
            <div className="no-results">
              <div className="no-results-icon">📚</div>
              <h3>Không tìm thấy sản phẩm nào</h3>
              <p>Hãy thử tìm kiếm với từ khóa khác hoặc điều chỉnh bộ lọc</p>
            </div>
          ) : (
            <>
              <div className="search-grid">
                {books.map((book) => (
                  <div 
                    key={book.book_id} 
                    className="search-result-card"
                    onClick={() => navigate(`/product/${book.book_id}`)}
                  >
                    <div className="book-image">
                      <img 
                        src={getImageUrl(book)} 
                        alt={book.title}
                        loading="lazy"
                      />
                    </div>
                    <div className="book-info">
                      <h3 className="book-title">{highlightSearchTerm(book.title, keyword)}</h3>
                      {book.Author && (
                        <p className="book-author">Tác giả: {highlightSearchTerm(book.Author.name, keyword)}</p>
                      )}
                      {book.Publisher && (
                        <p className="book-publisher">NXB: {highlightSearchTerm(book.Publisher.name, keyword)}</p>
                      )}
                      {book.Category && (
                        <p className="book-category">Thể loại: {highlightSearchTerm(book.Category.name, keyword)}</p>
                      )}
                      <div className="book-price">
                        {book.has_discount && book.original_price && (
                          <span className="original-price">{formatPrice(book.original_price)}</span>
                        )}
                        <span className="current-price">
                          {formatPrice(book.has_discount ? book.discounted_price : book.price)}
                        </span>
                        {book.has_discount && book.discount_percentage > 0 && (
                          <span className="discount-badge">-{book.discount_percentage}%</span>
                        )}
                      </div>
                      {book.description && (
                        <p className="book-description">
                          {highlightSearchTerm(
                            book.description.length > 100 
                              ? `${book.description.substring(0, 100)}...` 
                              : book.description,
                            keyword
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button 
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="pagination-btn"
                  >
                    ← Trước
                  </button>
                  
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`pagination-btn ${currentPage === page ? 'active' : ''}`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  
                  <button 
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="pagination-btn"
                  >
                    Sau →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
