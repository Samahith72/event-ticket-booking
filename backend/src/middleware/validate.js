const AppError = require('../utils/AppError');

/**
 * Validates req.body against a Zod schema.
 * On success req.body is replaced with the cleaned data: unknown fields such as
 * "role" are dropped, and only plain strings get through, which blocks
 * MongoDB operator injection like { "email": { "$ne": null } }.
 */
function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError(400, 'Validation failed', details));
    }

    req.body = result.data;
    next();
  };
}

module.exports = { validateBody };