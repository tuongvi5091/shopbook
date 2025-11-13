const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Order = sequelize.define('Order', {
    order_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: true },
    order_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    status: { type: DataTypes.STRING(50), defaultValue: 'pending' },
    total_amount: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    shipping_address: { type: DataTypes.STRING(500), allowNull: true },
    note: { type: DataTypes.STRING(500), allowNull: true },
  }, {
    tableName: 'orders',
    timestamps: false,
  });

  return Order;
};
