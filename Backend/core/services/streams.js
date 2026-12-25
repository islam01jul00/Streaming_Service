const crypto = require("crypto");

const { Stream } = require("../models");
const { HttpError } = require("../errors");
const { StreamStatus } = require("../enums");
const socket = require("../utils/socket");

const MAX_NAME_LENGTH = 100;

const generateToken = () =>
  Date.now().toString(36) + crypto.randomBytes(8).toString("hex");

const parseName = (name) => {
  const trimmed = typeof name === "string" ? name.trim() : "";

  if (!trimmed || trimmed.length > MAX_NAME_LENGTH) {
    throw new HttpError(
      400,
      `Name must be between 1 and ${MAX_NAME_LENGTH} characters.`,
      "INVALID_NAME",
    );
  }

  return trimmed;
};

const getOwnedStream = async (userId, id) => {
  const stream = await getStreamById(id);

  if (stream.userId !== userId) {
    throw new HttpError(403, "You are not authorized to change this stream.");
  }

  return stream;
};

const createStream = async (userId, rawName) => {
  const name = rawName ? parseName(rawName) : undefined;

  const id = generateToken();
  const key = generateToken();
  const playbackKey = generateToken();

  const stream = await Stream.create({
    id,
    key,
    playbackKey,
    userId,
    ...(name && { name }),
  });

  // Emit created event
  socket.emitCreated(stream);

  return stream;
};

const renameStream = async (userId, id, rawName) => {
  const name = parseName(rawName);
  const stream = await getOwnedStream(userId, id);

  stream.name = name;
  await stream.save();

  socket.emitRenamed(stream);

  return stream;
};

/**
 * Replace the stream key. Only while idle: the ingest server reports the end of
 * a broadcast by its key, so changing it mid-broadcast would leave the stream
 * marked live for good.
 */
const resetStreamKey = async (userId, id) => {
  await getOwnedStream(userId, id);

  // The key is part of the primary key, which save() never updates. Checking
  // the status here as well covers a broadcast that starts in between.
  const [updated] = await Stream.update(
    { key: generateToken() },
    { where: { id, userId, status: StreamStatus.IDLE } },
  );

  if (!updated) {
    throw new HttpError(409, "Stream is not idle.", "STREAM_LIVE");
  }

  return getStreamById(id);
};

const deleteStream = async (userId, id) => {
  const stream = await Stream.findByPk(id);

  if (!stream) {
    throw new HttpError(404, "Stream not found.");
  }

  if (stream.status !== StreamStatus.IDLE) {
    throw new HttpError(409, "Stream is not idle.");
  }

  if (stream.userId !== userId) {
    throw new HttpError(403, "You are not authorized to delete this stream.");
  }

  // Note: With IDLE/LIVE, cancellation might imply deleting or just staying IDLE.
  // For now, we'll assume we can still cancel (e.g. delete key).
  // But wait, user said "two statuses". If we strictly enforce IDLE/LIVE, we can't have CANCELLED.
  // I will just remove the check or allow transition to IDLE if LIVE?
  // Let's stick to the request: "i want just two statuses".
  // So cancelStream should probably just delete the stream or be removed.
  // However, I can't delete the method without affecting the controller.
  // I will make it throw an error saying "Deletion not implicitly supported" or just delete it from DB?
  // Actually, StreamStatus only has IDLE and LIVE. So we cannot set it to CANCELLED.
  // I will change this to destroy the stream record.

  await stream.destroy();
};

const getStreamById = async (id) => {
  const stream = await Stream.findByPk(id);

  if (!stream) {
    throw new HttpError(404, "Stream not found.");
  }

  return stream;
};

const getStreamByKey = async (key) => {
  const stream = await Stream.findOne({
    where: {
      key,
    },
  });

  if (!stream) {
    throw new HttpError(404, "Stream not found.");
  }

  return stream;
};

const getStreams = async (page = 1, limit = 10, userId = null) => {
  const offset = (page - 1) * limit;

  const where = {};
  if (userId) {
    where.userId = userId;
  }

  // Live first, so a broadcast in progress is always on the first page
  const order = [
    ["status", "DESC"],
    ["createdAt", "DESC"],
  ];

  const { count, rows } = await Stream.findAndCountAll({
    where,
    order,
    limit: parseInt(limit),
    offset: parseInt(offset),
  });

  const live_streams = await Stream.count({
    where: { ...where, status: StreamStatus.LIVE },
  });

  // Shown above the list on every page, not only the one it is on
  const live_stream = await Stream.findOne({
    where: { ...where, status: StreamStatus.LIVE },
    order,
  });

  const idle_streams = await Stream.count({
    where: { ...where, status: StreamStatus.IDLE },
  });

  return {
    streams: rows,
    live_stream,
    pagination: {
      total_items: count,
      total_pages: Math.ceil(count / limit),
      current_page: parseInt(page),
      limit: parseInt(limit),
    },
    dashboard: {
      total_streams: count,
      live_streams,
      idle_streams,
    },
  };
};

module.exports = {
  createStream,
  renameStream,
  resetStreamKey,
  deleteStream,
  getStreamById,
  getStreamByKey,
  getStreams,
};
