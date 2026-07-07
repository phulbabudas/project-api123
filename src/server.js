const { exec } = require('child_process');
const app = require('./app');
const { initializeDatabase } = require('./services/db.service');
const PORT = Number(process.env.PORT) || 3000;

const releasePort = (port) => {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') {
      resolve();
      return;
    }

    exec(`powershell -NoProfile -Command "$proc = Get-NetTCPConnection -LocalPort ${port} -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique; if ($proc) { Stop-Process -Id $proc -Force -ErrorAction SilentlyContinue }"`, (error) => {
      if (error) {
        console.warn(`Could not free port ${port}: ${error.message}`);
      }
      resolve();
    });
  });
};

const startServer = async (port, attempt = 1) => {
  const server = app.listen(port, async () => {
    console.log(`Server running on http://localhost:${port}`);
    await initializeDatabase();
  });

  server.on('error', async (error) => {
    if (error.code === 'EADDRINUSE' && attempt < 2) {
      console.warn(`Port ${port} is already in use. Trying to free it...`);
      await releasePort(port);
      setTimeout(() => startServer(port, attempt + 1), 1000);
      return;
    }

    console.error(error);
    process.exit(1);
  });
};

startServer(PORT);
