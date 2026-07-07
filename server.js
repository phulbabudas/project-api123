const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const requestLogger = require('./middleware/requestLogger');
const authMiddleware = require('./middleware/auth');
const validateTranscript = require('./middleware/validateTranscript');
const errorHandler = require('./middleware/errorHandler');

dotenv.config();

const app = express();
const DEFAULT_PORT = Number(process.env.PORT) || 3000;
const MAX_PORT_ATTEMPTS = 10;

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many requests from this IP, please try again later.'
  }
});

const generateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many AI generation requests, please slow down.'
  }
});

app.disable('x-powered-by');
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);
app.use(generalLimiter);
app.use(authMiddleware);

app.get('/', (req, res) => {
  res.json({
    name: 'AI Transcript API',
    version: '1.0.0',
    status: 'ok',
    endpoints: {
      health: '/health',
      transcripts: '/api/transcripts'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'AI Transcript API is running'
  });
});

app.use('/api/transcripts/generate', generateLimiter);
app.use('/api/transcripts', validateTranscript, require('./routes/transcripts'));

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use(errorHandler);

let currentServer;

const startServer = (port, attempt = 1) => {
  currentServer = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });

  currentServer.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      if (attempt < MAX_PORT_ATTEMPTS) {
        const nextPort = port + 1;
        console.warn(`Port ${port} is already in use. Trying ${nextPort}...`);
        startServer(nextPort, attempt + 1);
        return;
      }

      console.error(`Unable to start server after ${MAX_PORT_ATTEMPTS} attempts.`);
      process.exit(1);
    }

    console.error(error);
    process.exit(1);
  });
};

const shutdown = () => {
  if (currentServer) {
    currentServer.close(() => process.exit(0));
    return;
  }

  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer(DEFAULT_PORT);
