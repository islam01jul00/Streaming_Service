const crypto = require("crypto");

const { Stream } = require("../models");
const { HttpError } = require("../errors");
const { StreamStatus } = require("../enums");
const socket = require("../utils/socket");

const createStream = async (userId, name) => {
  const timestamp = Date.now().toString(36);

  const id = timestamp + crypto.randomBytes(8).toString("hex");
  const key = timestamp + crypto.randomBytes(8).toString("hex");
  const playbackKey = timestamp + crypto.randomBytes(8).toString("hex");

  const stream = await Stream.create({
    id,
    key,
    playbackKey,
    userId,
    ...(name && { name }),
  });

  // Emit created event
  socket.get().emit("stream:created", stream.toPublicJSON());

  return stream;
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

  const { count, rows } = await Stream.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit: parseInt(limit),
    offset: parseInt(offset),
  });

  const live_streams = await Stream.count({
    where: { ...where, status: StreamStatus.LIVE },
  });

  const idle_streams = await Stream.count({
    where: { ...where, status: StreamStatus.IDLE },
  });

  return {
    streams: rows,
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
  deleteStream,
  getStreamById,
  getStreamByKey,
  getStreams,
};
