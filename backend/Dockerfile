FROM node:18-alpine

WORKDIR /app

# Install netcat for health checks
RUN apk add --no-cache netcat-openbsd

# Copy root and backend package files
COPY package.json ./
COPY backend/package.json ./backend/
COPY shared ./shared

# Install dependencies from root and backend
RUN npm install

# Copy entire project
COPY . .

# Copy entrypoint script
COPY backend/entrypoint.sh /app/backend/
RUN chmod +x /app/backend/entrypoint.sh

WORKDIR /app/backend

# Build TypeScript
RUN npm run build

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=30s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start with entrypoint script
CMD ["./entrypoint.sh"]
