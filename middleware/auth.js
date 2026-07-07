module.exports = (req, res, next) => {
  const expectedApiKey = process.env.API_KEY;

  if (!expectedApiKey) {
    return next();
  }

  const providedApiKey = req.header('x-api-key') || req.header('authorization')?.replace('Bearer ', '');

  if (!providedApiKey || providedApiKey !== expectedApiKey) {
    return res.status(401).json({ message: 'Invalid or missing API key' });
  }

  next();
};
