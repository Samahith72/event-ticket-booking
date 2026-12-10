const express = require('express');

const app = express();

// Parse JSON request bodies into req.body
app.use(express.json());

module.exports = app;