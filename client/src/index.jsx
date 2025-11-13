// models/index.js
const { Sequelize, DataTypes } = require("sequelize");
const dotenv = require("dotenv");
dotenv.config();

// Khởi tạo Sequelize (lấy config từ .env)
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    port: process.env.DB_PORT || 3306,
    logging: false,
  }
);

// Import models
const BookModel = require("./book.model");
const UserModel = require("./user.model");
const CartModel = require("./cart.model");
const AuthorModel = require("./author.model"); // nếu có

// Khởi tạo models
const Book = BookModel(sequelize, DataTypes);
const User = UserModel(sequelize, DataTypes);
const Cart = CartModel(sequelize, DataTypes);
const Author = AuthorModel ? AuthorModel(sequelize, DataTypes) : null;

// Associations
Cart.belongsTo(Book, { foreignKey: "book_id" });
Cart.belongsTo(User, { foreignKey: "user_id" });
Book.hasMany(Cart, { foreignKey: "book_id" });
User.hasMany(Cart, { foreignKey: "user_id" });

if (Author) {
  Book.belongsTo(Author, { foreignKey: "author_id" });
  Author.hasMany(Book, { foreignKey: "author_id" });
}

// Xuất models
module.exports = { sequelize, Book, User, Cart, Author };
