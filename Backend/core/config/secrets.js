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

// Signs login tokens. There is no default: anyone who knows it can log in as
// any user.
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("'JWT_SECRET' is not defined.");
}

// Shared with the ingest server, which sends it when calling /hooks
const HOOKS_SECRET = process.env.HOOKS_SECRET;

if (!HOOKS_SECRET) {
  throw new Error("'HOOKS_SECRET' is not defined.");
}

// Where the web app is served, for link previews. Without it, they are generic.
const WEB_URL = process.env.WEB_URL?.replace(/\/+$/, "");

module.exports = Object.freeze({
  HTTP_PORT,
  DATABASE_URL,
  DATABASE_SSL,
  JWT_SECRET,
  HOOKS_SECRET,
  WEB_URL,
});
