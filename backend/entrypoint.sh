#!/bin/sh
# Wait for PostgreSQL to be ready
echo "Waiting for PostgreSQL..."
while ! nc -z postgres 5432; do
  sleep 1
done
echo "PostgreSQL is ready!"

# Run database migration
echo "Running database migration..."
node scripts/migrate.js

# Start the server
echo "Starting backend server..."
npm start
