const validateCreateUser = (req, res, next) => {
  const { name, email } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({ message: 'name and email are required' });
  }

  next();
};

const validateTranscript = (req, res, next) => {
  const { title, content } = req.body || {};

  if (req.originalUrl.includes('/generate')) {
    return next();
  }

  if (req.method === 'POST') {
    if (!title || !content) {
      return res.status(400).json({ message: 'title and content are required' });
    }
  }

  next();
};

module.exports = {
  validateCreateUser,
  validateTranscript
};
