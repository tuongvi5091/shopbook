import { useCart } from "../context/CartContext";
import "./ProductRecommendations.css";
import { useState, useEffect } from "react";

const ProductRecommendations = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await fetch("http://127.0.0.1:5000/api/products");
        if (!response.ok) {
          throw new Error("Không thể lấy dữ liệu sản phẩm!");
        }
        const data = await response.json();
        // Ánh xạ dữ liệu để thêm badges và điều chỉnh thumbnail
        const enhancedProducts = data.map((product) => ({
          ...product,
          image: product.thumbnail, // Chuyển thumbnail thành image
          badges: [
            product.quantity < 30 ? { type: "limited", label: "SỐ LƯỢNG HẠN CHẾ" } : null,
            product.view > 5 ? { type: "popular", label: "PHỔ BIẾN" } : null,
            product.price < 300000 ? { type: "discount", label: "-GIÁ TỐT-" } : null,
          ].filter(Boolean), // Loại bỏ null
        }));
        setProducts(enhancedProducts);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const formatCurrency = (value) => value.toLocaleString("vi-VN") + "₫";

  const handleAddToCart = (product) => {
    addToCart(product);
    alert(`Đã thêm ${product.name} vào giỏ hàng!`); // Có thể thay bằng toast
  };

  if (loading) {
    return <div className="product-recommendations">Đang tải sản phẩm...</div>;
  }

  if (error) {
    return <div className="product-recommendations">Lỗi: {error}</div>;
  }

  return (
    <div className="product-recommendations">
      <h2>Sản phẩm khuyến cáo</h2>
      <div className="products-grid">
        {products.map((product) => (
          <div key={product.id} className="product-card">
            <div className="product-image">
              <img
                src={product.image || "/placeholder.svg"}
                alt={product.image ? product.name : `Placeholder for ${product.name}`}
              />
              <div className="product-badges">
                {product.badges && product.badges.map((badge, index) => (
                  <span key={index} className={`badge ${badge.type}`}>
                    {badge.label}
                  </span>
                ))}
              </div>
              <button
                className="wishlist-btn"
                aria-label="Add to wishlist"
                onClick={() => {/* Add wishlist logic here */}}
              >
                ♡
              </button>
            </div>
            <div className="product-info">
              <h3>{product.name}</h3>
              <div className="product-prices">
                <span className="current-price">{formatCurrency(product.price)}</span>
                {/* Nếu API không có originalPrice, có thể bỏ hoặc tính toán */}
                {/* {product.originalPrice && (
                  <span className="original-price">{formatCurrency(product.originalPrice)}</span>
                )} */}
              </div>
              <button
                className="add-to-cart-btn"
                onClick={() => handleAddToCart(product)}
              >
                Thêm vào giỏ
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductRecommendations;