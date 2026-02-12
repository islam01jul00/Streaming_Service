const jwt = require("jsonwebtoken");
const { HttpError } = require("../errors");

const JWT_SECRET = process.env.JWT_SECRET || "default_jwt_secret";

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(new HttpError(401, "Authorization header missing"));
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return next(new HttpError(401, "Token missing"));
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return next(new HttpError(403, "Invalid or expired token"));
  }
};

module.exports = {
  verifyToken,
};
