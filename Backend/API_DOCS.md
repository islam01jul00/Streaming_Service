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

Retrieve a list of all streams.

- **URL**: `/streams`
- **Method**: `GET`
- **Auth Required**: No
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    [
      {
        "id": "string",
        "key": "string",
        "playbackKey": "string",
        "status": "string", // "idle" or "live"
        "createdAt": "date-string",
        "updatedAt": "date-string"
      }
    ]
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
- **Success Response**:
  - **Code**: 200 OK
  - **Content**: HTML content

## Socket.io Events

The server uses Socket.io for real-time updates.

### Events Emitted

Events go to every connected client, so they never include the stream key.

#### `stream:created`

Emitted when a new stream is successfully created.

- **Payload**:
  ```json
  {
    "id": "string",
    "playbackKey": "string",
    "status": "string", // "idle" or "live"
    "updatedAt": "date-string",
    "createdAt": "date-string"
  }
  ```

#### `stream:status_changed`

Emitted when a stream's status changes (e.g., from IDLE to LIVE or vice-versa).

- **Payload**:
  ```json
  {
    "id": "string",
    "playbackKey": "string",
    "status": "string", // "live" or "idle"
    "updatedAt": "date-string",
    "createdAt": "date-string"
  }
  ```
