// routes/user.routes.js
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const auth = require("../middlewares/auth");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";

// Helper: format id
const addId = (row, pk = "user_id") => ({
  id: row[pk],
  ...row.toJSON?.() || row,
});


// ---------------- AUTH ---------------- //

// POST /api/users/register
router.post("/register", async (req, res) => {
  try {
    const { username, password, email, full_name, address, phone } = req.body;
     
    // Validation
    if (!username || !password || !email) {
      return res.status(400).json({ error: "Username, password và email là bắt buộc" });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Mật khẩu phải có ít nhất 6 ký tự" });
    }

    // Kiểm tra username đã tồn tại
    const existingUsername = await User.findOne({ where: { username } });
    if (existingUsername) {
      return res.status(400).json({ error: "Username đã tồn tại" });
    }

    // Kiểm tra email đã tồn tại
    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({ error: "Email đã tồn tại" });
    }

    const user = await User.create({
      username,
      password,
      email,
      full_name: full_name || username,
      address: address || "",
      phone: phone || "",
      role: "customer",
    });

    // Loại bỏ password khỏi response
    const userResponse = {
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      created_at: user.created_at
    };

    res.status(201).json({
      message: "Đăng ký thành công",
      user: userResponse
    });
  } catch (err) {
    console.error("[UserRoutes] REGISTER error:", err);

    // Xử lý lỗi Sequelize
    if (err.name === 'SequelizeValidationError') {
      const errors = err.errors.map(e => e.message);
      return res.status(400).json({ error: errors.join(', ') });
    }

    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: "Username hoặc email đã tồn tại" });
    }

    res.status(500).json({ error: "Lỗi server khi đăng ký" });
  }
});

// POST /api/users/login
router.post("/login", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!password) {
      return res.status(400).json({ error: "Mật khẩu không được để trống" });
    }
    // Tìm user bằng username hoặc email
    let user = null;
    if (username) {
      user = await User.findOne({ where: { username } });
    } else if (email) {
      user = await User.findOne({ where: { email } });
    } else {
      return res.status(400).json({ error: "Vui lòng nhập username hoặc email" });
    }

    if (!user) {
      return res.status(401).json({ error: "Sai tài khoản hoặc mật khẩu" });
    }

    console.log(password, user.password);

    const valid = await bcrypt.compare(password.trim(), user.password)
    if (!valid) {
      return res.status(401).json({ error: "Sai tài khoản hoặc mật khẩu" });
    }

    const token = jwt.sign(
      { id: user.user_id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Loại bỏ password khỏi response
    const userResponse = {
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      created_at: user.created_at
    };

    res.json({
      token,
      user: userResponse,
      message: "Đăng nhập thành công"
    });
  } catch (err) {
    console.error("[UserRoutes] LOGIN error:", err);
    res.status(500).json({ error: "Lỗi server khi đăng nhập" });
  }
});

// GET /api/users/me
router.get("/me", auth(), async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ["password"] },
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: "Lỗi server khi lấy thông tin user" });
  }
});


// ---------------- CRUD ---------------- //

// GET /api/users
router.get("/", async (req, res) => {
  try {
    const start = parseInt(req.query._start) || 0;
    const end = parseInt(req.query._end) || 10;
    const limit = Math.max(end - start, 1);
    const offset = start;

    const total = await User.count();
    const rows = await User.findAll({
      limit,
      offset,
      order: [["user_id", "ASC"]],
    });

    res.set(
      "Content-Range",
      `users ${start}-${start + rows.length - 1}/${total}`
    );
    res.json(rows.map((r) => addId(r, "user_id")));
  } catch (err) {
    console.error("[UserRoutes] GET / error:", err);
    res.status(500).json({ error: "Lỗi server khi lấy danh sách user" });
  }
});

// GET /api/users/:id
router.get("/:id", async (req, res) => {
  try {
    const row = await User.findByPk(req.params.id);
    if (!row) return res.status(404).json({ error: "Không tìm thấy user" });
    res.json(addId(row, "user_id"));
  } catch (err) {
    console.error("[UserRoutes] GET /:id error:", err);
    res.status(500).json({ error: "Lỗi server khi lấy user" });
  }
});

// POST /api/users (admin create user)
router.post("/", async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const created = await User.create({ username, email, password: hashedPassword, role });
    res.status(201).json(addId(created, "user_id"));
  } catch (err) {
    console.error("[UserRoutes] POST / error:", err);
    res.status(400).json({ error: "Không thể tạo user" });
  }
});

// PUT /api/users/:id
router.put("/:id", async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    const row = await User.findByPk(req.params.id);
    if (!row) return res.status(404).json({ error: "Không tìm thấy user" });

    let updatedData = { username, email, role };
    if (password) {
      updatedData.password = await bcrypt.hash(password, 10);
    }

    await row.update(updatedData);
    res.json(addId(row, "user_id"));
  } catch (err) {
    console.error("[UserRoutes] PUT /:id error:", err);
    res.status(400).json({ error: "Không thể cập nhật user" });
  }
});

// DELETE /api/users/:id
router.delete("/:id", async (req, res) => {
  try {
    const n = await User.destroy({ where: { user_id: req.params.id } });
    if (!n) return res.status(404).json({ error: "Không tìm thấy user" });
    res.json({ id: Number(req.params.id) });
  } catch (err) {
    console.error("[UserRoutes] DELETE /:id error:", err);
    res.status(400).json({ error: "Không thể xóa user" });
  }
});

module.exports = router;
