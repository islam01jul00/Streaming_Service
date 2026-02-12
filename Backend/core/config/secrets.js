const dotenv = require("dotenv");

dotenv.config();

// HTTP
const HTTP_PORT = process.env.HTTP_PORT || 8000;

// Database
const DATABASE_URL = process.env.DATABASE_URL;

if (DATABASE_URL === undefined) {
  throw new Error("'DATABASE_URL' is not defined.");
}

const DATABASE_SSL = process.env.DATABASE_SSL || true;

module.exports = Object.freeze({
  HTTP_PORT,
  DATABASE_URL,
  DATABASE_SSL,
});
