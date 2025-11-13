// search.routes.js
const express = require('express');
const router = express.Router();
const { Book, Author, Publisher, Category } = require('../models'); // Sequelize models
const { Op } = require('sequelize');

router.get('/search', async (req, res) => {
  const { q, limit = 5 } = req.query;
  if (!q || !q.trim()) {
    return res.json({ suggestions: [], products: [] });
  }

  const whereClause = { title: { [Op.iLike]: `%${q}%` } };

  const books = await Book.findAll({
    where: whereClause,
    include: [
      { model: Author, attributes: ['id', 'name'] },
      { model: Publisher, attributes: ['id', 'name'] },
      { model: Category, attributes: ['id', 'name'] },
    ],
    limit: parseInt(limit),
  });

  const products = books.map(book => ({
    book_id: book.id,
    title: book.title,
    author: book.Author ? { id: book.Author.id, name: book.Author.name } : null,
    publisher: book.Publisher ? { id: book.Publisher.id, name: book.Publisher.name } : null,
    category: book.Category ? { id: book.Category.id, name: book.Category.name } : null,
    image_url: book.image_url,   // nếu model có trường này
    price: book.price,
    has_discount: book.has_discount,
    original_price: book.original_price,
    discounted_price: book.discounted_price,
    discount_percentage: book.discount_percentage,
  }));

  res.json({
    suggestions: [],
    products,
  });
});

module.exports = router;
