const express = require('express');
const { isDBConnected } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const { securityHeaders, corsPolicy, authRateLimit } = require('./middleware/security');

const app = express();
app.use(securityHeaders);
app.use(corsPolicy);

// Parse JSON request bodies into req.body
app.use(express.json());

// Liveness check: also reports whether MongoDB is reachable
app.get('/api/health', (req, res) => {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', database: 'down' });
  }
  res.json({ status: 'ok', database: 'up' });
});
app.use('/api/auth', authRateLimit, authRoutes);
app.use(notFound);
app.use(errorHandler);
module.exports = app;