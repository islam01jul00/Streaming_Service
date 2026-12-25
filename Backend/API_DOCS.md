# API Documentation

## Base URL

All API endpoints are relative to the base URL of the server (e.g., `http://localhost:8000`).

## Streams

### Create Stream

Create a new live stream.

- **URL**: `/streams`
- **Method**: `POST`
- **Auth Required**: No
- **Request Body**: None
- **Success Response**:
  - **Code**: 201 Created
  - **Content**:
    ```json
    {
      "id": "string",
      "key": "string",
      "playbackKey": "string",
      "status": "string", // "idle" or "live"
      "createdAt": "date-string",
      "updatedAt": "date-string"
    }
    ```

### Get All Streams

Retrieve the signed-in user's streams, live ones first and then newest first.

- **URL**: `/streams`
- **Method**: `GET`
- **Auth Required**: Yes
- **Query Params**:
  - `page` (number, optional): 1 by default.
  - `limit` (number, optional): 10 by default.
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "streams": [
        {
          "id": "string",
          "key": "string",
          "playbackKey": "string",
          "name": "string",
          "status": "string", // "idle" or "live"
          "liveSince": "date-string", // null when idle
          "viewers": 0,
          "createdAt": "date-string",
          "updatedAt": "date-string"
        }
      ],
      "live_stream": {}, // the stream on air, whichever page it is on, or null
      "pagination": {
        "total_items": 0,
        "total_pages": 0,
        "current_page": 1,
        "limit": 10
      },
      "dashboard": {
        "total_streams": 0,
        "live_streams": 0,
        "idle_streams": 0
      }
    }
    ```

### Get Stream by ID

Retrieve a specific stream by its ID.

- **URL**: `/streams/:id`
- **Method**: `GET`
- **Auth Required**: No. `key` is only included when the request carries the owner's token.
- **URL Params**:
  - `id` (string): The unique stream ID.
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "id": "string",
      "key": "string",
      "playbackKey": "string",
      "status": "string",
      "createdAt": "date-string",
      "updatedAt": "date-string"
    }
    ```
- **Error Response**:
  - **Code**: 404 Not Found
  - **Content**: `{ "message": "Stream not found." }`

### Get Stream by Key

Retrieve a specific stream by its key.

- **URL**: `/streams/key/:key`
- **Method**: `GET`
- **Auth Required**: No
- **URL Params**:
  - `key` (string): The unique stream key.
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "id": "string",
      "key": "string",
      "playbackKey": "string",
      "status": "string",
      "createdAt": "date-string",
      "updatedAt": "date-string"
    }
    ```
- **Error Response**:
  - **Code**: 404 Not Found
  - **Content**: `{ "message": "Stream not found." }`

### Delete Stream

Delete a stream.

- **URL**: `/streams/:id`
- **Method**: `DELETE`
- **Auth Required**: No
- **URL Params**:
  - `id` (string): The unique stream ID.
- **Success Response**:
  - **Code**: 200 OK
- **Error Response**:
  - **Code**: 404 Not Found
  - **Code**: 409 Conflict (if stream is not IDLE)

### Rename Stream

- **URL**: `/streams/:id`
- **Method**: `PATCH`
- **Auth Required**: Yes, as the owner
- **Request Body**: `{ "name": "string" }`, 1 to 100 characters
- **Success Response**:
  - **Code**: 200 OK
  - **Content**: the stream
- **Error Response**:
  - **Code**: 400 Bad Request (`INVALID_NAME`)
  - **Code**: 403 Forbidden (not the owner)
  - **Code**: 404 Not Found

### Reset Stream Key

Replace the stream key. The old key stops working right away; the ID and playback key stay the same.

- **URL**: `/streams/:id/reset-key`
- **Method**: `POST`
- **Auth Required**: Yes, as the owner
- **Success Response**:
  - **Code**: 200 OK
  - **Content**: the stream, with its new `key`
- **Error Response**:
  - **Code**: 403 Forbidden (not the owner)
  - **Code**: 404 Not Found
  - **Code**: 409 Conflict (`STREAM_LIVE`, the stream is live)

### Live Fields

Streams returned by the endpoints above, except when creating one or fetching by key, also include:

- `liveSince` (date string or null): when the current broadcast started.
- `viewers` (number): how many connections have the stream open, not counting the owner's.

### Error Codes

Errors the frontend shows translated messages for carry a `code` beside `message`: `EMAIL_TAKEN`, `USERNAME_TAKEN`, `INVALID_CREDENTIALS`, `INVALID_NAME`, `STREAM_LIVE`.

## Internal Hooks (Nginx)

These endpoints are used by the Nginx RTMP module to notify the backend of stream status changes.

Both require a `secret` query parameter matching the backend's `HOOKS_SECRET`, and return 403 without it. Set the same `HOOKS_SECRET` on the ingest container.

### On Publish

Called when a broadcaster starts publishing to a stream.

- **URL**: `/hooks/on-publish`
- **Method**: `POST`
- **Content-Type**: `application/x-www-form-urlencoded`
- **Request Body**:
  - `name` (string): The stream key.
- **Success Response**:
  - **Code**: 200 OK

### On Publish Done

Called when a broadcaster stops publishing.

- **URL**: `/hooks/on-publish-done`
- **Method**: `POST`
- **Content-Type**: `application/x-www-form-urlencoded`
- **Request Body**:
  - `name` (string): The stream key.
- **Success Response**:
  - **Code**: 200 OK

## Player

### Web Player

Returns an HTML page with a video player for the specified stream.

- **URL**: `/player/:key`
- **Method**: `GET`
- **URL Params**:
  - `key` (string): The playback key (not the stream key).
- **Query Params**:
  - `lang` (string, optional): `ar` (default) or `en`.
- **Success Response**:
  - **Code**: 200 OK
  - **Content**: HTML content

## Socket.io Events

The server uses Socket.io for real-time updates. Events never include the stream key.

- **Owners** connect with `auth: { token }` and receive events for their own streams.
- **Viewers** need no token. They emit `stream:watch` with a stream id to receive its status changes, and `stream:unwatch` to stop.

### Events Emitted

#### `stream:created`

Sent to the owner when a stream is created.

- **Payload**: the stream, without `key`.

#### `stream:status_changed`

Sent to the owner and to everyone watching the stream when it goes live or idle.

- **Payload**:
  ```json
  {
    "id": "string",
    "name": "string",
    "status": "string", // "live" or "idle"
    "liveSince": "date-string", // null when idle
    "updatedAt": "date-string"
  }
  ```

#### `stream:renamed`

Sent to the owner and to everyone watching the stream.

- **Payload**: `{ "id": "string", "name": "string", "updatedAt": "date-string" }`

#### `stream:viewers`

Sent to the owner and to everyone watching the stream when the number of viewers changes.

- **Payload**: `{ "id": "string", "viewers": 0 }`

## Watch link previews

`GET /share/:id`

The web app's page with the stream's name in its title and preview tags, for chat apps that show previews of links. It exists only when `WEB_URL`, the address of the web app, is set.

The web server in front of the app must send these pages to this server. In nginx:

```nginx
location /share/ {
    proxy_pass http://localhost:8000;
}
```

Without this, watch links still work and show a general preview.
