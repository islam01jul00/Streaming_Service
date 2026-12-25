const { streams } = require("../services");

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

  res.json(isOwner ? stream : stream.toPublicJSON());
};

const getStreams = async (req, res) => {
  const { page, limit } = req.query;
  const userId = req.user ? req.user.id : null;
  const result = await streams.getStreams(page, limit, userId);
  res.json(result);
};

module.exports = {
  createStream,
  deleteStream,
  getStreamByKey,
  getStreamById,
  getStreams,
};
