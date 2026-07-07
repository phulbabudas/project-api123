module.exports = (req, res, next) => {
  const { title, content } = req.body || {};

  if (req.originalUrl.includes('/generate')) {
    return next();
  }

  if (req.method === 'POST') {
    if (!title || !content) {
      return res.status(400).json({ message: 'title and content are required' });
    }
  }

  if (req.method === 'PUT' && req.body && Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: 'At least one field is required for update' });
  }

  next();
};
