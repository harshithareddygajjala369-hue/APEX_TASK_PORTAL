const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./config/db');
const tasksRouter = require('./routes/tasks');
const authRouter = require('./routes/auth');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // Parse JSON requests

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'UP',
    databaseMode: db.getDbMode(),
    timestamp: new Date()
  });
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/tasks', tasksRouter);

// Centralized error handling middleware (must be registered last)
app.use(errorHandler);

// Initialize DB and start server
async function startServer() {
  await db.initDb();

  const port = Number(process.env.PORT) || 5000;

  app.listen(port, () => {
    console.log(`==================================================`);
    console.log(`  Apex Task Portal Backend is running on port ${port}`);
    console.log(`  API Base URL: http://localhost:${port}/api`);
    console.log(`  Database Mode: ${db.getDbMode().toUpperCase()}`);
    console.log(`==================================================`);
  }).on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Stop the existing process or choose a different PORT.`);
    } else {
      console.error('Failed to start backend server:', error.message);
    }
    process.exit(1);
  });
}

startServer();
