# Project Structure

Complete overview of the Awards Nomination & Voting App architecture.

## Directory Structure

```
Awards-for-D-E/
├── app/                          # Next.js App Router
│   ├── admin/                    # Admin interface
│   │   ├── dashboard/
│   │   │   └── page.tsx         # Admin control panel
│   │   ├── login/
│   │   │   └── page.tsx         # Admin login page
│   │   ├── setup/
│   │   │   └── page.tsx         # First-time admin setup
│   │   ├── layout.tsx           # Admin layout with SessionProvider
│   │   └── page.tsx             # Admin entry redirect
│   ├── api/                      # API routes
│   │   ├── admin/
│   │   │   ├── add/
│   │   │   │   └── route.ts     # Add new admin
│   │   │   ├── settings/
│   │   │   │   └── route.ts     # Admin settings management
│   │   │   └── setup/
│   │   │       └── route.ts     # First-time setup
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts     # NextAuth configuration
│   │   ├── app-settings/
│   │   │   └── route.ts         # Public app settings
│   │   ├── nominations/
│   │   │   └── route.ts         # Save/get nominations
│   │   └── votes/
│   │       └── route.ts         # Save votes
│   ├── nominate/                 # Nomination flow
│   │   ├── success/
│   │   │   └── page.tsx         # Nomination success page
│   │   └── page.tsx             # Nomination form
│   ├── vote/                     # Voting flow
│   │   ├── success/
│   │   │   └── page.tsx         # Voting success page
│   │   └── page.tsx             # Voting form
│   ├── globals.css              # Global styles & Tailwind
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Home page (redirects based on phase)
├── components/                   # React components
│   └── Providers.tsx            # NextAuth SessionProvider wrapper
├── lib/                          # Utility libraries
│   ├── admin-auth.ts            # Admin authentication logic
│   ├── categories.ts            # Award categories & types
│   ├── email-validation.ts      # Work email validation
│   ├── settings.ts              # App settings management
│   └── sheets.ts                # Google Sheets integration
├── types/                        # TypeScript type definitions
│   └── next-auth.d.ts           # NextAuth type extensions
├── data/                         # Application data (gitignored)
│   ├── admins.json              # Admin credentials (created at runtime)
│   └── settings.json            # App settings (created at runtime)
├── .env                          # Environment variables (gitignored)
├── .env.example                 # Environment variables template
├── .eslintrc.json               # ESLint configuration
├── .gitignore                   # Git ignore rules
├── DEPLOYMENT.md                # Deployment guide
├── middleware.ts                # NextAuth middleware
├── next.config.js               # Next.js configuration
├── package.json                 # Dependencies & scripts
├── postcss.config.js            # PostCSS configuration
├── PROJECT_STRUCTURE.md         # This file
├── QUICKSTART.md                # Quick start guide
├── README.md                    # Main documentation
├── tailwind.config.js           # Tailwind CSS configuration
└── tsconfig.json                # TypeScript configuration
```

## Key Files Explained

### Configuration Files

#### `next.config.js`
- Next.js framework configuration
- React strict mode enabled

#### `tailwind.config.js`
- Tailwind CSS customization
- Primary/secondary color schemes
- Custom component classes

#### `tsconfig.json`
- TypeScript compiler options
- Path aliases (@/* for imports)

#### `middleware.ts`
- NextAuth protection for admin routes
- Secures `/admin/dashboard/*` routes

### Application Code

#### Core Libraries (`lib/`)

**`categories.ts`**
- Defines 8 award categories
- TypeScript types for nominations and votes
- App settings interface

**`email-validation.ts`**
- Validates work email addresses
- Blocks personal email domains (Gmail, Yahoo, etc.)
- Returns validation result with error messages

**`admin-auth.ts`**
- Admin credential management
- Password hashing with bcrypt
- Stores admins in local JSON file

**`settings.ts`**
- App phase management (nominations/voting/closed)
- Stores settings in local JSON file
- Admin setup status tracking

**`sheets.ts`**
- Google Sheets API integration
- Service account authentication
- Functions:
  - `saveNomination()` - Save user nominations
  - `getNominations()` - Retrieve all nominations
  - `saveVote()` - Save user votes
  - `checkIfUserVoted()` - Prevent duplicate voting
  - `getVotingOptions()` - Get nominees per category

#### API Routes (`app/api/`)

All API routes return JSON responses and handle errors gracefully.

**Admin Routes** (require authentication):
- `POST /api/admin/add` - Add new admin
- `GET /api/admin/settings` - Get admin settings
- `POST /api/admin/settings` - Update phase
- `POST /api/admin/setup` - First-time setup
- `GET /api/admin/setup` - Check setup status

**Public Routes**:
- `/api/auth/[...nextauth]` - NextAuth endpoints
- `GET /api/app-settings` - Get current phase
- `POST /api/nominations` - Submit nominations
- `GET /api/nominations` - List nominations (internal)
- `POST /api/votes` - Submit votes

#### Pages

**Admin Pages**:
- `/admin` - Entry point (redirects)
- `/admin/setup` - First-time admin account creation
- `/admin/login` - Admin authentication
- `/admin/dashboard` - Control panel for phase management

**User Pages**:
- `/` - Home (redirects based on phase)
- `/nominate` - Nomination form with email validation
- `/nominate/success` - Thank you page
- `/vote` - Voting form
- `/vote/success` - Thank you page with link

## Data Flow

### Nomination Flow

1. User visits `/` → redirected to `/nominate`
2. Enter work email → validation
3. Fill nomination form (multiple entries per category)
4. Review submissions
5. Submit → POST to `/api/nominations`
6. Save to Google Sheets
7. Redirect to success page

### Voting Flow

1. User visits `/` → redirected to `/vote`
2. Enter work email → validation
3. Check if already voted
4. Display voting options from nominations
5. Select one per category
6. Submit → POST to `/api/votes`
7. Update Google Sheets (vote counts)
8. Redirect to success page

### Admin Flow

1. First time: `/admin` → `/admin/setup`
2. Create admin account
3. Subsequent: `/admin` → `/admin/login`
4. Login → `/admin/dashboard`
5. Manage phase (nominations/voting/closed)
6. Add additional admins
7. View data in Google Sheets

## State Management

### Server-Side State

- **Admin credentials**: Stored in `data/admins.json`
- **App settings**: Stored in `data/settings.json`
- **Nominations**: Stored in Google Sheets
- **Votes**: Stored in Google Sheets

### Client-Side State

- React `useState` for form data
- NextAuth `useSession` for admin authentication
- No global state management needed (simple app)

## Authentication

### Admin Auth

- **Library**: NextAuth.js with Credentials provider
- **Password hashing**: bcrypt (10 rounds)
- **Session storage**: JWT tokens
- **Protected routes**: Middleware guards `/admin/dashboard/*`

### User Auth

- No authentication required
- Email validation only
- One-time voting enforced via email tracking in Sheets

## Data Storage

### Google Sheets Structure

**Nominations Sheet**:
```
| Email | Timestamp | Category | Details | Drive Link |
|-------|-----------|----------|---------|------------|
| user@company.com | 2024-01-15T10:30:00Z | Best Demand... | Description... | https://... |
```

**VotesLog Sheet**:
```
| Email | Timestamp | Votes (JSON) |
|-------|-----------|--------------|
| voter@company.com | 2024-01-20T14:00:00Z | {"Best Demand...": "nominee1", ...} |
```

**Category Sheets** (one per category):
```
| Nominee | Vote Count | Voter Emails |
|---------|------------|--------------|
| Nominee description... | 5 | voter1@..., voter2@..., ... |
```

## Styling

### Approach
- Tailwind CSS utility classes
- Custom components in `globals.css`
- Responsive design (mobile-first)

### Color Scheme
- **Primary**: Blue (600-700) for CTAs
- **Secondary**: Purple (600-700) for accents
- **Background**: Gradient (primary-50 to secondary-50)

### Custom Components
- `.btn-primary` - Primary buttons
- `.btn-secondary` - Secondary buttons
- `.input-field` - Form inputs
- `.card` - Content containers

## Error Handling

### Client-Side
- Form validation with error messages
- API error display in UI
- Loading states for async operations

### Server-Side
- Try-catch blocks in all API routes
- Descriptive error messages
- HTTP status codes (400, 401, 500)
- Console logging for debugging

## Security Features

1. **Admin Authentication**
   - Password hashing with bcrypt
   - JWT session tokens
   - Middleware route protection

2. **Email Validation**
   - Work email requirement
   - Personal domain blocking

3. **Vote Protection**
   - One vote per email
   - Email tracking in database

4. **API Security**
   - Input validation
   - Error message sanitization
   - No sensitive data exposure

5. **Environment Variables**
   - Secrets in .env (not committed)
   - Server-side only access

## Performance Considerations

### Optimizations
- Static pages where possible
- API route caching potential
- Minimal client-side JavaScript
- Image optimization (Next.js automatic)

### Scalability
- Google Sheets API quota: 100 requests/100s
- For high traffic: Consider database migration
- Vercel Edge Functions for global distribution

## Testing Strategy

### Manual Testing
1. Admin setup flow
2. Nomination submission
3. Voting submission
4. Phase transitions
5. Google Sheets integration

### Automated Testing (Future)
- Unit tests for utilities
- Integration tests for API routes
- E2E tests with Playwright

## Deployment Targets

- **Vercel** (recommended) - Zero config
- **Custom server** - PM2 + Nginx
- **Docker** - Container deployment
- **Other platforms** - Railway, Render, etc.

## Monitoring

### Suggested Tools
- **Errors**: Sentry
- **Analytics**: Vercel Analytics
- **Uptime**: UptimeRobot
- **API Quota**: Google Cloud Console

## Future Enhancements

### Potential Features
- [ ] Email notifications
- [ ] File uploads (not just links)
- [ ] Results dashboard
- [ ] Export to PDF
- [ ] Multi-language support
- [ ] Database migration (PostgreSQL)
- [ ] API rate limiting
- [ ] Advanced admin analytics
- [ ] Nomination approval workflow
- [ ] Anonymous voting option

### Technical Improvements
- [ ] Unit tests
- [ ] E2E tests
- [ ] Error monitoring
- [ ] Performance monitoring
- [ ] CI/CD pipeline
- [ ] Database migration
- [ ] Redis caching
- [ ] GraphQL API

## Contributing

When adding new features:
1. Follow existing code structure
2. Update TypeScript types
3. Add error handling
4. Update documentation
5. Test thoroughly

## License

MIT - See LICENSE file for details
