const express = require('express');
const cors = require('cors');
const { PORT } = require('./backend/core/config/config');
const adminRoutes = require('./backend/admin/adminRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Admin Module Routes (Agent 3 portion)
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Dayflow HRMS Admin API' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error occurred' });
});

// Listen on configured port if run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Dayflow HRMS Admin backend listening at http://localhost:${PORT}`);
  });
}

module.exports = app; // Export for unit tests
