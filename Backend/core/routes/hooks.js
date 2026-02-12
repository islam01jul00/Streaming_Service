const { Router } = require("express");

const { hooks } = require("../controllers");

const router = Router();

router.post("/on-publish", hooks.onPublish);
router.post("/on-publish-done", hooks.onPublishDone);

module.exports = router;
