const jwt = require("jsonwebtoken");
const { HttpError } = require("../errors");
const { User } = require("../models");

const JWT_SECRET = process.env.JWT_SECRET || "default_jwt_secret";

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new HttpError(401, "No token provided.");
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      throw new HttpError(401, "No token provided.");
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findByPk(decoded.id);

    if (!user) {
      throw new HttpError(401, "Invalid token.");
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof HttpError) {
      next(error);
    } else {
      next(new HttpError(401, "Invalid token."));
    }
  }
};

module.exports = verifyToken;
