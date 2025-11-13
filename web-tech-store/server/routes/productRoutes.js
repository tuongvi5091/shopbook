const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// GET tất cả sản phẩm
router.get('/', async (req, res) => {
  try {
    const books = await Book.findAll();
    res.json(books);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Lỗi khi lấy sản phẩm' });
  }
});

// GET sản phẩm theo id
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ error: 'Sản phẩm không tồn tại' });
    res.json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Lỗi khi lấy sản phẩm' });
  }
});

module.exports = router;
