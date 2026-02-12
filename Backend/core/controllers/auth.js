const { auth } = require("../services");

const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const { user, token } = await auth.signup(username, email, password);
    res.status(201).json({ user, token });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await auth.login(email, password);
    res.status(200).json({ user, token });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { avatarUrl } = req.body;
    const user = await auth.updateProfile(userId, { avatarUrl });
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
  updateProfile,
};
