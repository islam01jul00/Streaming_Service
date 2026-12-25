const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/secrets");
const { Stream } = require("../models");

let io;

// Joining and leaving often comes in bursts, e.g. when a broadcast starts
const VIEWERS_EMIT_DELAY_MS = 500;
const pendingViewerEmits = new Map();

const STREAM_ID_PATTERN = /^[a-z0-9]{1,64}$/;

const ownerRoom = (userId) => `user:${userId}`;
const viewerRoom = (streamId) => `stream:${streamId}`;

const get = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }

  return io;
};

// The streamer checking their own broadcast is not a viewer, so sockets are
// skipped for the streams in their `ownStreams`.
const getViewerCount = (streamId) => {
  if (!io) return 0;

  const { sockets, adapter } = io.sockets;
  let count = 0;

  for (const socketId of adapter.rooms.get(viewerRoom(streamId)) ?? []) {
    if (!sockets.get(socketId)?.data.ownStreams.has(streamId)) count += 1;
  }

  return count;
};

const scheduleViewersEmit = (streamId, ownerId) => {
  if (pendingViewerEmits.has(streamId)) return;

  pendingViewerEmits.set(
    streamId,
    setTimeout(() => {
      pendingViewerEmits.delete(streamId);
      get()
        .to([ownerRoom(ownerId), viewerRoom(streamId)])
        .emit("stream:viewers", {
          id: streamId,
          viewers: getViewerCount(streamId),
        });
    }, VIEWERS_EMIT_DELAY_MS),
  );
};

module.exports = {
  getViewerCount,

  init: (server) => {
    io = require("socket.io")(server, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"],
      },
    });

    io.on("connection", (socket) => {
      socket.data.ownStreams = new Set();
      // Stream id to owner id, for each stream this socket is watching
      const watching = new Map();

      const unwatch = (streamId) => {
        if (!watching.has(streamId)) return;

        const ownerId = watching.get(streamId);
        watching.delete(streamId);
        socket.leave(viewerRoom(streamId));
        // Left before the owner was known: the lookup below reports it instead
        if (ownerId) scheduleViewersEmit(streamId, ownerId);
      };

      // Viewers have no account, so a missing or invalid token is fine: the
      // socket just doesn't hear about anyone's streams until it watches one.
      try {
        const { id } = jwt.verify(socket.handshake.auth.token, JWT_SECRET);
        socket.data.userId = id;
        socket.join(ownerRoom(id));
      } catch {
        // Anonymous
      }

      socket.on("stream:watch", async (streamId) => {
        if (typeof streamId !== "string" || !STREAM_ID_PATTERN.test(streamId)) {
          return;
        }

        // Join before looking anything up, so no status change is missed
        socket.join(viewerRoom(streamId));
        watching.set(streamId, null);

        const stream = await Stream.findByPk(streamId, {
          attributes: ["id", "userId"],
        }).catch(() => null);

        if (stream) scheduleViewersEmit(streamId, stream.userId);

        // It may have been closed again in the meantime
        if (!watching.has(streamId)) return;

        if (!stream) {
          watching.delete(streamId);
          socket.leave(viewerRoom(streamId));
          return;
        }

        watching.set(streamId, stream.userId);
        if (stream.userId === socket.data.userId) {
          socket.data.ownStreams.add(streamId);
        }
      });

      socket.on("stream:unwatch", unwatch);

      socket.on("disconnect", () => {
        [...watching.keys()].forEach(unwatch);
      });
    });

    return io;
  },

  /**
   * Tell the owner about a new stream.
   */
  emitCreated: (stream) => {
    get()
      .to(ownerRoom(stream.userId))
      .emit("stream:created", stream.toPublicJSON());
  },

  /**
   * Tell the owner, and whoever has the stream open, that its status changed.
   */
  emitStatusChanged: (stream) => {
    const { id, name, status, liveSince, updatedAt } = stream;

    get()
      .to([ownerRoom(stream.userId), viewerRoom(id)])
      .emit("stream:status_changed", {
        id,
        name,
        status,
        liveSince,
        updatedAt,
      });
  },

  /**
   * Tell the owner, and whoever has the stream open, about its new name.
   */
  emitRenamed: (stream) => {
    const { id, name, updatedAt } = stream;

    get()
      .to([ownerRoom(stream.userId), viewerRoom(id)])
      .emit("stream:renamed", { id, name, updatedAt });
  },
};
