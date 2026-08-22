import express from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './core/config/env.js';
import { getDb } from './core/database/db.js';
import { seedDatabase } from './core/database/seed.js';
import authRoutes from './core/auth/authRoutes.js';
import { errorHandler } from './core/common/errorHandler.js';

const app = express();

// Middlewares
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

// Initialize Database & Seed default users if empty
const db = getDb();
const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
if (userCount.count === 0) {
  seedDatabase().catch((err) => console.error('Seed error:', err));
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'Dayflow HRMS',
    module: 'Agent 1 Foundation & Auth',
    timestamp: new Date().toISOString()
  });
});

// Mount Agent 1 Auth Routes
app.use('/api/v1/auth', authRoutes);

// Placeholder mount points for Agent 2 & Agent 3 endpoints
app.use('/api/v1/employee', (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Employee Module endpoints are reserved for Agent 2 implementation.'
  });
});

app.use('/api/v1/admin', (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Admin Module endpoints are reserved for Agent 3 implementation.'
  });
});

// Serve frontend static files if present
const frontendBuild = path.resolve(process.cwd(), 'frontend/dist');
app.use(express.static(frontendBuild));

// Global Error Handler
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(config.port, () => {
    console.log(`==================================================`);
    console.log(`🚀 Dayflow HRMS Backend running on port ${config.port}`);
    console.log(`🔐 Agent 1 (Foundation & Auth) active`);
    console.log(`==================================================`);
  });
}

export default app;
