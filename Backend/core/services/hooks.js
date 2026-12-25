const { execute } = require("../utils");
const { Stream } = require("../models");
const { HttpError } = require("../errors");
const { StreamStatus } = require("../enums");
const socket = require("../utils/socket");

const onPublish = async (streamKey) => {
  console.log(`[Hooks] onPublish called for streamKey: ${streamKey}`);
  if (!streamKey) {
    console.error("[Hooks] onPublish failed: Missing streamKey");
    throw new HttpError(400, "Missing streamKey.");
  }

  const stream = await Stream.findOne({
    where: {
      key: streamKey,
    },
  });

  if (!stream) {
    console.warn(
      `[Hooks] onPublish failed: Stream not found for key ${streamKey}`,
    );
    throw new HttpError(403, "Invalid stream key.");
  }

  if (stream.status !== StreamStatus.IDLE) {
    console.warn(
      `[Hooks] onPublish failed: Stream ${streamKey} is in status ${stream.status}, expected IDLE`,
    );
    throw new HttpError(409, "Stream is not idle.");
  }

  console.log(`[Hooks] Updating stream ${streamKey} status to LIVE`);
  stream.status = StreamStatus.LIVE;

  await stream.save();

  // Emit status change
  socket.get().emit("stream:status_changed", stream.toPublicJSON());

  console.log(
    `[Hooks] stream ${streamKey} status successfully updated to LIVE`,
  );
};

const onPublishDone = async (streamKey) => {
  console.log(`[Hooks] onPublishDone called for streamKey: ${streamKey}`);
  if (!streamKey) {
    console.error("[Hooks] onPublishDone failed: Missing streamKey");
    throw new HttpError(400, "Missing streamKey.");
  }

  const stream = await Stream.findOne({
    where: {
      key: streamKey,
    },
  });

  if (!stream) {
    console.warn(
      `[Hooks] onPublishDone failed: Stream not found for key ${streamKey}`,
    );
    throw new HttpError(403, "Invalid stream key.");
  }

  console.log(`[Hooks] Updating stream ${streamKey} status to IDLE`);
  stream.status = StreamStatus.IDLE;

  await stream.save();

  // Emit status change
  socket.get().emit("stream:status_changed", stream.toPublicJSON());

  console.log(
    `[Hooks] stream ${streamKey} status successfully updated to IDLE`,
  );
};

module.exports = {
  onPublish,
  onPublishDone,
};
