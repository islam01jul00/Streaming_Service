const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
console.log("API_BASE_URL:", API_BASE_URL);
const HLS_BASE_URL = import.meta.env.VITE_HLS_URL || "http://localhost:8080";

export const SESSION_EXPIRED_EVENT = "auth:session-expired";

/**
 * Tell the auth provider the API rejected our token. Ignored if that token has
 * already been replaced or cleared, e.g. by another request failing first.
 */
function notifyIfSessionExpired(response, token) {
  if (
    response.status === 401 &&
    token &&
    token === localStorage.getItem("token")
  ) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }
}

/**
 * Fetch all streams
 */
export async function getStreams(page = 1, limit = 10) {
  const token = localStorage.getItem("token");
  const headers = {};

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(
    `${API_BASE_URL}/streams?page=${page}&limit=${limit}`,
    {
      headers,
    },
  );
  notifyIfSessionExpired(response, token);
  if (!response.ok) {
    if (response.status === 401) {
      const error = new Error("You must be logged in to view streams");
      error.status = 401;
      throw error;
    }
    throw new Error("Failed to fetch streams");
  }
  return response.json();
}

/**
 * Fetch a stream by ID. The stream key is only included when the request is
 * made as the owner, so pass `asUser` on pages that need it.
 */
export async function getStreamById(id, { asUser = false } = {}) {
  const token = asUser ? localStorage.getItem("token") : null;
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const response = await fetch(`${API_BASE_URL}/streams/${id}`, { headers });
  notifyIfSessionExpired(response, token);
  if (!response.ok) {
    if (response.status === 401) {
      const error = new Error("You must be logged in to view this stream");
      error.status = 401;
      throw error;
    }
    if (response.status === 404) {
      throw new Error("Stream not found");
    }
    throw new Error("Failed to fetch stream");
  }
  return response.json();
}

/**
 * Fetch a stream by key
 */
export async function getStreamByKey(key) {
  const response = await fetch(`${API_BASE_URL}/streams/key/${key}`);
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Stream not found");
    }
    throw new Error("Failed to fetch stream");
  }
  return response.json();
}

/**
 * Create a new stream
 */
export async function createStream(name) {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/streams`, {
    method: "POST",
    headers,
    body: JSON.stringify({ name }),
  });
  notifyIfSessionExpired(response, token);
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("You must be logged in to create a stream");
    }
    throw new Error("Failed to create stream");
  }
  return response.json();
}

/**
 * Delete a stream by ID
 */
export async function deleteStream(id) {
  const token = localStorage.getItem("token");
  const headers = {};

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/streams/${id}`, {
    method: "DELETE",
    headers,
  });
  notifyIfSessionExpired(response, token);
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("You must be logged in to delete a stream");
    }
    if (response.status === 403) {
      throw new Error("You are not authorized to delete this stream");
    }
    if (response.status === 404) {
      throw new Error("Stream not found");
    }
    if (response.status === 409) {
      throw new Error("Cannot delete a live stream");
    }
    throw new Error("Failed to delete stream");
  }
  return response;
}

/**
 * Get the HLS playback URL for a stream (uses port 8080)
 */
export function getPlaybackUrl(playbackKey) {
  return `${HLS_BASE_URL}/hls/${playbackKey}/master.m3u8`;
}

/**
 * Get the RTMP push URL for a stream
 */
export function getRtmpUrl(streamKey) {
  return `rtmp://${new URL(API_BASE_URL).hostname}/live/${streamKey}`;
}

/**
 * Update user profile
 */
export async function updateUserProfile(data) {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/auth/profile`, {
    method: "PUT",
    headers,
    body: JSON.stringify(data),
  });
  notifyIfSessionExpired(response, token);

  if (!response.ok) {
    throw new Error("Failed to update profile");
  }

  return response.json();
}

export { API_BASE_URL };
