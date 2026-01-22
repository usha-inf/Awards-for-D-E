# Deployment Guide

This guide covers deploying the Awards Nomination & Voting App to production.

## Pre-Deployment Checklist

- [ ] Google Cloud Project created
- [ ] Google Sheets API enabled
- [ ] Service account created with JSON key
- [ ] Google Spreadsheet created and shared with service account
- [ ] Environment variables prepared
- [ ] Code tested locally

## Vercel Deployment (Recommended)

### Step 1: Prepare Repository

1. Commit all changes:
```bash
git add .
git commit -m "Initial deployment"
```

2. Push to GitHub:
```bash
git push origin main
```

### Step 2: Import to Vercel

1. Go to [Vercel](https://vercel.com)
2. Sign in with GitHub
3. Click "Add New Project"
4. Import your repository
5. Configure project:
   - Framework Preset: Next.js
   - Root Directory: ./
   - Build Command: `npm run build`
   - Output Directory: `.next`

### Step 3: Configure Environment Variables

In Vercel project settings, add these environment variables:

```
NEXTAUTH_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>
GOOGLE_SHEETS_PRIVATE_KEY=<from-service-account-json>
GOOGLE_SHEETS_CLIENT_EMAIL=<from-service-account-json>
SPREADSHEET_ID=<your-spreadsheet-id>
ADMIN_SETUP_COMPLETE=false
```

**Important**: For `GOOGLE_SHEETS_PRIVATE_KEY`, make sure to:
1. Copy the entire private key including `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----`
2. Keep all `\n` characters intact
3. In Vercel, you can paste it with the newlines - they'll be handled correctly

### Step 4: Deploy

1. Click "Deploy"
2. Wait for build to complete
3. Visit your deployment URL

### Step 5: Initial Setup

1. Navigate to `https://your-domain.vercel.app/admin`
2. Complete admin setup
3. Test nominations and voting flows

## Alternative: Custom Server Deployment

### Requirements

- Node.js 18+ installed
- Process manager (PM2 recommended)
- Nginx or Apache for reverse proxy
- SSL certificate (Let's Encrypt recommended)

### Step 1: Server Setup

```bash
# Clone repository
git clone <your-repo-url>
cd Awards-for-D-E

# Install dependencies
npm install

# Build the application
npm run build
```

### Step 2: Environment Configuration

Create `.env` file with production values:

```env
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=<secure-random-string>
GOOGLE_SHEETS_PRIVATE_KEY=<service-account-key>
GOOGLE_SHEETS_CLIENT_EMAIL=<service-account-email>
SPREADSHEET_ID=<spreadsheet-id>
ADMIN_SETUP_COMPLETE=false
```

### Step 3: Start with PM2

```bash
# Install PM2 globally
npm install -g pm2

# Start the application
pm2 start npm --name "awards-app" -- start

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

### Step 4: Nginx Configuration

Create `/etc/nginx/sites-available/awards-app`:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/awards-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Step 5: SSL Setup

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com
```

## Docker Deployment

### Dockerfile

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env
    restart: unless-stopped
```

### Deploy

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f
```

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXTAUTH_URL` | Full URL of your deployment | `https://awards.company.com` |
| `NEXTAUTH_SECRET` | Random secret for session encryption | Generate with `openssl rand -base64 32` |
| `GOOGLE_SHEETS_PRIVATE_KEY` | Service account private key | From JSON key file |
| `GOOGLE_SHEETS_CLIENT_EMAIL` | Service account email | `service@project.iam.gserviceaccount.com` |
| `SPREADSHEET_ID` | Google Spreadsheet ID | From spreadsheet URL |
| `ADMIN_SETUP_COMPLETE` | Admin setup status | `false` initially |

## Post-Deployment

### 1. Verify Deployment

- [ ] Visit homepage - should redirect correctly
- [ ] Visit `/admin` - should show setup page
- [ ] Complete admin setup
- [ ] Test nomination flow
- [ ] Test voting flow
- [ ] Verify Google Sheets integration

### 2. Configure Domain

If using a custom domain:
1. Add domain in Vercel dashboard
2. Update DNS records
3. Update `NEXTAUTH_URL` environment variable
4. Redeploy

### 3. Monitor Application

- Set up error monitoring (Sentry, LogRocket)
- Configure uptime monitoring
- Enable Vercel Analytics
- Monitor Google Sheets API quota

## Troubleshooting

### Build Failures

**Error**: "Module not found"
- Solution: Clear cache and rebuild
  ```bash
  rm -rf .next node_modules
  npm install
  npm run build
  ```

### Authentication Issues

**Error**: "NextAuth configuration error"
- Solution: Verify `NEXTAUTH_SECRET` is set and `NEXTAUTH_URL` matches your domain

### Google Sheets API Errors

**Error**: "Insufficient permissions"
- Solution:
  1. Verify service account email has Editor access
  2. Check API is enabled in Google Cloud Console
  3. Verify private key is correctly formatted in environment variables

### Runtime Errors

**Error**: "Failed to connect to database"
- Solution: Check Google Sheets API quota and service account permissions

## Scaling Considerations

### High Traffic

For high-traffic deployments:
1. Enable Vercel's Edge Functions
2. Implement rate limiting
3. Cache Google Sheets API responses
4. Consider moving to a database (PostgreSQL, MongoDB)

### Multiple Regions

For global deployments:
1. Use Vercel's Edge Network (automatic)
2. Consider CDN for static assets
3. Implement regional failover

## Backup Strategy

### Google Sheets

1. Enable automatic backups in Google Drive
2. Schedule daily exports
3. Version history is preserved automatically

### Application Data

Admin credentials are stored locally in `/data` directory:
- Back up this directory regularly
- Or migrate to a database for production

## Security Hardening

1. **Enable CORS protection**:
   - Configure allowed origins in `next.config.js`

2. **Rate limiting**:
   - Implement rate limiting for API routes
   - Use Vercel's built-in protection

3. **CSP Headers**:
   - Add Content Security Policy headers
   - Configure in `next.config.js`

4. **Regular Updates**:
   ```bash
   npm audit
   npm update
   ```

## Support

For deployment issues:
1. Check Vercel deployment logs
2. Review server logs with `pm2 logs`
3. Verify environment variables
4. Check Google Cloud Console for API errors

## Cost Estimation

### Vercel
- Hobby plan: Free for personal projects
- Pro plan: $20/month per member
- Enterprise: Custom pricing

### Google Cloud
- Sheets API: Free for up to 100 requests/100 seconds
- Overage: $0.40 per 1000 requests

### Domain
- Variable: $10-20/year

## Maintenance

### Regular Tasks

- Weekly: Check error logs
- Monthly: Review API usage
- Quarterly: Update dependencies
- Annually: Rotate secrets and keys

### Updates

```bash
# Update dependencies
npm update

# Test locally
npm run dev

# Deploy
git push origin main
```
