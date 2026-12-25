const auth = require("./auth");

/**
 * Lets anonymous requests through, but still rejects an invalid token.
 */
const optionalAuth = (req, res, next) => {
  if (!req.headers.authorization) {
    return next();
  }

  return auth(req, res, next);
};

module.exports = optionalAuth;
