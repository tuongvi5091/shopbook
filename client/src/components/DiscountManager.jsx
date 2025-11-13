import React, { useState, useEffect } from 'react';
import './DiscountManager.css';

const API_URL = import.meta.env.VITE_API_URL || "/api";

const DiscountManager = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedBooks, setSelectedBooks] = useState([]);
  const [bulkDiscount, setBulkDiscount] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  // Load books
  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/books`);
      const data = await response.json();
      setBooks(data);
    } catch (error) {
      console.error('Error loading books:', error);
      showMessage('Lỗi khi tải danh sách sách', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (msg, type) => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => {
      setMessage('');
      setMessageType('');
    }, 3000);
  };

  const handleBookSelect = (bookId) => {
    setSelectedBooks(prev => 
      prev.includes(bookId) 
        ? prev.filter(id => id !== bookId)
        : [...prev, bookId]
    );
  };

  const handleSelectAll = () => {
    if (selectedBooks.length === books.length) {
      setSelectedBooks([]);
    } else {
      setSelectedBooks(books.map(book => book.book_id));
    }
  };

  const handleIndividualDiscount = async (bookId, discount) => {
    try {
      const response = await fetch(`${API_URL}/books/${bookId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ discount_percentage: discount }),
      });

      if (response.ok) {
        showMessage('Cập nhật giảm giá thành công!', 'success');
        loadBooks(); // Reload books
      } else {
        const error = await response.json();
        showMessage(error.error || 'Có lỗi xảy ra', 'error');
      }
    } catch (error) {
      console.error('Error updating discount:', error);
      showMessage('Lỗi khi cập nhật giảm giá', 'error');
    }
  };

  const handleBulkDiscount = async () => {
    if (selectedBooks.length === 0) {
      showMessage('Vui lòng chọn ít nhất một sách', 'error');
      return;
    }

    const discount = parseFloat(bulkDiscount);
    if (isNaN(discount) || discount < 0 || discount > 100) {
      showMessage('Phần trăm giảm giá phải từ 0 đến 100', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/books/bulk-discount`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          book_ids: selectedBooks,
          discount_percentage: discount,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        showMessage(data.message, 'success');
        setSelectedBooks([]);
        setBulkDiscount('');
        loadBooks(); // Reload books
      } else {
        showMessage(data.error || 'Có lỗi xảy ra', 'error');
      }
    } catch (error) {
      console.error('Error updating bulk discount:', error);
      showMessage('Lỗi khi cập nhật giảm giá hàng loạt', 'error');
    }
  };

  const formatPrice = (price) => {
    return price ? Number(price).toLocaleString('vi-VN') + ' đ' : '';
  };

  const calculateDiscountedPrice = (originalPrice, discountPercent) => {
    if (!originalPrice || !discountPercent) return originalPrice;
    return Math.round(originalPrice * (1 - discountPercent / 100) * 100) / 100;
  };

  return (
    <div className="discount-manager">
      <div className="discount-header">
        <h2>Quản lý Giảm giá Sách</h2>
        <p>Thiết lập phần trăm giảm giá cho từng sách hoặc hàng loạt</p>
      </div>

      {message && (
        <div className={`message ${messageType}`}>
          {message}
        </div>
      )}

      {/* Bulk Actions */}
      <div className="bulk-actions">
        <div className="bulk-controls">
          <label>
            <input
              type="checkbox"
              checked={selectedBooks.length === books.length && books.length > 0}
              onChange={handleSelectAll}
            />
            Chọn tất cả ({selectedBooks.length}/{books.length})
          </label>
          
          <div className="bulk-discount">
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              placeholder="Phần trăm giảm giá"
              value={bulkDiscount}
              onChange={(e) => setBulkDiscount(e.target.value)}
            />
            <button 
              onClick={handleBulkDiscount}
              disabled={selectedBooks.length === 0 || !bulkDiscount}
            >
              Áp dụng cho {selectedBooks.length} sách
            </button>
          </div>
        </div>
      </div>

      {/* Books List */}
      <div className="books-list">
        {loading ? (
          <div className="loading">Đang tải...</div>
        ) : (
          <div className="books-grid">
            {books.map(book => (
              <div key={book.book_id} className="book-item">
                <div className="book-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedBooks.includes(book.book_id)}
                    onChange={() => handleBookSelect(book.book_id)}
                  />
                </div>
                
                <div className="book-image">
                  <img 
                    src={book.image_url || 'https://placehold.co/80x100'} 
                    alt={book.title}
                  />
                </div>
                
                <div className="book-info">
                  <h3 className="book-title">{book.title}</h3>
                  <p className="book-author">
                    {book.Author?.name || 'Không có tác giả'}
                  </p>
                  
                  <div className="book-prices">
                    <div className="price-row">
                      <span className="price-label">Giá gốc:</span>
                      <span className="original-price">
                        {formatPrice(book.original_price || book.price)}
                      </span>
                    </div>
                    
                    {book.has_discount && (
                      <div className="price-row">
                        <span className="price-label">Giá sau giảm:</span>
                        <span className="discounted-price">
                          {formatPrice(book.discounted_price)}
                        </span>
                      </div>
                    )}
                    
                    <div className="price-row">
                      <span className="price-label">Giảm giá:</span>
                      <span className="discount-percent">
                        {book.discount_percentage || 0}%
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="book-actions">
                  <div className="discount-input">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      placeholder="0"
                      defaultValue={book.discount_percentage || 0}
                      onBlur={(e) => {
                        const newDiscount = parseFloat(e.target.value) || 0;
                        if (newDiscount !== book.discount_percentage) {
                          handleIndividualDiscount(book.book_id, newDiscount);
                        }
                      }}
                    />
                    <span>%</span>
                  </div>
                  
                  <button
                    className="clear-discount"
                    onClick={() => handleIndividualDiscount(book.book_id, 0)}
                    title="Xóa giảm giá"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscountManager;
