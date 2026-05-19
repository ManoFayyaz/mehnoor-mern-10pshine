require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pinoHttp = require('pino-http');
const session = require('express-session');
const passport = require('./config/passport');
const logger = require('./config/logger');
const { errorHandler } = require('./middleware/errorHandler');
const rateLimitMiddleware = require('./config/rateLimit');
const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes');
const oauthRoutes = require('./routes/oauthRoutes');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(pinoHttp({ logger }));
app.use(session({
  secret: process.env.JWT_SECRET,
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.initialize());
app.use(passport.session());
app.use(rateLimitMiddleware);

app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/oauth', oauthRoutes);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

module.exports = app;


// require('dotenv').config();
// const express = require('express');
// const cors = require('cors');
// const pinoHttp = require('pino-http');
// const logger = require('./config/logger');
// const { errorHandler } = require('./middleware/errorHandler');
// const rateLimitMiddleware = require('./config/rateLimit');
// const authRoutes = require('./routes/authRoutes');
// const noteRoutes = require('./routes/noteRoutes');

// const app = express();

// app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
// app.use(express.json());
// app.use(pinoHttp({ logger }));
// app.use(rateLimitMiddleware);

// app.use('/api/auth', authRoutes);
// app.use('/api/notes', noteRoutes);

// app.get('/api/health', (req, res) => {
//   res.json({ success: true, message: 'Server is running' });
// });

// app.use((req, res) => {
//   res.status(404).json({ success: false, message: 'Route not found' });
// });

// app.use(errorHandler);

// module.exports = app;

