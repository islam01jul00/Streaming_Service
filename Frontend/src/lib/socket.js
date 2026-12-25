import { io } from "socket.io-client";
import { API_BASE_URL } from "@/lib/api";

let socket = null;

/**
 * Get the shared socket, connecting it on first use
 */
export function getSocket() {
  if (socket) return socket;

  socket = io(API_BASE_URL, {
    // Read on every connection, so it follows signing in and out
    auth: (done) => done({ token: localStorage.getItem("token") }),
    reconnectionDelayMax: 5000,
  });

  // Browsers suspend hidden pages, so don't wait for the next retry
  const reconnect = () => {
    if (!document.hidden && !socket.connected) socket.connect();
  };
  document.addEventListener("visibilitychange", reconnect);
  window.addEventListener("online", reconnect);

  return socket;
}

/**
 * Reconnect as the current user after signing in or out
 */
export function refreshSocketUser() {
  getSocket().disconnect().connect();
}

/**
 * Subscribe to events for the signed-in user's own streams. `onReconnect` runs
 * on every connection, to pick up anything missed while offline.
 */
export function subscribeToStreamEvents({
  onCreated,
  onStatusChanged,
  onReconnect,
}) {
  const sock = getSocket();
  const handlers = Object.entries({
    "stream:created": onCreated,
    "stream:status_changed": onStatusChanged,
    connect: onReconnect,
  }).filter(([, handler]) => handler);

  handlers.forEach(([event, handler]) => sock.on(event, handler));
  return () => handlers.forEach(([event, handler]) => sock.off(event, handler));
}

/**
 * Follow one stream's status, signed in or not
 */
export function watchStream(id, { onStatusChanged, onReconnect }) {
  const sock = getSocket();
  const watch = () => sock.emit("stream:watch", id);

  if (sock.connected) watch();
  const unsubscribe = subscribeToStreamEvents({
    onStatusChanged: (updated) => updated.id === id && onStatusChanged(updated),
    onReconnect: () => {
      // Join first, so no change is missed between the two
      watch();
      onReconnect();
    },
  });

  return () => {
    sock.emit("stream:unwatch", id);
    unsubscribe();
  };
}
