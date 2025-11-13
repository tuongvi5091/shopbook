// server/middlewares/auth.js
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

function auth(requiredRole = null) {
  return (req, res, next) => {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : null;

    if (!token) {
      return res.status(401).json({ error: 'Thiếu token' });
    }

    try {
      const payload = jwt.verify(token, JWT_SECRET);

      if (requiredRole && payload.role !== requiredRole) {
        return res.status(403).json({ error: 'Không có quyền' });
      }

      req.user = payload;
      next();
    } catch {
      return res.status(401).json({ error: 'Token không hợp lệ' });
    }
  };
}

module.exports = auth;
