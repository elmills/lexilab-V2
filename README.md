# LexiLab 📚

A mobile-first Progressive Web App designed to help AP English 12 students master vocabulary, Greek/Latin roots, and literary terms through adaptive, multi-modal learning experiences.

**Live Demo:** [https://LexiLab.blueboatsolutions.com](https://LexiLab.blueboatsolutions.com)

## 🎯 Overview

LexiLab supports 36 weeks of progressive content with approximately 15 new items per week, totaling **537 learning items** across three categories:

- **180 AP Vocabulary Words** (with synonyms and antonyms)
- **181 Greek and Latin Roots** (with derivatives)
- **176 Literary Terms** (with definitions and examples)

## ✨ Key Features

### 📖 Learning Modes
- **Flashcard Mode**: Interactive flip cards with swipe gestures
- **Quiz Mode**: Multiple choice, true/false, and fill-in-the-blank
- **Spiral Review**: 10% of questions from previous weeks for long-term retention
- **Cumulative Review**: Practice from all previously studied weeks

### 🎮 Gamification
- **Point System**: Earn points for correct answers with multipliers
- **6-Level Progress System**: Novice → Virtuoso
- **Achievement Badges**: 20+ badges for performance and engagement
- **Streak Tracking**: Daily login streaks with rewards
- **Leaderboards**: Weekly and all-time rankings

### 🎨 Multi-Modal Learning Support
- **Visual Learners**: Color-coded categories, progress graphs, visual flashcards
- **Auditory Learners**: Text-to-speech pronunciation for all content
- **Reading/Writing**: Type-in answers, note-taking capabilities
- **Kinesthetic**: Swipe gestures, drag-and-drop exercises

### 📊 Smart Features
- **Week Memory**: Automatically remembers your last studied week
- **Nine-Weeks Periods**: Filter by academic quarters (1-4)
- **Mastery Tracking**: Individual progress for each vocabulary item
- **Spaced Repetition**: Algorithm schedules optimal review times
- **Offline Mode**: Study without internet connection

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 14+ (React 18+)
- **Styling**: Tailwind CSS v3
- **UI Components**: Shadcn UI
- **State Management**: Zustand
- **Animations**: Framer Motion
- **Icons**: Lucide React

### Backend
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth (Google OAuth only)
- **Storage**: Supabase Storage
- **API**: Auto-generated REST API via Supabase

### Deployment
- **Hosting**: Vercel (frontend)
- **Database**: Supabase Cloud
- **CDN**: Vercel Edge Network
- **Domain**: Custom domain via Vercel

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ or npm/pnpm
- Supabase account
- Google Cloud Console project (for OAuth)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/lexilab.git
cd lexilab
```

2. **Install dependencies**
```bash
npm install
# or
pnpm install
```

3. **Set up environment variables**
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Set up Supabase**
- Create a new Supabase project
- Run the database migration scripts in `/supabase/migrations`
- Configure Google OAuth provider in Supabase Auth settings

5. **Seed the database**
```bash
npm run seed
```

6. **Run the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
lexilab/
├── app/                    # Next.js app directory
│   ├── (auth)/            # Authentication routes
│   ├── (dashboard)/       # Main app routes
│   ├── api/               # API routes (if needed)
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # Shadcn UI components
│   ├── flashcard/        # Flashcard components
│   ├── quiz/             # Quiz components
│   └── dashboard/        # Dashboard components
├── lib/                   # Utility functions
│   ├── supabase/         # Supabase client
│   ├── utils.ts          # Helper functions
│   └── constants.ts      # App constants
├── public/               # Static assets
├── styles/               # Global styles
├── supabase/             # Supabase config
│   ├── migrations/       # Database migrations
│   └── seed.sql          # Data seeding scripts
├── data/                 # CSV source files
│   ├── AP_Vocab.csv
│   ├── Latin_And_Greek_Roots.csv
│   └── Literary_Terms.csv
└── scripts/              # Utility scripts
    └── seed-content.js   # CSV import script
```

## 🗄️ Database Schema

### Core Tables

**users**
- Stores minimal user information (Google ID, nickname, avatar)
- Tracks points, level, streak, and preferences

**content_items**
- All vocabulary words, roots, and literary terms
- Organized by week (1-36) and category

**user_progress**
- Individual mastery tracking for each content item
- Records attempts, accuracy, and review schedule

**literary_names**
- Pool of classic literature character names for auto-generated nicknames

**badges** & **user_badges**
- Achievement system for gamification

See `/supabase/migrations/001_initial_schema.sql` for complete schema.

## 🔐 Authentication

LexiLab uses **Google OAuth exclusively** via Supabase Auth:

1. Users sign in with their Google account (Workspace or Gmail)
2. Minimal data collection: Google User ID, optional nickname, avatar selection
3. No email storage beyond OAuth validation
4. Privacy-first approach (FERPA compliant)

## 🎯 Key Features Implementation

### Week Selection with Memory
The app remembers the last week each student studied:

```typescript
// Fetch user's last studied week
const { data: user } = await supabase
  .from('users')
  .select('last_studied_week')
  .eq('google_user_id', userId)
  .single();

// Update when user selects new week
await supabase
  .from('users')
  .update({ last_studied_week: selectedWeek })
  .eq('id', userId);
```

### Spiral Review Algorithm
Approximately 10% of quiz questions come from weeks prior to the current study week:

```typescript
function selectQuestionsWithSpiralReview(currentWeek, totalQuestions) {
  const spiralCount = Math.floor(totalQuestions * 0.1);
  const currentWeekCount = totalQuestions - spiralCount;
  
  // Get spiral review questions from weeks 1 to (currentWeek - 1)
  // Weight toward more recent weeks
  const spiralQuestions = selectWeightedRandomQuestions(
    1, 
    currentWeek - 1, 
    spiralCount
  );
  
  const currentWeekQuestions = selectRandomQuestions(
    currentWeek, 
    currentWeekCount
  );
  
  return shuffle([...spiralQuestions, ...currentWeekQuestions]);
}
```

### Auto-Generated Nicknames
Students can choose custom nicknames or receive auto-generated ones from classic literature:

```typescript
const literaryNames = {
  firstNames: ['Atticus', 'Scout', 'Gatsby', 'Holden', ...],
  lastNames: ['Finch', 'Caulfield', 'Buchanan', ...]
};

function generateNickname() {
  const firstName = random(literaryNames.firstNames);
  const lastName = random(literaryNames.lastNames);
  return `${firstName} ${lastName}`;
}
```

## 📱 Responsive Design

LexiLab is mobile-first with support for:
- **Mobile phones**: 320px - 480px (primary target)
- **Tablets**: 768px - 1024px
- **Desktop**: 1024px+

Touch-optimized with minimum 44x44px touch targets.

## ♿ Accessibility

- WCAG 2.1 AA compliant
- 4.5:1 minimum color contrast ratio
- Text-to-speech support via Web Speech API
- Keyboard navigation
- Screen reader compatible

## 🧪 Testing

```bash
# Run all tests
npm test

# Run specific test suite
npm test -- flashcard

# Run with coverage
npm test -- --coverage
```

## 📦 Deployment

### Vercel (Recommended)

1. **Connect GitHub repository to Vercel**
2. **Configure environment variables** in Vercel dashboard
3. **Deploy**:
```bash
npm run build
vercel --prod
```

### Custom Domain Setup
1. Add domain in Vercel settings
2. Configure DNS records
3. SSL automatically provisioned

## 🗂️ Archiving & Redeployment

The project can be put into hibernation and fully restored later. All data is preserved in the `archive/` directory (gitignored — store the `archive/data/` folder securely, e.g. encrypted storage or a private S3 bucket, as it contains user PII).

### Archive the database (before shutdown)

```bash
npm run db:archive
```

This exports all Supabase tables to `archive/data/*.json` and copies the schema to `archive/schema/`. Archive summary:

| Table | Description |
|---|---|
| `content_items` | All 535 vocabulary, roots & literary term entries (weeks 1–36) |
| `distractors` | 6,203 wrong-answer options used in quiz multiple choice questions |
| `users` | All user profiles — nicknames, points, streaks, preferences |
| `user_progress` | Every user's mastery level per word (spaced repetition data) |
| `literary_names` | 328 classic literature character names for nickname generation |
| `feedback` | User-submitted bug reports and feature requests |
| `badges` / `user_badges` | Achievement definitions and earned badges (unused, reserved) |

### Redeploy from archive

**Step 1 — Create a new Supabase project** at [supabase.com](https://supabase.com) and note the project URL and service role key.

**Step 2 — Apply the schema** in the Supabase SQL editor:
- Run `archive/schema/DATABASE_SCHEMA.sql`
- Then run each file in `archive/schema/migrations/` in filename order

**Step 3 — Configure Google OAuth** in Supabase Auth settings:
- Enable Google provider
- Add the new Supabase project's callback URL to your Google Cloud Console OAuth client

**Step 4 — Update environment variables** in `.env.local` and Vercel:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<new-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<new-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<new-service-role-key>
```

**Step 5 — Restore the data**:
```bash
npm run db:restore
```

**Step 6 — Redeploy the frontend** to Vercel with the updated environment variables.

### Pre-shutdown checklist

Before pausing the project, complete these steps in order:

**Data**
- [ ] Run `npm run db:archive` one final time to capture any last-minute activity
- [ ] Move `archive/data/` to secure storage (private S3, encrypted drive, etc.) — it contains user PII and is gitignored

**Credentials (retrieve from live Supabase dashboard before deleting the project)**
- [ ] Go to **Authentication → Providers → Google** in the Supabase dashboard and save the **Client ID** and **Client Secret** somewhere secure — these are not stored in any file in this repo and cannot be recovered after the project is deleted

**Infrastructure**
- [ ] Disable or delete the Vercel deployment (or set a maintenance page) to prevent users from hitting a broken app
- [ ] Pause or delete the Supabase project (Dashboard → Settings → General → Pause project)
- [ ] Disable Google OAuth in Google Cloud Console if no other projects use those credentials

**On redeploy — extra steps beyond the restore script**
- [ ] Re-enter the Google OAuth Client ID and Secret in the new Supabase project under Authentication → Providers → Google
- [ ] Add the new Supabase callback URL (`https://<new-ref>.supabase.co/auth/v1/callback`) to the Google Cloud Console OAuth client's authorized redirect URIs
- [ ] Schedule the weekly points reset via pg_cron (this was never wired up in the original project — run once in the SQL editor after restore): `SELECT cron.schedule('reset-weekly-points', '0 0 * * 1', 'SELECT reset_weekly_points();');`

## 📊 Performance Targets

- Initial load: < 2 seconds on 4G
- Card flip/transition: < 100ms
- Quiz question load: < 200ms
- Offline capable via Service Worker

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Workflow
- Use Prettier for code formatting
- Follow ESLint rules
- Write tests for new features
- Update documentation as needed

## 📈 Roadmap

### Phase 1 (MVP) - CURRENT
- ✅ Google OAuth authentication
- ✅ Week selection with memory
- ✅ Flashcard and quiz modes
- ✅ Spiral review system
- ✅ Basic gamification (points, levels, streaks)
- ✅ Leaderboards

### Phase 2 (Enhancement)
- ⬜ Nine-weeks period filters
- ⬜ Advanced quiz modes (matching, fill-in-blank)
- ⬜ Achievement badges system
- ⬜ Dark mode
- ⬜ Progress visualizations

### Phase 3 (Advanced)
- ⬜ Teacher dashboard
- ⬜ Study groups
- ⬜ Export progress reports
- ⬜ Native mobile apps

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

Developed by Blue Boat Solutions for AP English 12 students.

## 📞 Support

- **Student Help**: In-app help documentation and FAQ
- **Technical Issues**: [GitHub Issues](https://github.com/yourusername/lexilab/issues)
- **Email**: support@blueboatsolutions.com

## 🙏 Acknowledgments

- Research-based learning methodologies from cognitive science literature
- Supabase for excellent backend infrastructure
- Shadcn UI for beautiful, accessible components
- The AP English 12 teaching community

---

**Built with ❤️ for students who love learning**