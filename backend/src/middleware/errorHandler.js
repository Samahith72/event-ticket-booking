const AppError = require('../utils/AppError');

/** Any request that didn't match a route ends up here. */
function notFound(req, res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Central error handler: every error becomes { error: { message, details? } }.
 * Express recognises an error handler by its 4 parameters, so `next` must stay.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Body sent with Content-Type: application/json but not valid JSON
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Request body is not valid JSON' } });
  }

  if (err instanceof AppError) {
    const error = { message: err.message };
    if (err.details) error.details = err.details;
    return res.status(err.statusCode).json({ error });
  }

  // Unexpected bug: log it, but never leak internals to the client
  console.error(err);
  return res.status(500).json({ error: { message: 'Something went wrong' } });
}

module.exports = { notFound, errorHandler };