const db = require('../config/db');

const OrderDetail = {
  // Lấy tất cả chi tiết đơn hàng
  getAll: async () => {
    const [rows] = await db.query('SELECT * FROM order_items');
    return rows;
  },

  // Lấy chi tiết đơn hàng theo order_id
  getByOrderId: async (order_id) => {
    const [rows] = await db.query('SELECT * FROM order_items WHERE order_id = ?', [order_id]);
    return rows;
  },

  // Hàm kiểm tra sản phẩm có flash sale không
  getFlashSalePrice: async (product_id, originalPrice) => {
    const [rows] = await db.query(
      `SELECT discount_percent 
       FROM flash_sales 
       WHERE product_id = ? 
       AND NOW() BETWEEN start_time AND end_time`,
      [product_id]
    );

    if (rows.length > 0) {
      const discount = rows[0].discount_percent;
      const newPrice = originalPrice - (originalPrice * discount) / 100;
      return newPrice;
    }

    return originalPrice; // không có flash sale
  },

  // Thêm chi tiết đơn hàng (tự áp dụng flash sale nếu có)
  create: async (order_id, product_id, quantity, price) => {
    const finalPrice = await OrderDetail.getFlashSalePrice(product_id, price);

    const [result] = await db.query(
      'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
      [order_id, product_id, quantity, finalPrice]
    );
    return { id: result.insertId, order_id, product_id, quantity, price: finalPrice };
  },

  // Cập nhật chi tiết đơn hàng (tự áp dụng flash sale nếu có)
  update: async (id, quantity, price, product_id) => {
    const finalPrice = await OrderDetail.getFlashSalePrice(product_id, price);

    const [result] = await db.query(
      'UPDATE order_items SET quantity = ?, price = ? WHERE id = ?',
      [quantity, finalPrice, id]
    );
    return result.affectedRows > 0;
  },

  // Xóa chi tiết đơn hàng
  delete: async (id) => {
    const [result] = await db.query('DELETE FROM order_items WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};

module.exports = OrderDetail;
