/**
 * An expected error with an HTTP status code, thrown on purpose by our code
 * (e.g. 404 not found, 409 duplicate). The error handler turns it into JSON.
 */
class AppError extends Error {
    constructor(statusCode, message, details) {
      super(message);
      this.name = 'AppError';
      this.statusCode = statusCode;
      this.details = details;
    }
  }
  
  module.exports = AppError;