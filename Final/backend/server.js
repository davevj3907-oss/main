import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import carbonRoutes from './routes/carbonRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import challengeRoutes from './routes/challengeRoutes.js';
import governanceRoutes from './routes/governanceRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/carbon', carbonRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/challenges', challengeRoutes);
app.use('/api/v1/governance', governanceRoutes);
app.use('/api/v1/reports', reportRoutes);

// Basic health check
app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'success', message: 'EcoSphere API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on the server' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
