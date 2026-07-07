const { randomUUID } = require('crypto');

module.exports = (req, res, next) => {
  req.requestId = randomUUID();
  res.setHeader('x-request-id', req.requestId);
  console.log(`[${req.requestId}] ${req.method} ${req.originalUrl}`);
  next();
};
