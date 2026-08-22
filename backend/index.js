const express = require('express');
const cors = require('cors');
require('dotenv').config();

const employeeRoutes = require('./employee/employeeRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Placeholder for Agent 1's Authentication Middleware
// app.use('/api/v1', authMiddleware);

app.use('/api/v1/employee', employeeRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
