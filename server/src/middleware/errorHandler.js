export const asyncHandler = (fn) => (req, res, next) => Promise.resolve().then(() => fn(req, res, next)).catch(next);

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  let status = err.statusCode || err.status || 500;
  let message = 'Something went wrong. Please try again.';
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    status = 400; message = 'Invalid or missing input.';
  } else if (err.code === 11000) {
    status = 409; message = 'A record with this value already exists.';
  } else if (err.code === 'LIMIT_FILE_SIZE' || status === 413) {
    status = 413; message = 'The submitted file or request is too large.';
  } else if (err.name === 'MulterError') {
    status = 400; message = 'Invalid upload.';
  } else if (status >= 400 && status < 500) {
    message = err.statusCode === 400 || err.statusCode === 403 ? err.message : 'Invalid request.';
  } else {
    // Never log request bodies, auth headers, database connection strings, or personal details.
    console.error('Request failed:', err.name || 'Error', err.code || '', req.method);
    status = 500;
  }
  res.status(status).json({ message });
}
