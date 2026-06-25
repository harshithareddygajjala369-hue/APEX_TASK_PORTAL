// Centralized Express Error Handling Middleware
const errorHandler = (err, req, res, next) => {
  console.error('[Error Handler] Caught exception:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'An unexpected error occurred on the server';

  res.status(statusCode).json({
    success: false,
    message: message,
    // Only return stack trace in development
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

module.exports = errorHandler;
