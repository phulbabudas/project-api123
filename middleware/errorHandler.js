module.exports = (err, req, res, next) => {
  console.error(`[${req.requestId || 'unknown'}] ${err.stack || err.message}`);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    requestId: req.requestId
  });
};
