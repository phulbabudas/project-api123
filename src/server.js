const app = require('./app');
const { initializeDatabase } = require('./services/db.service');
const PORT = Number(process.env.PORT) || 3000;

const startServer = (port, attempt = 1) => {
  const server = app.listen(port, async () => {
    console.log(`Server running on http://localhost:${port}`);
    await initializeDatabase();
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE' && attempt < 10) {
      const nextPort = port + 1;
      console.warn(`Port ${port} is already in use. Trying ${nextPort}...`);
      server.close(() => startServer(nextPort, attempt + 1));
      return;
    }

    console.error(error);
    process.exit(1);
  });
};

startServer(PORT);
