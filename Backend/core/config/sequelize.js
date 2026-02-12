const { Sequelize } = require("sequelize");

const { DATABASE_URL, DATABASE_SSL } = require("./secrets");

const sequelize = new Sequelize(DATABASE_URL, {
  logging: false,
  dialect: "postgres",
  dialectOptions:
    DATABASE_SSL === true
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
        }
      : {},
});

module.exports = sequelize;
