# Testing Guide

This document explains how to run tests for the AI Feedback Triage application.

## Prerequisites

All dependencies should be installed by running `npm install` in both `backend` and `frontend` directories.

## Running Tests

### Backend Tests

```bash
cd backend

# Run all tests
npm run test

# Run tests with coverage
npm run test -- --coverage

# Run specific test file
npm run test -- src/services/__tests__/FeedbackService.test.ts

# Watch mode (re-run on file changes)
npm run test -- --watch
```

### Frontend Tests

```bash
cd frontend

# Run all tests
npm run test

# Run specific test
npm run test -- FeedbackForm

# Watch mode
npm run test -- --watch
```

## Test Structure

### Backend Tests

Located in `backend/src/**/__tests__/` directories:

- **Unit Tests**
  - `services/__tests__/FeedbackService.test.ts` - Tests feedback service business logic
  - `services/__tests__/AIService.test.ts` - Tests AI analysis generation
  - `models/__tests__/Analysis.test.ts` - Tests Analysis model helpers
  - `models/__tests__/Feedback.test.ts` - Tests Feedback model (existing)

- **Integration Tests**
  - `src/__tests__/integration.test.ts` - Full API endpoint testing

### Frontend Tests

Located in `frontend/src/**/__tests__/` directories:

- **Hook Tests**
  - `hooks/__tests__/useFeedback.test.ts` - Tests custom React hooks
  
- **Component Tests**
  - `components/__tests__/AnalysisCard.test.tsx` - Tests analysis display
  - `components/__tests__/FeedbackForm.integration.test.tsx` - Tests form submission flow
  - `components/__tests__/FeedbackForm.test.tsx` - Tests form validation (existing)
  - `components/__tests__/Badge.test.tsx` - Tests badge component (existing)

## Test Coverage

Current test coverage includes:

### Backend
- FeedbackService: Create & analyze, get stats, high-priority filtering
- AIService: Mock analysis generation, tag detection
- Analysis Model: Tag parsing from multiple formats
- API Integration: Feedback CRUD, stats, filtering

### Frontend
- useFeedback hooks: Submit, list, stats fetching
- AnalysisCard: Display analysis, loading states
- FeedbackForm: Validation, submission, error handling

## Mocking Strategy

### Backend
- Database calls are mocked using `vi.mock()`
- AI service responses are mocked for unit tests
- Integration tests run against a real API (optional)

### Frontend
- API calls are mocked using `vi.mock('../../services/api')`
- Store state is mocked in hook tests
- Component tests use `@testing-library/react` for realistic interactions

## Best Practices

1. **Isolation**: Each test should be independent and not rely on others
2. **Clarity**: Test names clearly describe what is being tested
3. **Coverage**: Test both happy paths and error scenarios
4. **Mocking**: Mock external dependencies to avoid flaky tests
5. **Setup/Teardown**: Use `beforeEach` to reset mocks between tests

## Continuous Integration

Tests are automatically run during Docker builds:

```bash
# Build with tests
docker-compose up --build
```

## Debugging Tests

To debug a specific test:

```bash
# Backend
cd backend
npm run test -- --inspect-brk src/services/__tests__/FeedbackService.test.ts

# Frontend
cd frontend
npm run test -- --inspect-brk FeedbackForm
```

Then open `chrome://inspect` in Chrome to debug.

## Adding New Tests

When adding new features:

1. Write test first (TDD approach is recommended)
2. Implement feature to pass tests
3. Ensure all tests pass: `npm run test`
4. Check coverage: `npm run test -- --coverage`

Example template:

```typescript
import { describe, it, expect, vi } from 'vitest';

describe('MyFeature', () => {
  it('should do something', () => {
    // Arrange
    const input = 'test';
    
    // Act
    const result = myFunction(input);
    
    // Assert
    expect(result).toBe('expected');
  });
});
```

## Common Issues

### "Cannot find module" errors
- Ensure all imports match the alias configuration in `vite.config.ts`
- Check that `shared` types are properly imported

### Mock not working
- Verify mock path matches actual import
- Clear all mocks between tests: `vi.clearAllMocks()`

### Integration test timeouts
- Ensure API is running: `docker-compose up`
- Increase timeout: `{ timeout: 10000 }`

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [Axios Mocking](https://github.com/axios/axios#promises)
