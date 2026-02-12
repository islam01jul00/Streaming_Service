const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const { HttpError } = require("../errors");

const JWT_SECRET = process.env.JWT_SECRET || "default_jwt_secret";

const signup = async (username, email, password) => {
  const existingUser = await User.findOne({ where: { email } });

  if (existingUser) {
    throw new HttpError(409, "User with this email already exists.");
  }

  const existingUsername = await User.findOne({ where: { username } });

  if (existingUsername) {
    throw new HttpError(409, "User with this username already exists.");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    username,
    email,
    password: hashedPassword,
  });

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
    expiresIn: "24h",
  });

  return { user, token };
};

const login = async (email, password) => {
  const user = await User.findOne({ where: { email } });

  if (!user) {
    throw new HttpError(401, "Invalid email or password.");
  }

  const isValidPassword = await bcrypt.compare(password, user.password);

  if (!isValidPassword) {
    throw new HttpError(401, "Invalid email or password.");
  }

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
    expiresIn: "24h",
  });

  return { user, token };
};

const updateProfile = async (userId, { avatarUrl }) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new HttpError(404, "User not found.");
  }

  if (avatarUrl !== undefined) {
    user.avatarUrl = avatarUrl;
  }

  await user.save();

  // Return user without password
  const userResponse = user.toJSON();
  delete userResponse.password;

  return userResponse;
};

module.exports = {
  signup,
  login,
  updateProfile,
};
