/**
 * Database initialization script
 * Creates necessary tables for the feedback triage application
 */

const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'feedback_triage',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

const initializeDatabase = async () => {
  try {
    console.log('🔧 Initializing database...');

    // Create feedback table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS feedback (
        id UUID PRIMARY KEY,
        content TEXT NOT NULL,
        user_id VARCHAR(255),
        email VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE INDEX IF NOT EXISTS idx_feedback_user_id ON feedback(user_id);
      CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at);
    `);

    console.log('✅ Feedback table created');

    // Create feedback_analysis table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS feedback_analysis (
        id UUID PRIMARY KEY,
        feedback_id UUID NOT NULL REFERENCES feedback(id) ON DELETE CASCADE,
        summary TEXT NOT NULL,
        sentiment VARCHAR(50) NOT NULL,
        tags JSONB,
        priority VARCHAR(50) NOT NULL,
        recommended_action TEXT NOT NULL,
        confidence DECIMAL(3, 2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(feedback_id)
      );
    `);

    console.log('✅ Feedback analysis table created');

    // Create indexes
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_analysis_priority 
      ON feedback_analysis(priority);
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_analysis_sentiment 
      ON feedback_analysis(sentiment);
    `);

    console.log('✅ Indexes created');
    console.log('🎉 Database initialization complete');

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
};

initializeDatabase();
