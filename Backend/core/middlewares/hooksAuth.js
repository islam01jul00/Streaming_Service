const crypto = require("crypto");
const { HttpError } = require("../errors");
const { HOOKS_SECRET } = require("../config/secrets");

const digest = (value) => crypto.createHash("sha256").update(value).digest();

/**
 * Only lets the ingest server through. nginx-rtmp can't send custom headers, so
 * the secret arrives in the query string.
 */
const hooksAuth = (req, res, next) => {
  const { secret } = req.query;

  if (
    typeof secret !== "string" ||
    !crypto.timingSafeEqual(digest(secret), digest(HOOKS_SECRET))
  ) {
    return next(new HttpError(403, "Invalid hooks secret."));
  }

  next();
};

module.exports = hooksAuth;
