// server/models/author.model.js
module.exports = (sequelize, DataTypes) => {
  const Author = sequelize.define("Author", {
    author_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  });
  return Author;
};
