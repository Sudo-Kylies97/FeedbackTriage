# AI-Powered Feedback Triage

A production-minded full-stack application that ingests user feedback, analyzes it with AI, and provides structured insights for product teams.

## 📋 Architecture

The application demonstrates clear separation of concerns:

- **Data Access Layer**: PostgreSQL database with Typescript models
- **Business Logic Layer**: Express.js API with OpenAI integration
- **Presentation Layer**: React UI with Zustand state management

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+ (or Docker)
- OpenAI API key (optional - app works with mock analysis)
- npm or yarn

### Option 1: Docker Compose (Recommended)

Starts everything in containers: database, backend, and frontend.

```bash
docker-compose up
```

Services will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- Database: localhost:5432

The database will automatically initialize on first startup.

### Option 2: Local Development

1. **Install dependencies**

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

2. **Start PostgreSQL (using Docker)**

```bash
docker-compose up postgres
```

3. **Configure environment**

```bash
cd backend
cp .env.example .env
# OPENAI_API_KEY is optional
```

4. **Initialize database**

```bash
npm run db:migrate
```

5. **Run the application**

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

### Docker Compose Configuration

The `docker-compose.yml` includes:
- **postgres**: PostgreSQL 16 database
- **backend**: Express.js API server (ports 3001)
- **frontend**: React UI served via Vite (port 3000)

To use your OpenAI API key with Docker, set it before running:

```bash
export OPENAI_API_KEY=sk_test_your_key_here
docker-compose up
```

Or add it to a `.env` file in the project root:

```bash
OPENAI_API_KEY=sk_test_your_key_here
docker-compose up
```

**Development with Docker**

The docker-compose setup includes volume mounts for live code reloading:
- Backend: `./backend/src` → hot reload with tsx
- Frontend: `./frontend/src` and `./frontend/index.html` → Vite dev mode

To rebuild images after dependency changes:

```bash
docker-compose down
docker-compose up --build
```

To view logs:

```bash
docker-compose logs backend    # Backend logs
docker-compose logs frontend   # Frontend logs
docker-compose logs postgres   # Database logs
```

## 📦 Project Structure

```
ai-feedback-triage/
├── backend/
│   ├── src/
│   │   ├── config/              # Configuration management
│   │   ├── db/                  # Database connection
│   │   ├── models/              # Data models
│   │   ├── services/            # Business logic
│   │   ├── routes/              # API endpoints
│   │   ├── middleware/          # Express middleware
│   │   └── server.ts            # Server entry point
│   ├── scripts/
│   │   └── migrate.js           # Database initialization
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── services/            # API client
│   │   ├── hooks/               # Custom React hooks
│   │   ├── store/               # Zustand store
│   │   ├── styles/              # CSS styles
│   │   ├── App.tsx              # Root component
│   │   └── main.tsx             # Entry point
│   └── package.json
├── shared/
│   └── types.ts                 # Shared TypeScript types
├── docker-compose.yml           # Docker configuration
└── README.md
```

## 🔌 API Endpoints

### Feedback
- `POST /api/feedback` - Submit and analyze feedback
- `GET /api/feedback` - List all feedback with pagination
- `GET /api/feedback/:id` - Get specific feedback with analysis
- `GET /api/feedback/priority/high` - Get high-priority feedback

### Statistics
- `GET /api/stats` - Get feedback statistics and insights

## 🤖 AI Analysis Features

The system analyzes each feedback submission and provides:

- **Summary**: Concise overview of the feedback
- **Sentiment**: Classification (positive, negative, neutral, mixed)
- **Tags**: Auto-generated categorization
- **Priority**: Assessment (low, medium, high, critical)
- **Recommended Action**: Suggested next step
- **Confidence**: Score indicating analysis certainty

## 🏗️ Production Considerations

### Architecture Decisions

1. **Express.js**: Lightweight and flexible for API development
2. **PostgreSQL**: Reliable ACID compliance and strong TypeScript support
3. **OpenAI API**: State-of-the-art language understanding
4. **Zustand**: Minimal React state management with zero boilerplate
5. **Vite**: Fast development and optimized builds

### Scaling

- **Database**: Add connection pooling, replicas, and read replicas for scale
- **API**: Implement caching, rate limiting, and queue processing
- **Frontend**: Edge deployment, CDN for static assets
- **AI**: Batch processing for high-volume feedback, implement queuing

### Security

- Add authentication/authorization (JWT tokens)
- Implement CORS properly for production domains
- Add request validation and sanitization
- Use environment variables for sensitive data
- Add HTTPS and secure headers
- Implement audit logging

### Monitoring

- Add application metrics collection
- Implement error tracking (Sentry, etc.)
- Log API requests and AI analysis results
- Monitor database performance
- Set up alerts for critical errors

## 🧪 Testing

```bash
# Backend
cd backend
npm run test

# Frontend
cd frontend
npm run lint
npm run type-check
```

## 📝 Development Workflow

1. Create feature branch
2. Implement changes with TypeScript
3. Test locally
4. Commit with clear messages
5. Create pull request

## 🐛 Troubleshooting

### Database connection fails
- Check PostgreSQL is running: `docker-compose logs postgres`
- Verify DATABASE_URL in .env

### OpenAI API errors
- Verify OPENAI_API_KEY is set correctly
- Check account has available credits
- Ensure gpt-4-turbo-preview model is available in your region

### Frontend can't reach API
- Verify backend running on port 3001
- Check CORS settings in .env
- Verify proxy configuration in vite.config.ts

## 📄 License

MIT License - see LICENSE file for details

## 👥 Contributing

1. Follow the existing code style
2. Add tests for new features
3. Update documentation as needed
4. Create descriptive commit messages

---

Built with ❤️ using TypeScript, React, Express, and OpenAI
