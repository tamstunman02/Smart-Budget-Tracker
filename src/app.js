const express = require('express');
const cors = require('cors');
const path = require('path');
const transactionRoutes = require('./routes/transactionRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (Frontend dashboard)
app.use(express.static(path.join(__dirname, 'public')));

// Mount API routes
app.use('/api/transactions', transactionRoutes);

// Fallback for SPA routing or index.html if needed (not strictly required for single file UI)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

module.exports = app;
