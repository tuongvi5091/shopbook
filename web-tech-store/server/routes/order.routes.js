// routes/orders.js
const express = require("express");
const router = express.Router();
const { sequelize, Order, OrderItem, Book, Cart } = require("../models");

const addId = (row, pk = "order_id") => ({
  id: row[pk],
  ...row.toJSON?.() || row
});

// 📌 Danh sách đơn (cho Admin)
router.get("/", async (req, res) => {
  try {
    const start = parseInt(req.query._start) || 0;
    const end = parseInt(req.query._end) || 10;
    const limit = Math.max(end - start, 1);
    const offset = start;

    const total = await Order.count();
    const rows = await Order.findAll({
      limit,
      offset,
      order: [["order_id", "DESC"]],
    });

    res.set("Content-Range", `orders ${start}-${start + rows.length - 1}/${total}`);
    res.json(rows.map(r => addId(r, "order_id")));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Lỗi lấy danh sách orders" });
  }
});

// 📌 Chi tiết 1 đơn (kèm items + book)
router.get("/:orderId", async (req, res) => {
  try {
    const row = await Order.findByPk(req.params.orderId, {
      include: [{
        model: OrderItem,
        include: [{ model: Book, attributes: ["book_id", "title", "image_url"] }],
      }],
    });
    if (!row) return res.status(404).json({ error: "Không tìm thấy đơn" });
    res.json(addId(row, "order_id"));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Lỗi lấy chi tiết đơn" });
  }
});

// 📌 Tạo đơn hàng
router.post("/", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { user_id, shipping_address, note, items } = req.body;

    // Nếu không truyền items → lấy từ cart
    let orderItems = items;
    if ((!orderItems || orderItems.length === 0) && user_id) {
      const cart = await Cart.findAll({ where: { user_id }, include: [{ model: Book }] });
      orderItems = cart.map(c => ({
        book_id: c.book_id,
        quantity: c.quantity,
        price: c.Book.price,
      }));
    }

    if (!orderItems || orderItems.length === 0) {
      await t.rollback();
      return res.status(400).json({ error: "Giỏ hàng trống" });
    }

    const total = orderItems.reduce((s, it) => s + Number(it.price) * Number(it.quantity), 0);

    const order = await Order.create({
      user_id: user_id || null,
      order_date: new Date(),
      status: "pending",
      total_amount: total,
      shipping_address: shipping_address || null,
      note: note || null,
    }, { transaction: t });

    const rows = orderItems.map(it => ({
      order_id: order.order_id,
      book_id: it.book_id,
      quantity: it.quantity,
      price_at_purchase: it.price,
    }));
    await OrderItem.bulkCreate(rows, { transaction: t });

    if (user_id) {
      await Cart.destroy({ where: { user_id }, transaction: t });
    }

    await t.commit();
    res.status(201).json(addId(order, "order_id"));
  } catch (e) {
    console.error(e);
    await t.rollback();
    res.status(500).json({ error: "Lỗi tạo đơn" });
  }
});

// 📌 Cập nhật trạng thái
router.put("/:orderId/status", async (req, res) => {
  try {
    const row = await Order.findByPk(req.params.orderId);
    if (!row) return res.status(404).json({ error: "Không tìm thấy đơn" });
    await row.update({ status: req.body.status || "pending" });
    res.json(addId(row, "order_id"));
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: "Lỗi cập nhật trạng thái" });
  }
});

// 📌 Xóa đơn
router.delete("/:orderId", async (req, res) => {
  try {
    const n = await Order.destroy({ where: { order_id: req.params.orderId } });
    if (!n) return res.status(404).json({ error: "Không tìm thấy đơn" });
    res.json({ id: Number(req.params.orderId) });
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: "Xóa đơn thất bại" });
  }
});

module.exports = router;
