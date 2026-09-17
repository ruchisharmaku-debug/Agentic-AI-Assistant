export function validateResearchQuery(req, res, next) {
  const { query } = req.body;

  if (!query || typeof query !== "string" || !query.trim()) {
    return res.status(400).json({
      success: false,
      error: "Valid query string is required in request body.",
    });
  }

  req.body.query = query.trim();
  next();
}