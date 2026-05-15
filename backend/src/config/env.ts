import * as dotenv from 'dotenv';

dotenv.config();

export const config = {
  database: {
    connectionString: process.env.DATABASE_URL,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    database: process.env.DB_NAME || 'feedback_triage',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  },
  api: {
    port: parseInt(process.env.PORT || '3001', 10),
    env: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};

// Log if OpenAI API key is not configured
if (!process.env.OPENAI_API_KEY) {
  console.info('⚠️  OPENAI_API_KEY not configured - using mock analysis mode');
}
