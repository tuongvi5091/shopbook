// controllers/cart.controller.js
const { Cart, Book } = require('../models');

// Lấy giỏ hàng của user
exports.getCart = async (req, res) => {
  try {
    const { userId } = req.params;
    const cart = await Cart.findAll({
      where: { user_id: userId },
      include: [{ model: Book }] // join với bảng sách
    });
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi lấy giỏ hàng', error: err.message });
  }
};

// Thêm sách vào giỏ
exports.addToCart = async (req, res) => {
  try {
    const { userId, bookId, quantity } = req.body;
    const item = await Cart.create({ user_id: userId, book_id: bookId, quantity });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi thêm vào giỏ', error: err.message });
  }
};

// Xóa sách khỏi giỏ
exports.removeFromCart = async (req, res) => {
  try {
    const { cartId } = req.params;
    await Cart.destroy({ where: { cart_id: cartId } });
    res.json({ message: 'Đã xóa khỏi giỏ hàng' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi xóa khỏi giỏ', error: err.message });
  }
};
