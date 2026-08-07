import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/placehub';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json());

// Simple health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'PlaceHub Backend is Online!' });
});

// Mock companies data
const companies = [
  { id: 1, name: 'Google', industry: 'Technology', avgPackage: 28, hiringStatus: 'OPEN' },
  { id: 2, name: 'Microsoft', industry: 'Technology', avgPackage: 25, hiringStatus: 'OPEN' },
  { id: 3, name: 'Amazon', industry: 'E-commerce', avgPackage: 24, hiringStatus: 'OPEN' },
  { id: 4, name: 'TCS', industry: 'Consulting', avgPackage: 8, hiringStatus: 'OPEN' },
  { id: 5, name: 'Infosys', industry: 'Consulting', avgPackage: 7, hiringStatus: 'OPEN' },
];

// Companies endpoint
app.get('/api/v1/companies', (req, res) => {
  res.json({ status: 'ok', data: companies });
});

// Login endpoint (mock)
app.post('/api/v1/auth/login', express.json(), (req, res) => {
  const { email, password } = req.body;

  if (email && password) {
    res.json({
      status: 'ok',
      data: {
        token: 'mock_token_' + Date.now(),
        user: { id: 1, email, name: 'Test User' }
      }
    });
  } else {
    res.status(400).json({ status: 'error', message: 'Invalid credentials' });
  }
});

// Signup endpoint (mock)
app.post('/api/v1/auth/signup', express.json(), (req, res) => {
  const { email, password, name } = req.body;

  if (email && password) {
    res.json({
      status: 'ok',
      data: {
        token: 'mock_token_' + Date.now(),
        user: { id: 1, email, name: name || 'New User' }
      }
    });
  } else {
    res.status(400).json({ status: 'error', message: 'Signup failed' });
  }
});

// Get current user endpoint (required by frontend)
app.get('/api/v1/auth/me', (req, res) => {
  // Get token from Authorization header
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (token) {
    res.json({
      status: 'ok',
      data: {
        user: { id: 1, email: 'user@test.com', name: 'Test User' }
      }
    });
  } else {
    res.status(401).json({ status: 'error', message: 'Not authenticated' });
  }
});

// Logout endpoint (mock)
app.post('/api/v1/auth/logout', (req, res) => {
  res.json({ status: 'ok', message: 'Logged out' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ status: 'error', message: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ PlaceHub Backend Running on Port ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   API: http://localhost:${PORT}/api/v1/companies`);
});
