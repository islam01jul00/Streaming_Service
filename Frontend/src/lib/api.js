import { readStored } from "@/lib/storage";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";
const HLS_BASE_URL = import.meta.env.VITE_HLS_URL || "http://localhost:8080";

export const SESSION_EXPIRED_EVENT = "auth:session-expired";

/**
 * Tell the auth provider the API rejected our token. Ignored if that token has
 * already been replaced or cleared, e.g. by another request failing first.
 */
function notifyIfSessionExpired(response, token) {
  if (response.status === 401 && token && token === readStored("token")) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }
}

/**
 * Call the API and return its JSON, if any. A failure throws an error with the
 * response's `status` and `code`; both are missing if there was no response.
 * Pass `anonymous` to leave out the token.
 */
async function request(path, { method = "GET", body, anonymous = false } = {}) {
  const token = anonymous ? null : readStored("token");
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  notifyIfSessionExpired(response, token);

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message ?? `Request failed: ${path}`);
    error.status = response.status;
    error.code = data?.code;
    throw error;
  }
  return data;
}

/**
 * Sign in or create an account. Both return the token and the user.
 */
export const signIn = (credentials) =>
  request("/auth/login", {
    method: "POST",
    body: credentials,
    anonymous: true,
  });

export const signUp = (details) =>
  request("/auth/signup", { method: "POST", body: details, anonymous: true });

export const updateUserProfile = (profile) =>
  request("/auth/profile", { method: "PUT", body: profile });

export const getStreams = (page = 1, limit = 10) =>
  request(`/streams?page=${page}&limit=${limit}`);

/**
 * Fetch a stream by ID. The stream key is only included when the request is
 * made as the owner, so pass `asUser` on pages that need it.
 */
export const getStreamById = (id, { asUser = false } = {}) =>
  request(`/streams/${id}`, { anonymous: !asUser });

export const createStream = (name) =>
  request("/streams", { method: "POST", body: { name } });

export const renameStream = (id, name) =>
  request(`/streams/${id}`, { method: "PATCH", body: { name } });

/**
 * Replace the stream key. Fails with status 409 while the stream is live.
 */
export const resetStreamKey = (id) =>
  request(`/streams/${id}/reset-key`, { method: "POST" });

/**
 * Fails with status 409 while the stream is live.
 */
export const deleteStream = (id) =>
  request(`/streams/${id}`, { method: "DELETE" });

/**
 * Get the HLS playback URL for a stream (uses port 8080)
 */
export function getPlaybackUrl(playbackKey) {
  return `${HLS_BASE_URL}/hls/${playbackKey}/master.m3u8`;
}

/**
 * Get the RTMP server address, which OBS asks for separately from the key
 */
export function getRtmpServer() {
  return `rtmp://${new URL(API_BASE_URL).hostname}/live`;
}

/**
 * Get the whole RTMP address, key included, for software that takes only one
 */
export function getRtmpUrl(streamKey) {
  return `${getRtmpServer()}/${streamKey}`;
}

/**
 * Get the page that shows only the video
 */
export function getPlayerUrl(playbackKey, language) {
  return `${API_BASE_URL}/player/${playbackKey}?lang=${language}`;
}

/**
 * Get the link viewers open
 */
export function getWatchUrl(id) {
  return `${window.location.origin}/share/${id}`;
}
