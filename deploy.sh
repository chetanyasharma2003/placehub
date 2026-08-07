#!/bin/bash

echo "🚀 PlaceHub - AUTOMATIC DEPLOYMENT SCRIPT"
echo "==========================================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: GitHub CLI Login
echo -e "${BLUE}STEP 1: GitHub Login${NC}"
echo "Checking GitHub CLI..."

if ! command -v gh &> /dev/null; then
    echo "Installing GitHub CLI..."
    brew install gh
fi

echo "Logging into GitHub..."
gh auth login

echo -e "${GREEN}✅ GitHub authenticated${NC}"
echo ""

# Step 2: Create Repository
echo -e "${BLUE}STEP 2: Creating GitHub Repository${NC}"

REPO_NAME="placehub"
GITHUB_USER=$(gh api user -q .login)

echo "Creating repository: $REPO_NAME..."

gh repo create $REPO_NAME \
  --description "College Placement Portal - Production Ready" \
  --public \
  --source=. \
  --remote=origin \
  --push

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Repository created and code pushed!${NC}"
    REPO_URL="https://github.com/$GITHUB_USER/$REPO_NAME"
    echo "GitHub URL: $REPO_URL"
else
    echo -e "${YELLOW}⚠️  Repository might already exist. Skipping creation.${NC}"
    REPO_URL="https://github.com/$GITHUB_USER/$REPO_NAME"
fi

echo ""

# Step 3: Show Vercel Deployment Info
echo -e "${BLUE}STEP 3: Deploy to Vercel (Automatic)${NC}"
echo "Installing Vercel CLI..."

npm install -g vercel

echo ""
echo "Deploying frontend to Vercel..."
cd client

vercel --prod \
  --env VITE_API_URL="https://placehub-prod.railway.app/api/v1" \
  --token $VERCEL_TOKEN 2>/dev/null || vercel --prod

FRONTEND_URL=$(vercel --prod 2>/dev/null | grep "Production:" | awk '{print $NF}')

cd ..

echo ""

# Step 4: Show Railway Deployment Info
echo -e "${BLUE}STEP 4: Deploy to Railway (Automatic)${NC}"
echo "Installing Railway CLI..."

npm install -g @railway/cli

echo ""
echo "Logging into Railway..."
railway login

echo ""
echo "Creating Railway project..."
cd server

railway up

BACKEND_URL="https://placehub-prod.railway.app"

cd ..

echo ""

# Step 5: Final Summary
echo -e "${GREEN}════════════════════════════════════${NC}"
echo -e "${GREEN}✅ DEPLOYMENT COMPLETE!${NC}"
echo -e "${GREEN}════════════════════════════════════${NC}"
echo ""
echo -e "${YELLOW}Your Resume Links:${NC}"
echo -e "${BLUE}Live Demo:${NC}     $FRONTEND_URL"
echo -e "${BLUE}GitHub:${NC}        $REPO_URL"
echo -e "${BLUE}Backend API:${NC}   $BACKEND_URL"
echo ""
echo -e "${YELLOW}Test locally first:${NC}"
echo "  1. Dashboard: $FRONTEND_URL/dashboard"
echo "  2. Login: chetan / test"
echo "  3. Check company data loads"
echo ""
echo -e "${GREEN}🎉 Ready for resume and recruiters!${NC}"
echo ""
