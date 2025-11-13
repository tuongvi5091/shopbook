// server/models/index.js
const { Sequelize, DataTypes } = require("sequelize");
const dotenv = require("dotenv");

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    port: process.env.DB_PORT,
    logging: false,
  }
);

// ================= Import Models =================
const BookModel = require("./book.model");
const UserModel = require("./user.model");
const CartModel = require("./cart.model");

// ================= Define Models =================
const Book = BookModel(sequelize, DataTypes);
const User = UserModel(sequelize, DataTypes);
const Cart = CartModel(sequelize, DataTypes);

// ================= Associations =================

// Cart <-> Book, User
Cart.belongsTo(Book, { foreignKey: "book_id", as: "book" });
Cart.belongsTo(User, { foreignKey: "user_id", as: "user" });
Book.hasMany(Cart, { foreignKey: "book_id", as: "carts" });
User.hasMany(Cart, { foreignKey: "user_id", as: "carts" });

// (Nếu sau này có thêm Author, Publisher, Category thì thêm association ở đây)

// ================= Export =================
module.exports = {
  sequelize,
  Sequelize,
  Book,
  User,
  Cart,
};
