const express = require('express');

const app = express();

// Parse JSON request bodies into req.body
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

module.exports = app;