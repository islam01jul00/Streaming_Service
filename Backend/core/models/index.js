const Stream = require("./Stream");
const User = require("./User");

User.hasMany(Stream, { foreignKey: "userId" });
Stream.belongsTo(User, { foreignKey: "userId" });

module.exports = {
  Stream,
  User,
};
