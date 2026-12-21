export function errorHandler(err, req, res, next) {
  const badInput = err.name === 'ValidationError' || err.name === 'CastError';
  const status = badInput ? 400 : err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : err.message });
}