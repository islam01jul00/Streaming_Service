import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

let socket = null;

/**
 * Initialize socket connection
 */
export function initSocket() {
  if (socket) return socket;

  socket = io(SOCKET_URL, {
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected");
  });

  socket.on("connect_error", (error) => {
    console.error("Socket connection error:", error);
  });

  return socket;
}

/**
 * Get the socket instance
 */
export function getSocket() {
  if (!socket) {
    return initSocket();
  }
  return socket;
}

/**
 * Subscribe to stream events
 */
export function subscribeToStreamEvents(onCreated, onStatusChanged) {
  const sock = getSocket();

  if (onCreated) {
    sock.on("stream:created", onCreated);
  }

  if (onStatusChanged) {
    sock.on("stream:status_changed", onStatusChanged);
  }

  return () => {
    if (onCreated) {
      sock.off("stream:created", onCreated);
    }
    if (onStatusChanged) {
      sock.off("stream:status_changed", onStatusChanged);
    }
  };
}

/**
 * Disconnect socket
 */
export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
