module.exports = (req, res, next) => {
  const apiKey = process.env.API_KEY;

  if (!apiKey) {
    return next();
  }

  const providedKey = req.header('x-api-key');
  if (!providedKey || providedKey !== apiKey) {
    return res.status(401).json({ message: 'Invalid or missing API key' });
  }

  next();
};
