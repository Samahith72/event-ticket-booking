const express = require('express');
const { isDBConnected } = require('./config/db');

const app = express();

// Parse JSON request bodies into req.body
app.use(express.json());

// Liveness check: also reports whether MongoDB is reachable
app.get('/api/health', (req, res) => {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', database: 'down' });
  }
  res.json({ status: 'ok', database: 'up' });
});

module.exports = app;