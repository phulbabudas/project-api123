const { query } = require('../services/db.service');

const apiLogMiddleware = (req, res, next) => {
  const startedAt = Date.now();
  const requestId = req.requestId || 'unknown';

  res.on('finish', async () => {
    try {
      const duration = Date.now() - startedAt;
      const method = req.method || 'UNKNOWN';
      const url = req.originalUrl || req.url || '/';
      const statusCode = res.statusCode || 500;
      const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
      const userAgent = req.headers['user-agent'] || 'unknown';

      await query(
        `INSERT INTO "API_Logs" (request_id, method, url, status_code, ip_address, user_agent, duration_ms, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
        [requestId, method, url, statusCode, ip, userAgent, duration]
      );
    } catch (error) {
      console.error('Failed to store API log:', error.message);
    }
  });

  next();
};

module.exports = apiLogMiddleware;
