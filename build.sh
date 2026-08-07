#!/bin/bash
set -e

echo "Building PlaceHub Frontend..."

# Navigate to client directory
cd client

# Install dependencies
echo "Installing dependencies..."
npm install

# Build the project
echo "Building Vite project..."
npm run build

echo "Build completed successfully!"
