const { DataTypes } = require("sequelize");
const sequelize = require("../config/sequelize");

const { StreamStatus } = require("../enums");
const User = require("./User");

const Stream = sequelize.define(
  "Stream",
  {
    id: {
      type: DataTypes.STRING,
      allowNull: false,
      primaryKey: true,
    },
    key: {
      type: DataTypes.STRING,
      allowNull: false,
      primaryKey: true,
    },
    playbackKey: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "Untitled Stream",
    },
    status: {
      type: DataTypes.ENUM(Object.values(StreamStatus)),
      allowNull: false,
      defaultValue: StreamStatus.IDLE,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "Users",
        key: "id",
      },
    },
  },
  {
    timestamps: true,
  },
);

module.exports = Stream;
