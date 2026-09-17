export function errorHandler(err, req, res, next) {
  console.error("[Global Error]:", err.message || err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(err.status || 500).json({
    success: false,
    error: err.message || "Internal Server Error",
  });
}