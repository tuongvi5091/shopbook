require('dotenv').config();
const { Sequelize } = require('sequelize');

const {
  DB_HOST = '127.0.0.1',
  DB_PORT = 3306,
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = 'book_new'
} = process.env;

const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: 'mysql',
  logging: false,
  dialectOptions: {
    charset: 'utf8mb4',
    timezone: '+07:00'
  }
});

// Hàm kiểm tra kết nối
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ Kết nối DB thành công!');
  } catch (error) {
    console.error('❌ Kết nối DB thất bại:', error);
  }
}

// Gọi kiểm tra ngay khi chạy file này
testConnection();

module.exports = sequelize;
