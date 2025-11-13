// routes/cartRoutes.js
const express = require("express");
const router = express.Router();
const { Cart, Book } = require("../models");

// GET /api/cart?user_id=1
router.get("/", async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) return res.status(400).json({ error: "Thiếu user_id" });

    const items = await Cart.findAll({
      where: { user_id },
      order: [["cart_id", "ASC"]],
      include: [
        {
          model: Book,
          attributes: ["book_id", "title", "price", "image_url"],
        },
      ],
    });

    const mapped = items.map((i) => ({
      cart_id: i.cart_id,
      user_id: i.user_id,
      book_id: i.book_id,
      quantity: i.quantity,
      added_at: i.added_at,
      title: i.Book?.title,
      price: i.Book?.price,
      image_url: i.Book?.image_url,
    }));

    res.json(mapped);
  } catch (e) {
    console.error("[CartRoutes] GET / error:", e);
    res.status(500).json({ error: "Lỗi lấy giỏ hàng" });
  }
});

// POST /api/cart  { user_id, book_id, quantity }
router.post("/", async (req, res) => {
  try {
    const { user_id, book_id, quantity } = req.body;
    if (!user_id || !book_id)
      return res.status(400).json({ error: "Thiếu user_id hoặc book_id" });

    const found = await Cart.findOne({ where: { user_id, book_id } });
    if (found) {
      found.quantity = Number(found.quantity) + Number(quantity || 1);
      await found.save();
      return res.json(found);
    }

    const created = await Cart.create({
      user_id,
      book_id,
      quantity: quantity || 1,
      added_at: new Date(),
    });
    res.status(201).json(created);
  } catch (e) {
    console.error("[CartRoutes] POST / error:", e);
    res.status(500).json({ error: "Lỗi thêm vào giỏ hàng" });
  }
});

// PUT /api/cart/:cart_id  { quantity }
router.put("/:cart_id", async (req, res) => {
  try {
    const it = await Cart.findByPk(req.params.cart_id);
    if (!it) return res.status(404).json({ error: "Không tìm thấy item" });

    it.quantity = Math.max(1, Number(req.body.quantity || 1));
    await it.save();
    res.json(it);
  } catch (e) {
    console.error("[CartRoutes] PUT /:cart_id error:", e);
    res.status(500).json({ error: "Lỗi cập nhật số lượng" });
  }
});

// DELETE /api/cart/:cart_id
router.delete("/:cart_id", async (req, res) => {
  try {
    const n = await Cart.destroy({ where: { cart_id: req.params.cart_id } });
    if (!n) return res.status(404).json({ error: "Không tìm thấy item" });
    res.json({ success: true, id: Number(req.params.cart_id) });
  } catch (e) {
    console.error("[CartRoutes] DELETE /:cart_id error:", e);
    res.status(500).json({ error: "Lỗi xóa item" });
  }
});

module.exports = router;
