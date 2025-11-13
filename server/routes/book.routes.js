const express = require("express");
const router = express.Router();
const { Book, Author, Publisher, Category } = require("../models");
const { Op } = require("sequelize");

// ======================== FAKE DATA ========================
// 👉 Có thể bỏ nếu DB của bạn đã có dữ liệu thật
const fakeBooks = [
  {
    book_id: 1,
    title: "Job project",
    isbn: "978-1-02-4798",
    description: "Test fake book when DB empty",
    price: 47.89,
    stock_quantity: 10,
    image_url: "https://picsum.photos/200/300?random=111",
    author_id: 1,
    publisher_id: 1,
    category_id: 1,
    original_price: 50.0,
    discount_percentage: 10,
    has_discount: true,
    discounted_price: 43.1,
  },
];

// ======================== CRUD ========================

// GET all books
router.get("/", async (req, res, next) => {
  try {
    const books = await Book.findAll({
      include: [
        { model: Author, as: "Author", attributes: ["id", "name"] },
        { model: Publisher, as: "Publisher", attributes: ["id", "name"] },
        { model: Category, as: "Category", attributes: ["id", "name"] },
      ],
    });

    if (!books || books.length === 0) {
      return res.json({
        success: true,
        data: fakeBooks, // 👉 bỏ nếu không muốn dùng fake data
        message: "⚠️ Using fake data (DB empty)",
      });
    }

    const formatted = books.map((b) => {
      const discount = b.discount_percentage || 0;
      const discountedPrice =
        discount > 0 ? b.price - (b.price * discount) / 100 : b.price;

      return {
        book_id: b.book_id,
        title: b.title,
        description: b.description,
        price: b.price,
        original_price: b.original_price || b.price,
        has_discount: discount > 0,
        discount_percentage: discount,
        discounted_price: discountedPrice,
        stock_quantity: b.stock_quantity,
        image_url: b.image_url,
        Author: b.Author ? { name: b.Author.name } : null,
        Publisher: b.Publisher ? { name: b.Publisher.name } : null,
        Category: b.Category ? { name: b.Category.name } : null,
      };
    });

    res.json({ success: true, data: formatted });
  } catch (err) {
    next(err);
  }
});

// GET book by id
router.get("/:id", async (req, res, next) => {
  try {
    const book = await Book.findByPk(req.params.id, {
      include: [
        { model: Author, as: "Author", attributes: ["id", "name"] },
        { model: Publisher, as: "Publisher", attributes: ["id", "name"] },
        { model: Category, as: "Category", attributes: ["id", "name"] },
      ],
    });

    if (!book) {
      return res
        .status(404)
        .json({ success: false, message: "Book not found" });
    }

    const discount = book.discount_percentage || 0;
    const discountedPrice =
      discount > 0 ? book.price - (book.price * discount) / 100 : book.price;

    res.json({
      success: true,
      data: {
        ...book.toJSON(),
        original_price: book.original_price || book.price,
        has_discount: discount > 0,
        discount_percentage: discount,
        discounted_price: discountedPrice,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST create book
router.post("/", async (req, res, next) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
});

// PUT update book
router.put("/:id", async (req, res, next) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book)
      return res
        .status(404)
        .json({ success: false, message: "Book not found" });

    await book.update(req.body);
    res.json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
});

// DELETE book
router.delete("/:id", async (req, res, next) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book)
      return res
        .status(404)
        .json({ success: false, message: "Book not found" });

    await book.destroy();
    res.json({ success: true, message: "Book deleted" });
  } catch (err) {
    next(err);
  }
});

// ======================== SEARCH ========================

// 🔎 SEARCH books by title/author/isbn/category
router.get("/search", async (req, res, next) => {
  try {
    const { q = "", limit = 10 } = req.query;

    if (!q.trim()) {
      return res.json({ success: true, suggestions: [], products: [] });
    }

    const books = await Book.findAll({
      where: {
        [Op.or]: [
          { title: { [Op.like]: `%${q}%` } },
          { isbn: { [Op.like]: `%${q}%` } },
          { description: { [Op.like]: `%${q}%` } },
        ],
      },
      include: [
        {
          model: Author,
          as: "Author",
          attributes: ["id", "name"],
          required: false,
        },
        {
          model: Publisher,
          as: "Publisher",
          attributes: ["id", "name"],
          required: false,
        },
        {
          model: Category,
          as: "Category",
          attributes: ["id", "name"],
          required: false,
        },
      ],
      limit: parseInt(limit),
    });

    if (!books || books.length === 0) {
      return res.json({
        success: true,
        suggestions: fakeBooks.map((b) => b.title), // 👉 bỏ nếu không muốn dùng fake data
        products: fakeBooks,
        message: "⚠️ No match in DB, using fake data",
      });
    }

    const suggestions = [
      ...new Set([
        ...books.map((b) => b.title),
        ...books.filter((b) => b.Author).map((b) => b.Author.name),
        ...books.filter((b) => b.Publisher).map((b) => b.Publisher.name),
        ...books.filter((b) => b.Category).map((b) => b.Category.name),
      ]),
    ];

    const products = books.map((b) => {
      const discount = b.discount_percentage || 0;
      const discountedPrice =
        discount > 0 ? b.price - (b.price * discount) / 100 : b.price;

      return {
        book_id: b.book_id,
        title: b.title,
        description: b.description,
        price: b.price,
        original_price: b.original_price || b.price,
        has_discount: discount > 0,
        discount_percentage: discount,
        discounted_price: discountedPrice,
        stock_quantity: b.stock_quantity,
        image_url: b.image_url,
        Author: b.Author ? { name: b.Author.name } : null,
        Publisher: b.Publisher ? { name: b.Publisher.name } : null,
        Category: b.Category ? { name: b.Category.name } : null,
      };
    });

    res.json({
      success: true,
      suggestions,
      products,
    });
  } catch (err) {
    console.error("❌ Lỗi search API:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
