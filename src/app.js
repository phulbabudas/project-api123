const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const requestLogger = require('./middleware/logger.middleware');
const apiLogMiddleware = require('./middleware/apiLog.middleware');
const authMiddleware = require('./middleware/auth.middleware');
const { validateTranscript } = require('./middleware/validation.middleware');
const errorMiddleware = require('./middleware/error.middleware');
const userRoutes = require('./routes/user.routes');

dotenv.config();

const app = express();

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests from this IP, please try again later.' }
});

app.disable('x-powered-by');
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(requestLogger);
app.use(apiLogMiddleware);
app.use(generalLimiter);
app.use(authMiddleware);

app.get('/', (req, res) => {
  res.json({
    name: 'AI Transcript API',
    status: 'ok',
    version: '1.0.0'
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'AI Transcript API is running'
  });
});

app.get('/transcribe', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'transcribe.html'));
});

app.use('/api/users', userRoutes);
app.use('/api/transcripts', require('./routes/transcript.routes'));

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use(errorMiddleware);

module.exports = app;
