# LexiLab - AP English 12 Vocabulary Learning PWA

## Tech Stack
- Framework: Next.js 14+ (App Router)
- Language: TypeScript 5+
- Styling: Tailwind CSS v3+ with Shadcn UI
- Database: Supabase (PostgreSQL)
- Auth: Supabase Auth (Google OAuth only)
- State: Zustand or React Context
- Animations: Framer Motion
- Icons: Lucide React
- Deployment: Vercel
- Domain: LexiLab.blueboatsolutions.com


## Critical Commands
- MCP supabase tool: Direct database access and management

## Database Requirements - MUST VERIFY
**CRITICAL: Always check Supabase permissions before any database operations**

### Before ANY database work:
1. Verify RLS is enabled on ALL tables
2. Check policies exist for authenticated users
3. Confirm service role key is NOT used in client code
4. Test with actual Google OAuth user, not just anon key

## Code Style & Conventions
- Mobile-first: Design for 320-480px screens FIRST
- Touch targets: Minimum 44x44px 
- Components: Function components with TypeScript
- Imports: Use named imports `import { foo } from 'bar'`
- Async: Always use async/await, never .then()
- Error handling: Try/catch with user-friendly messages
- File naming: kebab-case for files, PascalCase for components

## API & Database Patterns
- Use Supabase client for all database operations
- Always handle database errors gracefully
- Check authentication before protected operations
- Use typed responses with TypeScript interfaces
- Test with actual authenticated users, not anon key

## Performance Requirements
- Load time: <2 seconds on 4G
- Card flip: <100ms animation
- Quiz load: <200ms per question
- Bundle size: Monitor with next/bundle-analyzer

## Accessibility (WCAG 2.1 AA)
- Color contrast: 4.5:1 minimum
- Focus indicators: Always visible
- ARIA labels: On all interactive elements
- Keyboard navigation: Full support required

## Data Privacy (FERPA)
- NEVER store: full name, school, teacher
- ONLY store: Google User ID, nickname, avatar, progress
- Nickname: Optional with profanity filter
- Leaderboard: Opt-in only

## Testing Checklist
- [ ] Google OAuth login works
- [ ] Database read permissions work
- [ ] Database write permissions work
- [ ] Offline mode caches correctly
- [ ] Mobile touch gestures work
- [ ] Progress syncs after offline

## Do NOT Modify Without Permission
- Tech stack (Next.js, Supabase, etc.)
- Database schema after Phase 1
- Authentication method (Google OAuth only)
- Domain/DNS configuration
- Environment variable structure
- Core feature requirements

## Quick Debug with MCP
- Use `supabase` MCP tool for direct database queries
- Query `pg_tables` to check RLS status  
- Query `pg_policies` to view current policies
- Execute SQL fixes directly via MCP when needed

## Current Phase: MVP
Focus: Core study modes, authentication, progress tracking
Priority: Mobile experience, spiral review, gamification