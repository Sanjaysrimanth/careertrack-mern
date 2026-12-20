export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  let statusCode = res.statusCode >= 400 ? res.statusCode : 500;
  let message = error.message || 'An unexpected server error occurred.';
  let details;

  if (error.name === 'ValidationError') {
    statusCode = 400;
    details = Object.values(error.errors).map((item) => item.message);
    message = 'Please check the submitted fields.';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'One of the supplied values has an invalid format.';
  } else if (error.name === 'SyntaxError' && 'body' in error) {
    statusCode = 400;
    message = 'Request body contains invalid JSON.';
  }

  if (statusCode >= 500) {
    console.error(error);
    message = process.env.NODE_ENV === 'production' ? 'Internal server error.' : message;
  }

  res.status(statusCode).json({ message, ...(details ? { details } : {}) });
}
