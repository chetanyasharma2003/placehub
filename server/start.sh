#!/bin/bash

# Kill any existing node processes
pkill -9 -f "node" 2>/dev/null || true
sleep 2

# Start server with explicit environment
PORT=5001 NODE_ENV=development node src/app.js
