const { Router } = require("express");

const { streams } = require("../controllers");
const { auth, optionalAuth } = require("../middlewares");

const router = Router();

router.post("/", auth, streams.createStream);
router.get("/", auth, streams.getStreams);
router.get("/key/:key", streams.getStreamByKey);
router.get("/:id", optionalAuth, streams.getStreamById);
router.patch("/:id", auth, streams.renameStream);
router.post("/:id/reset-key", auth, streams.resetStreamKey);
router.delete("/:id", auth, streams.deleteStream);

module.exports = router;
