const { query } = require('../services/db.service');

(async () => {
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS "API_Logs" (
        id SERIAL PRIMARY KEY,
        request_id VARCHAR(255),
        method VARCHAR(20),
        url TEXT,
        status_code INTEGER,
        ip_address VARCHAR(255),
        user_agent TEXT,
        duration_ms INTEGER,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log('API_Logs table ready');
  } catch (error) {
    console.error('Failed to create API_Logs table:', error.message);
    process.exit(1);
  }
})();
