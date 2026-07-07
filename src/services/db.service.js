const { pool, testConnection } = require('../config/database');

const initializeDatabase = async () => {
  try {
    await testConnection();
    console.log('PostgreSQL connected successfully');
  } catch (error) {
    console.error('PostgreSQL connection error:', error.message);
  }
};

const query = async (text, params = []) => {
  const client = await pool.connect();
  try {
    return await client.query(text, params);
  } finally {
    client.release();
  }
};

module.exports = {
  initializeDatabase,
  query
};
