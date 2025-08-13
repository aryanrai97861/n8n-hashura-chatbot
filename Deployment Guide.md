# Deployment Guide

This guide covers deploying the AI Chatbot application to production.

## 🏗️ Architecture Overview

The application consists of several components that need to be deployed:

1. **Frontend**: React application (static files)
2. **Database**: PostgreSQL (via Nhost)
3. **GraphQL API**: Hasura (via Nhost or self-hosted)
4. **Authentication**: Nhost Auth
5. **Workflow**: n8n (cloud or self-hosted)
6. **Mock Webhook**: Flask server (optional, for testing)

## 🚀 Deployment Options

### Option 1: Fully Managed (Recommended)

- **Frontend**: Vercel, Netlify, or GitHub Pages
- **Backend**: Nhost (includes PostgreSQL, Hasura, Auth)
- **Workflow**: n8n Cloud
- **AI**: OpenRouter (managed)

### Option 2: Self-Hosted

- **Frontend**: Any static hosting
- **Database**: Self-hosted PostgreSQL
- **GraphQL**: Self-hosted Hasura
- **Auth**: Self-hosted Nhost or custom solution
- **Workflow**: Self-hosted n8n

## 📋 Pre-Deployment Checklist

### 1. Environment Setup
- [ ] Nhost project created and configured
- [ ] Database schema applied
- [ ] Hasura permissions configured
- [ ] n8n workflow imported and tested
- [ ] OpenRouter API key obtained
- [ ] Domain names configured (if using custom domains)

### 2. Security Configuration
- [ ] JWT secrets configured
- [ ] CORS settings updated
- [ ] Rate limiting enabled
- [ ] SSL certificates configured
- [ ] Environment variables secured

### 3. Performance Optimization
- [ ] Database indexes created
- [ ] CDN configured for static assets
- [ ] Caching strategies implemented
- [ ] Bundle size optimized

## 🌐 Frontend Deployment

### Build the Application
```bash
cd chatbot-app
pnpm install
pnpm run build
```

### Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Deploy to Netlify
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

### Environment Variables for Frontend
```
VITE_NHOST_SUBDOMAIN=your-subdomain
VITE_NHOST_REGION=us-east-1
```

## 🗄️ Backend Deployment (Nhost)

### 1. Create Nhost Project
1. Sign up at https://nhost.io
2. Create a new project
3. Note your subdomain and region

### 2. Configure Database
```sql
-- Apply schema from database/schema.sql
-- Apply permissions from database/permissions.sql
```

### 3. Configure Hasura
1. Access Hasura Console from Nhost dashboard
2. Track tables: `chats`, `messages`
3. Configure relationships
4. Set up permissions for `user` role
5. Create Actions from `database/hasura-actions.yaml`

### 4. Configure Authentication
1. Enable email authentication
2. Configure JWT settings
3. Set up custom claims if needed

## 🔄 n8n Workflow Deployment

### n8n Cloud
1. Sign up at https://n8n.cloud
2. Import workflow from `n8n/chatbot-workflow.json`
3. Configure credentials:
   - OpenRouter API Key
   - Hasura Admin Secret
4. Update webhook URLs in Hasura Actions
5. Activate workflow

### Self-Hosted n8n
```bash
# Using Docker
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

## 🔧 Configuration Updates

### Update Frontend Configuration
```javascript
// src/lib/nhost.js
const nhost = new NhostClient({
  subdomain: 'your-production-subdomain',
  region: 'your-region',
})
```

### Update Apollo Client
```javascript
// src/lib/apollo.js
const httpLink = createHttpLink({
  uri: 'https://your-production-hasura.nhost.run/v1/graphql',
})
```

### Update n8n Workflow
- Replace all Hasura endpoints with production URLs
- Update OpenRouter API credentials
- Configure proper error handling

## 📊 Monitoring Setup

### Application Monitoring
```javascript
// Add error tracking (e.g., Sentry)
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
});
```

### Database Monitoring
- Enable Hasura query analytics
- Set up PostgreSQL monitoring
- Configure slow query logging

### Workflow Monitoring
- Enable n8n execution logging
- Set up webhook failure alerts
- Monitor OpenRouter API usage

## 🔒 Security Hardening

### Frontend Security
```javascript
// Content Security Policy
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; script-src 'self' 'unsafe-inline';">
```

### Backend Security
- Enable Hasura admin secret
- Configure proper CORS origins
- Set up rate limiting
- Enable query depth limiting

### API Security
- Rotate API keys regularly
- Use environment variables for secrets
- Enable API request logging

## 🚦 Health Checks

### Frontend Health Check
```javascript
// Add to your app
const healthCheck = async () => {
  try {
    const response = await fetch('/health');
    return response.ok;
  } catch (error) {
    return false;
  }
};
```

### Backend Health Checks
- Hasura health endpoint: `/healthz`
- Database connection check
- n8n workflow status check

## 📈 Performance Optimization

### Frontend Optimization
```bash
# Analyze bundle size
npx vite-bundle-analyzer

# Enable compression
# Configure in your hosting provider
```

### Database Optimization
```sql
-- Add indexes for better performance
CREATE INDEX idx_chats_user_created ON chats(user_id, created_at DESC);
CREATE INDEX idx_messages_chat_created ON messages(chat_id, created_at ASC);
```

### CDN Configuration
- Configure static asset caching
- Enable gzip compression
- Set up image optimization

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: pnpm install
      - run: pnpm run build
      - run: pnpm run test
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## 🆘 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Check Hasura CORS settings
   - Verify frontend domain in allowed origins

2. **Authentication Failures**
   - Verify JWT configuration
   - Check Nhost auth settings

3. **Webhook Timeouts**
   - Increase n8n timeout settings
   - Optimize OpenRouter API calls

4. **Database Connection Issues**
   - Check connection strings
   - Verify network access

### Debug Commands
```bash
# Check build output
ls -la dist/

# Test API endpoints
curl -X POST https://your-api.com/webhook/test

# Check logs
# Hasura: Console > API > Logs
# n8n: Executions > View logs
# Nhost: Dashboard > Logs
```

## 📞 Support

For deployment issues:
1. Check service status pages
2. Review error logs
3. Test with mock webhook first
4. Contact support for managed services

## 🔄 Rollback Plan

### Frontend Rollback
```bash
# Revert to previous deployment
vercel --prod --rollback
```

### Backend Rollback
- Revert database migrations if needed
- Restore previous n8n workflow
- Update environment variables

### Emergency Contacts
- Nhost Support: support@nhost.io
- n8n Support: support@n8n.io
- OpenRouter Support: support@openrouter.ai

