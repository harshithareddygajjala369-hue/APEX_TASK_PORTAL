// Server-side validation middleware for task requests
const validateTask = (req, res, next) => {
  const { title, description, status, deadline } = req.body;
  const errors = {};

  // Title Validation
  if (!title || typeof title !== 'string') {
    errors.title = 'Title is required and must be a string.';
  } else {
    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3) {
      errors.title = 'Title must be at least 3 characters long.';
    } else if (trimmedTitle.length > 100) {
      errors.title = 'Title must not exceed 100 characters.';
    }
  }

  // Status Validation
  if (status !== undefined) {
    const validStatuses = ['Pending', 'In Progress', 'Completed'];
    if (!validStatuses.includes(status)) {
      errors.status = `Status must be one of: ${validStatuses.join(', ')}`;
    }
  }

  // Description Validation
  if (description !== undefined && typeof description === 'string') {
    if (description.length > 1000) {
      errors.description = 'Description must not exceed 1000 characters.';
    }
  }

  // Deadline Validation
  if (deadline) {
    const timestamp = Date.parse(deadline);
    if (isNaN(timestamp)) {
      errors.deadline = 'Deadline must be a valid date/time value.';
    }
  }

  // Check if errors exist
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  // Pass sanitized values to request object
  req.sanitizedBody = {
    title: title.trim(),
    description: description ? description.trim() : '',
    status: status || 'Pending',
    deadline: deadline || null
  };

  next();
};

module.exports = {
  validateTask
};
