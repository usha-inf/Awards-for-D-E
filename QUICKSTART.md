# Quick Start Guide

Get the Awards Nomination & Voting App running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- Google account
- Basic command line knowledge

## Step 1: Install Dependencies (1 min)

```bash
npm install
```

## Step 2: Google Sheets Setup (2 mins)

### A. Create Service Account

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google Sheets API
4. Create Service Account:
   - APIs & Services → Credentials → Create Credentials → Service Account
   - Download JSON key file

### B. Create Spreadsheet

1. Create a new Google Spreadsheet
2. Share with service account email (from JSON file)
3. Give "Editor" permissions
4. Copy Spreadsheet ID from URL

## Step 3: Configure Environment (1 min)

```bash
cp .env.example .env
```

Edit `.env`:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=random-secret-string-at-least-32-characters
GOOGLE_SHEETS_PRIVATE_KEY=<paste-from-json-file>
GOOGLE_SHEETS_CLIENT_EMAIL=<paste-from-json-file>
SPREADSHEET_ID=<paste-spreadsheet-id>
```

💡 **Tip**: Generate `NEXTAUTH_SECRET` with: `openssl rand -base64 32`

## Step 4: Start Development Server (1 min)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Step 5: Initial Setup

1. Visit [http://localhost:3000/admin](http://localhost:3000/admin)
2. Create your admin account
3. Login with your credentials

## You're Done!

### Test the App

1. **Admin Dashboard**: [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard)
   - Switch between nomination and voting phases
   - Add additional admins
   - View data in Google Sheets

2. **User Interface**: [http://localhost:3000](http://localhost:3000)
   - Test nomination flow
   - Test voting flow

## URL Reference

| URL | Purpose | Access |
|-----|---------|--------|
| `/` | Main user entry | Public |
| `/nominate` | Nominations form | Public (when phase = nominations) |
| `/vote` | Voting form | Public (when phase = voting) |
| `/admin` | Admin entry | Redirects to setup or login |
| `/admin/setup` | First-time admin setup | Public (first use only) |
| `/admin/login` | Admin login | Public |
| `/admin/dashboard` | Admin control panel | Authenticated only |

## Common Issues

### "Failed to save nomination"

- Check service account has Editor access to spreadsheet
- Verify `SPREADSHEET_ID` is correct
- Ensure Google Sheets API is enabled

### "Unauthorized"

- Clear browser cookies
- Check `NEXTAUTH_SECRET` is set
- Try logging in again

### Build errors

```bash
rm -rf .next node_modules
npm install
npm run dev
```

## Next Steps

- Customize branding in `tailwind.config.js`
- Add more blocked email domains in `lib/email-validation.ts`
- Deploy to Vercel (see [DEPLOYMENT.md](./DEPLOYMENT.md))

## Need Help?

- Full documentation: [README.md](./README.md)
- Deployment guide: [DEPLOYMENT.md](./DEPLOYMENT.md)
- Open an issue on GitHub

---

**Happy awarding!** 🏆
