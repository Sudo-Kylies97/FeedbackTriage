import express from 'express';
import { config } from './config/env';
import { corsMiddleware } from './middleware/cors';
import { ErrorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import feedbackRoutes from './routes/feedback';
import statsRoutes from './routes/stats';

const app = express();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(corsMiddleware);
app.use(requestLogger);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: config.api.env,
  });
});

// API Routes
app.use('/api/feedback', feedbackRoutes);
app.use('/api/stats', statsRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    timestamp: new Date().toISOString(),
  });
});

// Error Handler (must be last)
app.use(ErrorHandler.handle);

// Start server
const port = config.api.port;
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
  console.log(`📝 Environment: ${config.api.env}`);
  console.log(`🤖 AI Model: ${config.openai.model}`);
});

export default app;
