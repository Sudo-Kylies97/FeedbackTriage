FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package.json ./
COPY frontend/package.json ./frontend/
COPY shared ./shared

# Install dependencies from root
RUN npm install

# Copy entire project
COPY . .

# Ensure shared directory is available
COPY shared ../shared

WORKDIR /app/frontend

# Build React app
RUN npm run build

# Install lightweight server
RUN npm install -g serve

# Expose port
EXPOSE 3000

# Start server
CMD ["serve", "-s", "dist", "-l", "3000"]
