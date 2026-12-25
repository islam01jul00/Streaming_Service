const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { ValidationError, col, fn, where } = require("sequelize");
const { User } = require("../models");
const { HttpError } = require("../errors");

const { JWT_SECRET } = require("../config/secrets");

// Only for new accounts, so people with shorter passwords can still sign in
const MIN_PASSWORD_LENGTH = 8;
const MAX_USERNAME_LENGTH = 30;

const clean = (text) => (typeof text === "string" ? text.trim() : "");

/**
 * Capitals make no difference. Older accounts may differ only by them, so an
 * exact match comes first.
 */
const findByEmail = async (email) => {
  const users = await User.findAll({
    where: where(fn("lower", col("email")), email.toLowerCase()),
    order: [["createdAt", "ASC"]],
  });

  return users.find((user) => user.email === email) ?? users[0];
};

const signup = async (typedUsername, typedEmail, password) => {
  const username = clean(typedUsername);
  const email = clean(typedEmail).toLowerCase();

  if (!username || username.length > MAX_USERNAME_LENGTH) {
    throw new HttpError(
      400,
      `Username must be 1 to ${MAX_USERNAME_LENGTH} characters.`,
      "USERNAME_LENGTH",
    );
  }

  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    throw new HttpError(
      400,
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      "PASSWORD_TOO_SHORT",
    );
  }

  const existingUser = await findByEmail(email);

  if (existingUser) {
    throw new HttpError(
      409,
      "User with this email already exists.",
      "EMAIL_TAKEN",
    );
  }

  const existingUsername = await User.findOne({ where: { username } });

  if (existingUsername) {
    throw new HttpError(
      409,
      "User with this username already exists.",
      "USERNAME_TAKEN",
    );
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    username,
    email,
    password: hashedPassword,
  }).catch((error) => {
    const invalidEmail =
      error instanceof ValidationError &&
      error.errors.some(({ validatorKey }) => validatorKey === "isEmail");
    if (!invalidEmail) throw error;
    throw new HttpError(400, "Email is not valid.", "EMAIL_INVALID");
  });

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
    expiresIn: "24h",
  });

  return { user, token };
};

const login = async (email, password) => {
  const user = await findByEmail(clean(email));

  if (!user) {
    throw new HttpError(
      401,
      "Invalid email or password.",
      "INVALID_CREDENTIALS",
    );
  }

  const isValidPassword = await bcrypt.compare(password, user.password);

  if (!isValidPassword) {
    throw new HttpError(
      401,
      "Invalid email or password.",
      "INVALID_CREDENTIALS",
    );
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

  return user;
};

module.exports = {
  signup,
  login,
  updateProfile,
};
