# Backend API Documentation

## Authentication

Currently, the API has no authentication. Consider adding JWT or OAuth2 for production.

## Response Format

All endpoints return responses in this format:

```json
{
  "success": true,
  "data": {},
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Endpoints

### POST /api/feedback

Submit feedback for analysis.

**Request:**
```json
{
  "content": "User feedback text (10-5000 characters)",
  "email": "optional@email.com",
  "userId": "optional-user-id"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "feedback": {
      "id": "uuid",
      "content": "...",
      "userId": "...",
      "email": "...",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "analysis": {
      "id": "uuid",
      "feedbackId": "uuid",
      "summary": "Brief summary",
      "sentiment": "positive|negative|neutral|mixed",
      "tags": ["tag1", "tag2"],
      "priority": "low|medium|high|critical",
      "recommendedAction": "Action to take",
      "confidence": 0.95,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### GET /api/feedback

Get paginated list of feedback.

**Query Parameters:**
- `limit`: Number of items per page (1-100, default 20)
- `offset`: Number of items to skip (default 0)

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "feedback": { ... },
        "analysis": { ... }
      }
    ],
    "limit": 20,
    "offset": 0
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### GET /api/feedback/:id

Get specific feedback with analysis.

**Response:** Single feedback object with analysis

### GET /api/feedback/priority/high

Get all critical/high priority feedback.

**Response:** Array of feedback items sorted by priority

### GET /api/stats

Get feedback statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 100,
    "bySentiment": {
      "positive": 40,
      "negative": 20,
      "neutral": 30,
      "mixed": 10
    },
    "byPriority": {
      "critical": 5,
      "high": 15,
      "medium": 50,
      "low": 30
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Error Handling

Errors are returned with appropriate HTTP status codes:

- `400`: Bad Request (validation error)
- `404`: Not Found
- `500`: Server Error

Error response:
```json
{
  "success": false,
  "error": "Error message",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Rate Limiting

Recommended rate limits for production:
- 100 requests per minute per IP
- 10 feedback submissions per minute per user
- Per-user limits to prevent abuse

## CORS

Configure CORS origins in environment:
```
CORS_ORIGIN=https://yourdomain.com
```
