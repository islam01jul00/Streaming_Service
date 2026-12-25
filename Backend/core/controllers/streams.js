const { streams } = require("../services");
const { getViewerCount } = require("../utils/socket");

const withViewers = (stream, fields = stream.toJSON()) => ({
  ...fields,
  viewers: getViewerCount(stream.id),
});

const createStream = async (req, res) => {
  const { name } = req.body || {};
  const {
    id,
    key,
    playbackKey,
    name: streamName,
  } = await streams.createStream(req.user.id, name);

  res.status(201).json({ id, key, playbackKey, name: streamName });
};

const renameStream = async (req, res) => {
  const { name } = req.body || {};
  const stream = await streams.renameStream(req.user.id, req.params.id, name);

  res.json(withViewers(stream));
};

const resetStreamKey = async (req, res) => {
  const stream = await streams.resetStreamKey(req.user.id, req.params.id);

  res.json(withViewers(stream));
};

const deleteStream = async (req, res) => {
  const { id } = req.params;

  await streams.deleteStream(req.user.id, id);

  res.sendStatus(200);
};

const getStreamByKey = async (req, res) => {
  const { key } = req.params;

  const stream = await streams.getStreamByKey(key);

  res.json(stream);
};

const getStreamById = async (req, res) => {
  const { id } = req.params;

  const stream = await streams.getStreamById(id);
  const isOwner = req.user?.id === stream.userId;

  res.json(
    isOwner ? withViewers(stream) : withViewers(stream, stream.toPublicJSON()),
  );
};

const getStreams = async (req, res) => {
  const { page, limit } = req.query;
  const userId = req.user ? req.user.id : null;
  const result = await streams.getStreams(page, limit, userId);

  res.json({
    ...result,
    streams: result.streams.map((stream) => withViewers(stream)),
    live_stream: result.live_stream && withViewers(result.live_stream),
  });
};

module.exports = {
  createStream,
  renameStream,
  resetStreamKey,
  deleteStream,
  getStreamByKey,
  getStreamById,
  getStreams,
};
