const { Router } = require("express");

const streams = require("./streams");
const hooks = require("./hooks");
const auth = require("./auth");

const router = Router();

router.use("/auth", auth);
router.use("/hooks", hooks);
router.use("/streams", streams);

module.exports = router;
