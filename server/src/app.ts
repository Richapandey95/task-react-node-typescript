import express from 'express';
import cors from 'cors';
import studentRoutes from './routes/studentRoutes';

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api', studentRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'SecureEdu API running',
    encryption: '2-Level AES (Frontend Level-1 + Backend Level-2)',
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

export default app;
