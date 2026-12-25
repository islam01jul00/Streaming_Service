import { io } from "socket.io-client";
import { API_BASE_URL } from "@/lib/api";
import { readStored } from "@/lib/storage";

let socket = null;

/**
 * Get the shared socket, connecting it on first use
 */
export function getSocket() {
  if (socket) return socket;

  socket = io(API_BASE_URL, {
    // Read on every connection, so it follows signing in and out
    auth: (done) => done({ token: readStored("token") }),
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
  onRenamed,
  onViewers,
  onReconnect,
}) {
  const sock = getSocket();
  const handlers = Object.entries({
    "stream:created": onCreated,
    "stream:status_changed": onStatusChanged,
    "stream:renamed": onRenamed,
    "stream:viewers": onViewers,
    connect: onReconnect,
  }).filter(([, handler]) => handler);

  handlers.forEach(([event, handler]) => sock.on(event, handler));
  return () => handlers.forEach(([event, handler]) => sock.off(event, handler));
}

/**
 * Follow one stream, signed in or not. This is also what counts as watching it.
 */
export function watchStream(
  id,
  { onStatusChanged, onRenamed, onViewers, onReconnect },
) {
  const sock = getSocket();
  const watch = () => sock.emit("stream:watch", id);
  const ifThisStream = (handler) => (event) =>
    event.id === id && handler(event);

  if (sock.connected) watch();
  const unsubscribe = subscribeToStreamEvents({
    onStatusChanged: ifThisStream(onStatusChanged),
    onRenamed: ifThisStream(onRenamed),
    onViewers: ifThisStream(onViewers),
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
