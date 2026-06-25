const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

// Helper to sign JWT token
const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || 'apex_task_portal_secret_key_2026';
  return jwt.sign(
    { id: user.id, username: user.username },
    secret,
    { expiresIn: '7d' } // token active for 7 days
  );
};

// POST /api/auth/register - Register a new user
router.post('/register', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const errors = {};

    // Basic Input Validations
    if (!username || typeof username !== 'string') {
      errors.username = 'Username is required.';
    } else if (username.trim().length < 3 || username.trim().length > 20) {
      errors.username = 'Username must be between 3 and 20 characters.';
    }

    if (!password || typeof password !== 'string') {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const cleanUsername = username.trim();

    // Check if user already exists
    const existingUser = await db.getUserByUsername(cleanUsername);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Registration failed',
        errors: { username: 'Username is already taken.' }
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user in database
    const newUser = await db.createUser({
      username: cleanUsername,
      password: hashedPassword
    });

    // Generate session JWT
    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      dbMode: db.getDbMode(),
      message: 'Account registered successfully!',
      data: {
        token,
        user: {
          id: newUser.id,
          username: newUser.username
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login - User Login
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required.'
      });
    }

    // Retrieve user
    const user = await db.getUserByUsername(username.trim());
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.'
      });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.'
      });
    }

    // Generate token
    const token = generateToken(user);

    res.json({
      success: true,
      dbMode: db.getDbMode(),
      message: 'Logged in successfully!',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me - Get current user profile
router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    res.json({
      success: true,
      dbMode: db.getDbMode(),
      data: {
        user: req.user
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
