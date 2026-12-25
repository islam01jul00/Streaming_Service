const { Router } = require("express");

const { hooks } = require("../controllers");
const { hooksAuth } = require("../middlewares");

const router = Router();

router.use(hooksAuth);

router.post("/on-publish", hooks.onPublish);
router.post("/on-publish-done", hooks.onPublishDone);

module.exports = router;
