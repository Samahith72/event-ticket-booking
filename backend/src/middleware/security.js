const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const AppError = require('../utils/AppError');

const FIFTEEN_MINUTES = 15 * 60 * 1000;

/** Secure HTTP headers (e.g. X-Content-Type-Options, Content-Security-Policy). */
const securityHeaders = helmet();

/** Only the React app may call this API from a browser. */
const corsPolicy = cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' });

/**
 * Limits login/register attempts per IP to slow down password guessing.
 * Skipped in tests, where many requests come from the same "IP" on purpose.
 */
const authRateLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (req, res, next) => {
    next(new AppError(429, 'Too many attempts, please try again in 15 minutes'));
  },
});

module.exports = { securityHeaders, corsPolicy, authRateLimit };