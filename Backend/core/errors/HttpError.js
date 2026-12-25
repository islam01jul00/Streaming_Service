class HttpError extends Error {
  constructor(statusCode, message, code) {
    super(message);
    this.statusCode = statusCode;
    // Stable identifier the frontend uses to show a translated message
    this.code = code;
  }
}

module.exports = HttpError;
