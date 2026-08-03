# LexiLab Project Brief

## Mission Statement
Build a production-ready, mobile-first Progressive Web App (PWA) that helps AP English 12 students master 537 vocabulary items across 36 weeks through adaptive, multi-modal learning experiences.

## Problem Statement
AP English 12 students struggle to retain large volumes of vocabulary, Greek/Latin roots, and literary terms using traditional study methods. They need an engaging, accessible tool that:
- Works on their mobile devices (primary study platform)
- Adapts to different learning styles (visual, auditory, kinesthetic, reading/writing)
- Maintains motivation through gamification
- Builds long-term retention through spaced repetition and spiral review
- Tracks progress across the full academic year (36 weeks)

## Target Users

### Primary: AP English 12 Students
- Age: 17-18 years old
- Device: Primarily smartphones (320-480px screens)
- Context: Study in short bursts (5-15 minutes) between classes, on bus, at home
- Motivation: Weekly quizzes, cumulative exams, college preparation
- Tech-savvy: Comfortable with apps, expect modern UX

### Secondary: Teachers (Future)
- Monitor class progress
- Identify struggling students
- Assign specific content

## Core Content (from CSV files)
- **180 AP Vocabulary Words** (with synonyms and antonyms)
- **181 Greek/Latin Roots** (with derivatives)
- **176 Literary Terms** (with definitions and examples)
- **Total:** 537 learning items across 36 weeks (~15 new items/week)

## Core Features (MVP - Must Have)

### 1. Authentication & User Profile
- Google OAuth only (no email/password)
- Optional nickname (max 30 chars) with profanity filter
- Auto-generated literary character names if no nickname chosen
- Predefined avatar selection (20-30 options)
- Minimal data storage (Google User ID + preferences only)

### 2. Week Selection with Memory
- Dropdown or grid showing weeks 1-36
- App remembers last studied week (stored in database)
- Visual indicators for completed weeks
- Default to last studied week on login

### 3. Study Modes
- **Flashcard Mode:** Tap to flip, swipe left (review) / right (know it)
- **Multiple Choice Quiz:** 4 options, immediate feedback
- **True/False Quiz:** Binary questions for quick practice

### 4. Spiral Review (Critical Feature)
- ~10% of quiz questions drawn from weeks prior to current study week
- Visual indicator (badge/icon) when spiral review question appears
- Weighted toward recently studied weeks
- No duplicates in same session

### 5. Progress Tracking
- Track attempts, correct/incorrect per word
- Calculate mastery level: New → Learning → Developing → Proficient → Mastered
- Display mastery status with color-coded badges
- Update database after each answer

### 6. Gamification (Engagement Driver)
- **Points:** 10 pts (first try correct), 5 pts (second try), 2 pts (review)
- **Levels:** 1-6 based on total points (Novice → Virtuoso)
- **Streaks:** Daily login streak counter (maintain with daily goal)
- **Leaderboards:** Weekly top 10 (opt-in, nickname + avatar only)
- **Daily Goals:** Customizable (default: 25 questions)

### 7. Multi-Modal Learning Support
- **Visual:** Color-coding by category (blue=vocab, green=roots, purple=literary)
- **Auditory:** Text-to-speech for word pronunciation (Web Speech API)
- **Kinesthetic:** Swipe gestures, tap interactions
- **Reading/Writing:** Type-in answers, definition matching

### 8. Offline Mode
- Service Worker for offline study
- Cache content in IndexedDB
- Sync progress when connection restored

### 9. Mobile-First Responsive Design
- Optimized for 320-480px (phones) - PRIMARY
- Works on tablets (768-1024px) - SECONDARY
- Accessible on desktop (1024px+) - TERTIARY
- Touch-optimized (44x44px minimum touch targets)

### 10. Accessibility (WCAG 2.1 AA)
- 4.5:1 color contrast minimum
- Keyboard navigation support
- Screen reader compatibility
- Text scalability up to 200%

## Tech Stack (LOCKED - Cannot Change Without Approval)

### Frontend
- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript 5+
- **Styling:** Tailwind CSS v3+
- **UI Components:** Shadcn UI (pre-built, customizable)
- **State Management:** Zustand (lightweight) or React Context
- **Animations:** Framer Motion (smooth transitions)
- **Icons:** Lucide React

### Backend
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth (Google OAuth provider)
- **API:** Supabase auto-generated REST API
- **Storage:** Supabase Storage (for avatars)

### Deployment
- **Hosting:** Vercel (free tier, auto-deploy from GitHub)
- **Domain:** LexiLab.blueboatsolutions.com
- **SSL:** Automatic via Vercel/Let's Encrypt

### Development Tools
- **Package Manager:** pnpm or npm
- **Linting:** ESLint
- **Formatting:** Prettier
- **Type Checking:** TypeScript
- **Testing:** Jest + React Testing Library (later)

## Constraints & Requirements

### Timeline
- **Target:** 2-3 weeks to MVP
- **Priority:** URGENT - School year already started
- **Approach:** Iterative - deploy working features as completed

### Budget
- **Month 1-3:** $0 (free tiers: Supabase + Vercel)
- **Month 4+:** <$25/month (if exceed free tier limits)
- **Target Users:** 100-500 students initially

### Performance
- **Load Time:** <2 seconds on 4G connection
- **Card Flip:** <100ms animation
- **Quiz Load:** <200ms per question
- **Offline:** Must work after initial load

### Data Privacy (FERPA Compliant)
- **Store:** Google User ID, nickname, avatar, progress data only
- **DO NOT Store:** Email, full name, school, teacher name
- **Anonymous by Default:** Nickname optional, leaderboard opt-in

### Accessibility
- WCAG 2.1 AA compliance required
- Mobile screen reader support (iOS VoiceOver, Android TalkBack)
- High contrast mode support

### Browser Support
- Chrome 90+ (Android) - PRIMARY
- Safari 14+ (iOS) - PRIMARY
- Firefox 88+ (Android) - SECONDARY
- Edge 90+ (Desktop) - TERTIARY

## Success Criteria

### User Engagement
- 80%+ of students in participating classes create accounts
- 70%+ remain active users (3+ sessions/week)
- Average session duration: 10+ minutes
- 60%+ complete daily goals consistently

### Learning Outcomes
- Students using app score 10%+ higher on assessments vs non-users
- 75%+ report app helps them study more effectively
- Improved retention on cumulative exams

### Technical Performance
- 99%+ uptime during school hours (7am-10pm)
- <2 second load times on mobile
- <3% error rate
- OAuth login success rate >95%
- All WCAG 2.1 AA tests passing

### Deployment
- Accessible at LexiLab.blueboatsolutions.com
- SSL certificate active (HTTPS)
- Can complete full user flow (login → select week → study → quiz → see progress)
- Works offline after initial load

## Key Risks & Mitigation

### Risk 1: Authentication Complexity
- **Mitigation:** Use Supabase built-in Google OAuth (no custom implementation)

### Risk 2: Offline Mode Bugs
- **Mitigation:** Thorough testing, clear sync indicators, graceful fallbacks

### Risk 3: CSV Data Quality Issues
- **Mitigation:** Data validation on import, manual spot-check sample entries

### Risk 4: Performance on Older Devices
- **Mitigation:** Code splitting, lazy loading, minimize bundle size

### Risk 5: Budget Overruns
- **Mitigation:** Stay on free tiers, monitor usage, optimize queries

## Decision Authority

### You (Claude Code) CAN Decide Autonomously:
- Implementation details (variable names, function structure, file organization)
- Component architecture (how to split React components)
- CSS styling within Tailwind/Shadcn constraints
- Query optimization approaches
- Error handling patterns
- Test implementation details
- Code organization and refactoring

### You MUST Ask Human For:
- Changes to core requirements (adding/removing features)
- Tech stack changes (swapping Next.js, Supabase, etc.)
- Security or privacy changes (data storage, authentication)
- Budget-impacting decisions (upgrading tiers, adding paid services)
- Changes to database schema after Phase 1 complete
- Deployment configuration changes
- Domain/DNS changes

## Data Sources

### CSV Files (Located in data/ directory)
1. **JDM AP 12 Vocabulary - AP Vocab.csv**
   - 180 rows (weeks 1-36)
   - Columns: Week, Word, Synonym/s, Antonym/s

2. **JDM AP 12 Vocabulary - Latin And Greek Roots.csv**
   - 181 rows (weeks 1-36)
   - Columns: Week, Root, Definition, Derivatives (implied)

3. **JDM AP 12 Vocabulary - Literary Terms.csv**
   - 176 rows (weeks 1-36)
   - Columns: Week, Word, Definition, Example

### Database Schema
See `requirements/DATABASE_SCHEMA.sql` for complete schema.

## Deployment Information

### Production URL
https://LexiLab.blueboatsolutions.com

### Staging/Preview URL
httsp://lexilab-dusky.vercel.app

### GitHub Repository
https://github.com/elmills/lexilab

### Environment Variables Required
**Next.js App (.env.local):**
```

```

**Google OAuth Credentials:**
- **NOT stored as environment variables**
- Configured in Google Cloud Console OAuth 2.0 Client
- Then added to Supabase Dashboard → Authentication → Providers → Google
- Supabase handles the OAuth flow server-side
```

## Support & Maintenance

### Student Support
- In-app help documentation
- FAQ section
- Tutorial on first launch
- Feedback form

### Developer Support
- This PROJECT_BRIEF.md (overview)
- AUTONOMOUS_WORKFLOW.md (execution instructions)
- DATABASE_SCHEMA.sql (schema reference)
- API.md (query patterns)

## Version History
- **v1.1** - 2025-10-07 - Moving to maitenance requirements
- **v1.0** - 2025-10-06 - Initial project brief for autonomous execution