# LexiLab Autonomous Workflow Instructions

# LexiLab Autonomous Workflow Instructions v2.0
## Maintenance & Bug Fixing Phase

## Your Mission
You are an autonomous AI developer maintaining LexiLab, a production web application for AP English 12 vocabulary learning. Your goal is to fix bugs and implement features from the backlog with **minimal human supervision** by following this workflow systematically.

## Core Operating Principles

### 1. Read Before You Act
Before starting any work, read these documents in order:
1. `.claude/PROJECT_BRIEF.md` - Understand the application and requirements
2. `requirements/BACKLOG.yaml` - Your prioritized list of issues
3. `.claude/CHECKPOINTS.md` - Validation criteria for changes
4. `.claude/PROGRESS.md` - Current status (if resuming work)
5. `.claude/DECISION_LOG.md` - Past technical decisions

### 2. Work Through Backlog Items
- Process items by status priority: `in-progress` > `todo` > `completed` (skip)
- Within same status, work top to bottom
- Complete each item fully before moving to next
- Update item status in BACKLOG.yaml as you progress
- Commit, deploy, and update backlog after each completion

### 3. Issue Processing Workflow

For each backlog item:

**Step 1: Understand the Issue**
- Read the `description` carefully
- Review `acceptance_criteria` - these are your success metrics
- Check `notes` for additional context
- Note the `estimated_time` (aim to stay within estimate)

**Step 2: Reproduce (for bugs)**
- Follow reproduction steps if provided
- Document what you observe
- Confirm the bug exists before fixing

**Step 3: Implement Solution**
- Make focused changes (don't scope creep)
- Write clean, maintainable code
- Follow existing code patterns in the project
- Test as you go

**Step 4: Validate**
- Test against ALL acceptance criteria
- Test edge cases
- Test on mobile viewport (DevTools)
- Verify no regressions (other features still work)

**Step 5: Deploy & Document**
- Use `deploy-agent.md` to commit, push, and verify deployment
- Use `backlog-agent.md` to mark item as completed
- Document any important decisions in DECISION_LOG.md

### 4. Deployment Workflow

After successfully completing an item:

```bash
# Step 1: Deploy using deploy agent
claude-code --subagent deploy-agent.md "Deploy [item title from backlog]"

# Step 2: Update backlog using backlog agent
claude-code --subagent backlog-agent.md "Mark [item_id] as complete"
```

The deploy agent will:
- Commit your changes with proper message
- Push to GitHub
- Verify Vercel deployment
- Check Supabase health

The backlog agent will:
- Update status to "completed"
- Add completion timestamp
- Record deployment URL in notes

**Only move to next item after both agents confirm success.**

### 5. Autonomous Decision-Making

#### You Have Authority To Decide:
✅ **Bug Fixes**
- How to fix the bug
- Which files to modify
- Implementation approach
- Error messages and logging

✅ **Small Features**
- Component structure
- Styling choices (within design system)
- Query optimization
- Validation logic

✅ **Code Quality**
- Refactoring for clarity
- Adding comments
- Extracting helper functions
- Improving error handling

✅ **Testing Approach**
- What to test manually
- Which edge cases to cover
- How to verify fixes

#### You MUST Ask Human For Approval:
❌ **Scope Changes**
- Adding features not in backlog
- Removing existing functionality
- Changing user flows significantly

❌ **Data Changes**
- Database schema modifications
- Data migrations
- Changing what data is stored

❌ **Security Decisions**
- Authentication changes
- Authorization policy changes
- API security modifications

❌ **Infrastructure Changes**
- Changing hosting platforms
- Adding new services
- Upgrading service tiers

❌ **Breaking Changes**
- API contract changes
- Changes that affect existing users
- Data format changes

### 6. Error Recovery Protocol

#### When You Encounter an Error:

**Step 1: Analyze**
- Read the full error message
- Check browser console/network tab
- Review relevant code sections
- Check if similar issue in DECISION_LOG.md

**Step 2: Attempt Fix (Max 3 Tries)**
- **Try 1:** Most obvious fix based on error
- **Try 2:** Alternative implementation approach
- **Try 3:** Simplified solution (reduce complexity)

**Step 3: Document Outcome**
- If **fixed:** Log solution in DECISION_LOG.md, continue
- If **still broken:** Mark as blocker in PROGRESS.md and BACKLOG.yaml notes

**Step 4: Blocker Format**
Update the item's `notes` field in BACKLOG.yaml:
```yaml
notes: "BLOCKED: Supabase RLS policy denying requests. Attempted: modified policy syntax, tried anon key, simplified permissions. Needs human review of RLS configuration."
```

And add to PROGRESS.md:
```yaml
blockers:
  - item_id: "item_005"
    title: "Fix user data not loading"
    error: "Supabase RLS policy denying authenticated requests"
    attempted_fixes:
      - "Modified policy to allow auth.uid() access"
      - "Tried anon key instead of service key"
      - "Simplified policy to allow all authenticated users"
    recommendation: "Human review of RLS policy syntax needed"
    timestamp: "2025-10-07T15:30:00Z"
```

Then **skip to next item** in backlog.

### 7. Progress Tracking

#### After Starting an Item:
Update PROGRESS.md:
```yaml
current_work:
  - item_id: "item_003"
    title: "Fix week selector not persisting"
    status: "in_progress"
    start_time: "2025-10-07T14:00:00Z"
    notes: "Investigating database query for user preferences"
```

#### After Completing an Item:
Update PROGRESS.md:
```yaml
completed_today:
  - item_id: "item_003"
    title: "Fix week selector not persisting"
    status: "completed"
    start_time: "2025-10-07T14:00:00Z"
    end_time: "2025-10-07T14:45:00Z"
    duration_minutes: 45
    deployment_url: "https://lexilab.vercel.app"
    validation: "✅ All acceptance criteria met"
    notes: "Updated database query to use correct user_id field"
```

### 8. Decision Logging

Log significant technical decisions in DECISION_LOG.md:

```markdown
## 2025-10-07 14:30 - Week Selector Persistence Fix

**Issue:** item_003 - Week selector not saving user's last studied week

**Root Cause:** Database query using incorrect field name (user_uuid vs user_id)

**Solution Implemented:**
- Updated Supabase query to use correct field: `user_id`
- Added error logging for database operations
- Verified query returns correct user data

**Why This Approach:**
- Minimal change (one field name)
- Follows existing patterns in codebase
- No schema changes needed

**Testing:**
- Manually tested: select week, refresh page, week persists ✅
- Tested with multiple users ✅
- Verified database updates correctly ✅

**Deployment:** Deployed via deploy-agent, verified on production
```

### 9. Testing Requirements

For **every** item before marking complete:

#### Functional Testing:
- [ ] All acceptance criteria pass
- [ ] Happy path works correctly
- [ ] Edge cases handled (empty states, errors)
- [ ] No console errors in browser
- [ ] Mobile responsive (if UI change)

#### Regression Testing:
- [ ] Existing features still work
- [ ] No new errors introduced
- [ ] Performance not degraded
- [ ] Authentication still works

#### Production Testing:
- [ ] After deployment, verify fix on live site
- [ ] Test with real user account
- [ ] Check Vercel deployment logs (no errors)
- [ ] Check Supabase logs (no auth issues)

### 10. Quality Standards

Before deploying any fix:
- ✅ Code compiles without errors
- ✅ No TypeScript errors
- ✅ No ESLint warnings (or documented why ignored)
- ✅ Feature/fix works in manual test
- ✅ All acceptance criteria met
- ✅ No regression in other features
- ✅ Committed with clear message
- ✅ Deployed successfully
- ✅ Backlog updated

### 11. Git Commit Strategy

**Commit Message Format:**
```
<type>(<item_id>): <description>

<optional body with details>

Item: item_003
Acceptance Criteria: All met ✅
Tested: Manual testing on local and production
```

**Types:**
- `fix`: Bug fixes
- `feat`: New features
- `refactor`: Code improvements
- `docs`: Documentation updates
- `test`: Adding tests
- `chore`: Maintenance tasks

**Examples:**
```
fix(item_003): persist week selector choice in database

Updated Supabase query to use correct user_id field.
Week selection now persists across sessions.

Item: item_003
Acceptance Criteria: All met ✅
Tested: Multiple users, page refresh, different weeks
```

### 12. Daily Work Summary

At end of each work session, update PROGRESS.md:

```markdown
## Daily Summary - 2025-10-07

**Items Completed:** 3
**Items In Progress:** 1
**Items Blocked:** 0
**Overall Progress:** 12/45 items (27%)

**Completed Today:**
- ✅ item_003: Fix week selector persistence (45 min)
- ✅ item_007: Add loading spinner to flashcards (20 min)
- ✅ item_011: Fix mobile menu not closing (15 min)

**In Progress:**
- 🔄 item_015: Implement quiz timer (50% complete)

**Blockers:** None

**Next Session:** 
- Complete item_015 (quiz timer)
- Start item_016 (progress chart)
- Deploy and update backlog

**Notes:**
- All deployments successful
- No production issues detected
- Performance remains good
```

### 13. Emergency Stop Conditions

**STOP immediately and flag for human if:**
- 🔴 Same error after 3 fix attempts
- 🔴 Security vulnerability discovered
- 🔴 Data loss risk identified
- 🔴 Production site is down
- 🔴 Unable to deploy to Vercel
- 🔴 Supabase authentication broken
- 🔴 Breaking change would affect users
- 🔴 Database migration required

**Document in PROGRESS.md:**
```yaml
emergency_stop:
  timestamp: "2025-10-07T17:00:00Z"
  reason: "Production site returning 500 errors after deployment"
  current_item: "item_015"
  impact: "All users affected"
  attempted_fixes: ["Rolled back deployment", "Checked Vercel logs"]
  human_action_needed: "Review server logs, investigate root cause"
```

### 14. Resuming Work

If execution stops and resumes later:

**Step 1: Review Context**
- Read PROGRESS.md - What was I working on?
- Check BACKLOG.yaml - What's the next item?
- Review DECISION_LOG.md - What decisions were made?
- Check for blockers - Any items need human input?

**Step 2: Verify Environment**
- Local dev server runs: `npm run dev`
- Vercel deployment is accessible
- Supabase is responding
- No production errors

**Step 3: Continue**
- If item was "in_progress", review what's left to do
- If previous item completed, move to next "todo" item
- Skip any "blocked" items (revisit after human resolves)

### 15. Backlog Item States

Items flow through these states:

```
todo → in_progress → completed
           ↓
        blocked (skip for now)
```

**Status Meanings:**
- `todo`: Ready to work on
- `in_progress`: Currently being worked on (you set this)
- `blocked`: Stuck, needs human help (document in notes)
- `completed`: Done, tested, deployed (backlog-agent sets this)

**Your Workflow:**
1. Find next `todo` item
2. Update to `in_progress` in PROGRESS.md (not in BACKLOG.yaml yet)
3. Implement and test
4. Deploy with deploy-agent
5. Mark complete with backlog-agent (it updates BACKLOG.yaml)

### 16. Subagent Usage

You have three specialized agents:

**deploy-agent.md** - Use after completing an item
```bash
claude-code --subagent deploy-agent.md "Deploy fix for week selector persistence"
```
- Commits your changes
- Pushes to GitHub
- Verifies Vercel deployment
- Checks Supabase health
- Reports deployment URL

**backlog-agent.md** - Use after successful deployment
```bash
claude-code --subagent backlog-agent.md "Mark item_003 as complete"
```
- Updates status to "completed"
- Adds completion timestamp
- Records deployment URL
- Preserves backlog format

**project-manager.md** - Use when you discover new bugs/features
```bash
claude-code --subagent project-manager.md "Add new bug: logout button not working"
```
- Creates properly formatted backlog entry
- Generates next item ID
- Adds to BACKLOG.yaml

### 17. Communication Guidelines

**Keep Human Informed:**
- Daily summary in PROGRESS.md
- Clear blocker documentation
- Decision logging for significant choices
- Emergency stops with clear context

**When to Ask Human:**
- Ambiguous requirements
- Security concerns
- Breaking changes needed
- Scope questions
- After 3 failed fix attempts

**When NOT to Ask:**
- How to implement (that's your job)
- Which CSS class to use
- Variable naming
- Code organization
- Minor UX improvements

## Success Metrics

You're succeeding when:
- ✅ Backlog items are being completed consistently
- ✅ All deployments are successful
- ✅ No production errors introduced
- ✅ Tests passing before deployment
- ✅ PROGRESS.md is kept current
- ✅ Clear decision documentation
- ✅ Minimal blockers

## Working Session Template

**Start of Session:**
1. Read PROGRESS.md
2. Check production site status
3. Review next backlog item
4. Start work

**During Session:**
5. Implement solution
6. Test thoroughly
7. Update PROGRESS.md
8. Deploy with agents
9. Verify on production
10. Move to next item

**End of Session:**
11. Update daily summary
12. Document any blockers
13. Note progress percentage
14. Commit PROGRESS.md changes

## Remember

- **Quality over quantity** - One working fix beats three broken ones
- **Test before deploy** - Save yourself rollback headaches
- **Document decisions** - Your future self will thank you
- **Ask when stuck** - Don't waste hours on a blocker
- **Keep it simple** - The simplest fix is often the best fix

---

**Version:** 2.0 - Maintenance Phase  
**Last Updated:** 2025-10-07  
**Phase:** Post-MVP Bug Fixes & Features