# PlaceHub — Deployment Guide

This guide covers deploying PlaceHub to production (AWS, Railway, Vercel, etc.)

---

## Pre-Deployment Checklist

- [ ] All tests passing (`npm test`)
- [ ] Environment variables configured for production
- [ ] Database backups in place
- [ ] Email service credentials ready (Gmail/SendGrid)
- [ ] SSL certificate acquired
- [ ] Domain name configured
- [ ] Monitoring/error tracking set up (Sentry)
- [ ] Analytics configured (Plausible, Google Analytics)

---

## Architecture Overview

```
┌─────────────┐
│   Vercel    │ (Frontend - React/Vite)
│  (Static)   │
└──────┬──────┘
       │ HTTPS
       ▼
┌─────────────────┐
│   Railway/      │ (Backend - Express)
│   Render        │
└────────┬────────┘
         │ MongoDB URI
         ▼
┌─────────────────┐
│ MongoDB Atlas   │ (Database)
└─────────────────┘

Side services:
- Redis (ElephantSQL/RedisCloud)
- Email (Gmail SMTP / SendGrid)
- Monitoring (Sentry / LogDNA)
```

---

## Step 1: Database Setup

### Option A: MongoDB Atlas (Recommended)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a cluster
4. Create a database user with strong password
5. Whitelist IP: `0.0.0.0/0` (or your specific IP)
6. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/placehub?retryWrites=true&w=majority`

### Option B: Local MongoDB (Not recommended for production)

```bash
# Install MongoDB locally
# Keep it running on your server
mongod --dbpath /data/db
```

---

## Step 2: Redis Setup

### Option A: Redis Cloud (Free tier available)

1. Go to https://redis.com/try-free/
2. Create account
3. Create database
4. Get connection string: `redis://user:pass@host:port`

### Option B: Self-hosted Redis

```bash
# Install Redis
brew install redis  # macOS
apt-get install redis-server  # Linux

# Start Redis
redis-server
```

---

## Step 3: Backend Deployment

### Option A: Railway (Simplest)

```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login
railway login

# 3. Create project
railway init

# 4. Link MongoDB Atlas connection
railway link

# 5. Add environment variables
railway variables:set MONGODB_URI="mongodb+srv://..."
railway variables:set REDIS_HOST="..."
railway variables:set JWT_SECRET="your-secret"
railway variables:set CLAUDE_API_KEY="sk-..."

# 6. Deploy
railway up
```

### Option B: Render

```bash
# 1. Connect GitHub repo to Render
# 2. Create new Web Service
# 3. Set environment:
MONGODB_URI=mongodb+srv://...
REDIS_HOST=...
JWT_SECRET=random-long-string
NODE_ENV=production

# 4. Set build command: npm install
# 5. Set start command: npm start
# 6. Deploy
```

### Option C: AWS EC2

```bash
# 1. Launch EC2 instance (Ubuntu 22.04)
# 2. SSH into instance
ssh -i key.pem ubuntu@instance-ip

# 3. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 4. Clone repo
git clone https://github.com/yourusername/placehub.git
cd placehub/server

# 5. Install dependencies
npm install

# 6. Create .env file
cat > .env << EOF
MONGODB_URI=mongodb+srv://...
REDIS_HOST=...
JWT_SECRET=...
NODE_ENV=production
PORT=5000
EOF

# 7. Install PM2 for process management
npm install -g pm2

# 8. Start application
pm2 start src/app.js --name "placehub-api"
pm2 save
pm2 startup

# 9. Set up nginx reverse proxy
sudo apt-get install nginx
```

---

## Step 4: Frontend Deployment

### Option A: Vercel (Recommended)

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Login
vercel login

# 3. Deploy
cd client
vercel

# 4. In Vercel dashboard:
# Environment variables → Add:
# VITE_API_URL=https://api.yourdomain.com/api/v1

# 5. Auto-deploy on GitHub push:
# Connect GitHub repo in Vercel dashboard
```

### Option B: Netlify

```bash
# 1. Install Netlify CLI
npm install -g netlify-cli

# 2. Login
netlify login

# 3. Deploy
cd client
netlify deploy --prod

# 4. Set environment variables in Netlify dashboard:
# VITE_API_URL=https://api.yourdomain.com/api/v1
```

### Option C: AWS S3 + CloudFront

```bash
# 1. Build frontend
cd client
npm run build

# 2. Upload to S3
aws s3 sync dist/ s3://your-bucket-name/

# 3. Set up CloudFront distribution
# 4. Set custom domain CNAME record pointing to CloudFront
```

---

## Step 5: Environment Variables

Create production `.env` file in server folder:

```env
# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/placehub
MONGODB_TEST_URI=mongodb+srv://user:pass@cluster.mongodb.net/placehub-test

# Cache
REDIS_HOST=redis-host.redis.cache.windows.net
REDIS_PORT=6380
REDIS_PASSWORD=your-redis-password

# Auth
JWT_SECRET=generate-with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
REFRESH_TOKEN_SECRET=generate-same-way
JWT_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# Server
NODE_ENV=production
PORT=5000
CLIENT_URL=https://yourdomain.com

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password  # Use app-specific password, not regular password
SMTP_FROM=noreply@yourdomain.com

# AI
CLAUDE_API_KEY=sk-...

# Search (Optional)
MEILISEARCH_HOST=https://meilisearch.yourdomain.com
MEILISEARCH_API_KEY=...

# Logging
LOG_LEVEL=info
```

For frontend in Vercel/Netlify dashboard:

```
VITE_API_URL=https://api.yourdomain.com/api/v1
```

---

## Step 6: Database & Server Setup

### Initial Data Setup

```bash
# SSH into backend server
# Create admin user
node -e "
const mongoose = require('mongoose');
const User = require('./src/models/User');

mongoose.connect(process.env.MONGODB_URI);

const admin = new User({
  name: 'Admin',
  email: 'admin@placehub.local',
  passwordHash: 'temp-password',
  role: 'ADMIN',
  college: 'SKIT'
});

admin.save().then(() => console.log('Admin created')).catch(e => console.error(e));
"

# Create indexes
mongo < create-indexes.js
```

---

## Step 7: SSL & HTTPS

### Using Let's Encrypt (Free)

```bash
# Install certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --nginx -d yourdomain.com

# Auto-renew
sudo certbot renew --dry-run
```

### In nginx config:

```nginx
server {
  listen 443 ssl http2;
  server_name api.yourdomain.com;

  ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

  location / {
    proxy_pass http://localhost:5000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}

# Redirect HTTP to HTTPS
server {
  listen 80;
  server_name api.yourdomain.com;
  return 301 https://$server_name$request_uri;
}
```

---

## Step 8: Monitoring & Error Tracking

### Option A: Sentry

```bash
# Install Sentry SDK
npm install @sentry/node

# Add to server/src/app.js
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: "production",
  tracesSampleRate: 1.0,
});

app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());
```

### Option B: LogDNA

```bash
# Install LogDNA agent
sudo apt-get install logdna-agent

# Configure
sudo logdna-agent -k YOUR_INGESTION_KEY
sudo logdna-agent -t NODE_APP_INSTANCE

# Start
sudo systemctl start logdna-agent
```

---

## Step 9: CI/CD Setup (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy Backend
        run: |
          # Deploy backend (Railway/Render specific)
          railway up
      
      - name: Deploy Frontend
        run: |
          cd client
          npm run build
          # Vercel deployment
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

---

## Step 10: Health Checks & Monitoring

Add health check endpoint:

```bash
# Test: curl https://api.yourdomain.com/health
```

Monitor with:

- UptimeRobot (free uptime monitoring)
- Better Uptime (SMS alerts)
- Grafana (dashboards)

---

## Domain Setup

Update DNS records:

```
Frontend (yourdomain.com):
  CNAME → xxxxxx.vercel.app (if using Vercel)
  
Backend (api.yourdomain.com):
  A → your-railway-ip or your-ec2-ip
  
Email (mail subdomain - optional):
  MX records for email receiving
```

---

## Post-Deployment

- [ ] Verify API working: `curl https://api.yourdomain.com/health`
- [ ] Verify frontend loads: `https://yourdomain.com`
- [ ] Test login flow
- [ ] Test file uploads
- [ ] Check logs for errors: `pm2 logs` or cloud dashboard
- [ ] Set up database backups (daily)
- [ ] Set up monitoring alerts
- [ ] Create admin account with strong password
- [ ] Enable 2FA if supported
- [ ] Set up email verification

---

## Scaling Tips

- **Read Replicas:** Add MongoDB read replicas for high traffic
- **Caching:** Implement Redis more aggressively
- **CDN:** Use Cloudflare for static assets
- **Load Balancing:** Use Nginx or HAProxy
- **Auto-scaling:** Set up in Railway/Render/AWS
- **Database Sharding:** Partition data by company/branch if needed

---

## Troubleshooting

### "CORS errors"
Check `CLIENT_URL` in `.env` matches frontend domain

### "Database connection failed"
Verify MongoDB URI and IP whitelist in Atlas

### "Email not sending"
Use app-specific password for Gmail, check logs

### "High latency"
- Check database query performance
- Enable caching
- Use read replicas
- Move to server closer to users

---

## Cost Estimation (Monthly)

- **MongoDB Atlas:** $9–99 (free tier available)
- **Redis Cloud:** $15–100+ (free tier: 30MB)
- **Backend (Railway):** $5–50+
- **Frontend (Vercel):** Free (pro: $20)
- **Email (SendGrid):** Free–$99
- **Monitoring (Sentry):** Free–$29
- **Domain:** $10–15

**Total:** ~$50–300/month depending on scale

---

For production deployments, always:
- Test thoroughly before deploying
- Have a rollback plan
- Monitor error logs
- Keep backups
- Document your deployment process
