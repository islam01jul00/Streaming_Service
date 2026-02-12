const { Router } = require("express");
const { auth } = require("../controllers");

const { verifyToken } = require("../middleware/auth");

const router = Router();

router.post("/signup", auth.signup);
router.post("/login", auth.login);
router.put("/profile", verifyToken, auth.updateProfile);

module.exports = router;
