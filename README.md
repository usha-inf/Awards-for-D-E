# Awards Nomination & Voting App

A full-stack web application for managing awards nominations and voting, built with Next.js, TypeScript, and Google Sheets integration.

## Features

### Admin Features
- **First-time setup**: Create the first admin account
- **Admin authentication**: Secure login system for administrators
- **Phase management**: Control whether nominations or voting is open
- **Add additional admins**: Grant access to other administrators
- **Data access**: View and edit all nominations and votes in Google Sheets
- **Separate admin URL**: Admin panel accessible at `/admin`

### User Features
- **Nominations**:
  - Email validation (work emails only)
  - 8 award categories
  - Multiple entries per category
  - 500-word limit per entry
  - Optional Google Drive link attachment
  - Review page before submission
  - Data saved to Google Sheets

- **Voting**:
  - Email validation (work emails only)
  - One vote per category
  - Votes saved to Google Sheets with:
    - Separate sheets per category
    - Vote counts
    - Voter email tracking
  - Thank you page after submission

## Award Categories

1. Best Demand Generation Campaign
2. Best Lifecycle Marketing Campaign
3. Best Customer Marketing or Advocacy Program
4. Best Marketing Ops or Automation Workflow
5. Best Product-Led Growth Experiment or Motion
6. Best Use of AI in Marketing/ Innovation awards
7. Best B2B Marketing Leader (CMO of the Year)
8. Best B2B Marketing Tech

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: NextAuth.js
- **Database**: Google Sheets API
- **Deployment**: Vercel (recommended)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Awards-for-D-E
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Google Sheets Setup

1. **Create a Google Cloud Project**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project

2. **Enable Google Sheets API**:
   - In your project, go to "APIs & Services" > "Library"
   - Search for "Google Sheets API"
   - Click "Enable"

3. **Create a Service Account**:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "Service Account"
   - Fill in the details and create
   - Click on the created service account
   - Go to "Keys" tab
   - Click "Add Key" > "Create New Key"
   - Choose "JSON" format
   - Download the JSON file

4. **Create a Google Spreadsheet**:
   - Create a new Google Spreadsheet
   - Share it with the service account email (found in the JSON file as `client_email`)
   - Give "Editor" permissions
   - Copy the Spreadsheet ID from the URL (the long string between `/d/` and `/edit`)

### 4. Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and fill in the values:

```env
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-change-in-production

# Google Sheets API
GOOGLE_SHEETS_PRIVATE_KEY=your-google-service-account-private-key
GOOGLE_SHEETS_CLIENT_EMAIL=your-service-account-email@project.iam.gserviceaccount.com
SPREADSHEET_ID=your-spreadsheet-id

# Admin Configuration
ADMIN_SETUP_COMPLETE=false
```

**Important Notes**:
- For `NEXTAUTH_SECRET`, generate a random string: `openssl rand -base64 32`
- For `GOOGLE_SHEETS_PRIVATE_KEY`, copy the `private_key` value from the JSON file (keep the `\n` characters)
- For `GOOGLE_SHEETS_CLIENT_EMAIL`, copy the `client_email` value from the JSON file
- For `SPREADSHEET_ID`, use the ID from your Google Spreadsheet URL

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. First-Time Setup

1. Navigate to [http://localhost:3000/admin](http://localhost:3000/admin)
2. You'll be redirected to the setup page
3. Create your first admin account
4. Login with your credentials

## Usage

### Admin Workflow

1. **Initial Setup**:
   - Create admin account at `/admin/setup`
   - Login at `/admin/login`

2. **Open Nominations**:
   - Go to admin dashboard
   - Set phase to "Open Nominations"
   - Share the main URL with users

3. **Close Nominations & Open Voting**:
   - Review nominations in Google Sheets
   - Set phase to "Open Voting"
   - Share the main URL with voters

4. **View Results**:
   - Access Google Sheets to see vote counts
   - Each category has its own sheet with vote tallies

### User Workflow

#### Nominations Phase
1. Visit the main URL
2. Enter work email
3. Fill out nomination forms
4. Review submissions
5. Submit

#### Voting Phase
1. Visit the main URL
2. Enter work email
3. Vote for nominees in each category
4. Submit votes
5. See thank you message

## URL Structure

- **User Interface**: `/` (redirects based on current phase)
  - Nominations: `/nominate`
  - Voting: `/vote`
  - Success pages: `/nominate/success`, `/vote/success`

- **Admin Interface**: `/admin`
  - Setup: `/admin/setup`
  - Login: `/admin/login`
  - Dashboard: `/admin/dashboard`

## Data Storage

All data is stored in Google Sheets:

### Nominations Sheet
- Columns: Email, Timestamp, Category, Details, Drive Link
- One row per nomination entry

### VotesLog Sheet
- Columns: Email, Timestamp, Votes (JSON)
- One row per user vote submission

### Category Sheets (created during voting)
- One sheet per category
- Columns: Nominee, Vote Count, Voter Emails
- One row per unique nominee

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub

2. Import the project in Vercel

3. Add environment variables in Vercel dashboard

4. Update `NEXTAUTH_URL` to your production URL

5. Deploy

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- AWS Amplify
- Netlify
- DigitalOcean App Platform
- Railway
- Render

Make sure to:
1. Set all environment variables
2. Update `NEXTAUTH_URL` to your production domain
3. Ensure the Google service account has access to the spreadsheet

## Security Notes

- Admin passwords are hashed using bcrypt
- Email validation prevents personal email addresses
- Google Sheets API uses service account authentication
- NextAuth provides secure session management
- Users can only vote once per email address

## Customization

### Branding
- Colors are defined in `tailwind.config.js`
- Global styles in `app/globals.css`
- Update primary and secondary color schemes as needed

### Email Validation
- Edit `lib/email-validation.ts` to modify blocked domains
- Add or remove personal email providers

### Categories
- Edit `lib/categories.ts` to modify award categories
- Changes will reflect across the entire app

## Troubleshooting

### Google Sheets API Errors

**Error**: "Failed to save nomination"
- Check that the service account email has Editor access to the spreadsheet
- Verify the `SPREADSHEET_ID` is correct
- Ensure the Google Sheets API is enabled in your project

### Authentication Issues

**Error**: "Unauthorized"
- Clear your browser cookies
- Check that `NEXTAUTH_SECRET` is set
- Verify admin credentials are correct

### Build Errors

**Error**: Module not found
- Run `npm install` to ensure all dependencies are installed
- Delete `.next` folder and rebuild: `rm -rf .next && npm run build`

## Support

For issues or questions, please open an issue in the repository.

## License

MIT License - feel free to use this for your own awards programs!
