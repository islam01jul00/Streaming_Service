const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/secrets");

let io;

const ownerRoom = (userId) => `user:${userId}`;
const viewerRoom = (streamId) => `stream:${streamId}`;

const get = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }

  return io;
};

module.exports = {
  init: (server) => {
    io = require("socket.io")(server, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"],
      },
    });

    io.on("connection", (socket) => {
      // Viewers have no account, so a missing or invalid token is fine: the
      // socket just doesn't hear about anyone's streams until it watches one.
      try {
        const { id } = jwt.verify(socket.handshake.auth.token, JWT_SECRET);
        socket.join(ownerRoom(id));
      } catch {
        // Anonymous
      }

      socket.on("stream:watch", (streamId) => {
        if (typeof streamId === "string") socket.join(viewerRoom(streamId));
      });

      socket.on("stream:unwatch", (streamId) => {
        if (typeof streamId === "string") socket.leave(viewerRoom(streamId));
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
    const { id, name, status, updatedAt } = stream;

    get()
      .to([ownerRoom(stream.userId), viewerRoom(id)])
      .emit("stream:status_changed", { id, name, status, updatedAt });
  },
};
