const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./database');
const corsOptions = require('./src/corsOptions/corsOptions');
const authRoutes = require('./src/routes/auth');
const profileRoutes = require('./src/routes/profileroute');
const foodRoutes = require('./src/routes/foodroute');

const app = express();
app.use(cors(corsOptions));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', profileRoutes);
app.use('/api', foodRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Start Server
const PORT = process.env.PORT || 5000;
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server failed to start:", error.message);
    process.exit(1);
  }
};

startServer();