module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define("User", {
    user_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    username: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(100),
      unique: true,
      allowNull: false,
    },
    full_name: DataTypes.STRING(100),
    address: DataTypes.STRING(255),
    phone: DataTypes.STRING(20),
    role: {
      type: DataTypes.ENUM("customer", "admin"),
      defaultValue: "customer",
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: "Users",
    timestamps: false,
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          const bcrypt = require("bcryptjs"); // ⚡ đổi thành bcryptjs cho đồng bộ
          user.password = await bcrypt.hash(user.password, 10);
        }
      },
    },
  });

  // Method kiểm tra password
  User.prototype.validPassword = async function (password) {
    const bcrypt = require("bcryptjs");
    return await bcrypt.compare(password, this.password);
  };

  return User;
};
