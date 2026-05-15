# Deployment Guide

## Development

```bash
npm run dev
```

## Production Build

```bash
npm run build
npm start
```

## Environment Variables

Required for production:
- `DATABASE_URL`: PostgreSQL connection string
- `OPENAI_API_KEY`: Your OpenAI API key
- `NODE_ENV`: Set to 'production'
- `PORT`: Port number (default 3001)
- `CORS_ORIGIN`: Allowed origin for CORS

## Docker Deployment

```bash
docker build -t feedback-triage-backend .
docker run -e DATABASE_URL=postgresql://... -e OPENAI_API_KEY=... -p 3001:3001 feedback-triage-backend
```

## Scaling Considerations

### Database
- Use connection pooling with PgBouncer
- Set up read replicas for scale
- Implement database backups

### API
- Use a reverse proxy (nginx)
- Implement rate limiting
- Add caching layer (Redis)
- Use process manager (PM2)

### AI Processing
- Queue feedback for batch processing
- Implement retry logic for rate limits
- Cache AI responses when appropriate

## Monitoring

- Use Application Performance Monitoring (APM)
- Set up error tracking with Sentry
- Monitor API response times
- Track AI API usage and costs
