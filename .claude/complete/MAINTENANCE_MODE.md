# LexiLab Maintenance Mode - Simple Guide

## How It Works

1. **Add items** to `requirements/BACKLOG.yaml` (bugs, features, improvements)
2. **Claude works through them** from top to bottom
3. **Items get marked done** as they're completed
4. **Repeat** as needed

---

## Adding New Items

### Option 1: Edit BACKLOG.yaml Directly

Open `requirements/BACKLOG.yaml` and add items like this:

```yaml
- id: "item_003"
  title: "Points not updating after quiz completion"
  type: "bug"
  status: "todo"
  description: |
    After completing quiz, the points counter in the top-right corner
    doesn't update until page is refreshed. Database saves correctly.
  acceptance_criteria:
    - "Points update immediately after quiz"
    - "No page refresh needed"
  notes: "Probably missing state update"
  completed_date: null
```

### Option 2: Tell Claude

Just describe it to Claude:

```
Add to backlog: The week selector doesn't remember the last studied week 
after logout. When users log back in, it defaults to Week 1 instead of 
their last studied week. Should take about 30 minutes to fix.
```

Claude will format it properly and add it to BACKLOG.yaml.

---

## Working Through the Backlog

### Simple Command

```
Work through the backlog - do the next item
```

Claude will:
1. Read BACKLOG.yaml
2. Find first item with `status: "todo"`
3. Update to `status: "in_progress"`
4. Do the work
5. Test it
6. Mark as `status: "done"`
7. Add completion date
8. Move to next item

### Check Status

```
Show me the backlog status - what's done, what's in progress, what's next?
```

### Work on Specific Item

```
Work on item_005
```

---

## Item Types

- **bug** - Something broken that needs fixing
- **feature** - Something new to add
- **improvement** - Make something better/faster/cleaner

*(Just for organization - Claude treats them all the same)*

---

## Item Status

- **todo** - Not started yet
- **in_progress** - Claude is working on it
- **done** - Completed and tested

---

## Example Workflow

### Add 3 items to backlog:

```yaml
items:
  - id: "item_003"
    title: "Dark mode toggle not persisting"
    type: "bug"
    status: "todo"
    description: "Dark mode setting resets after logout"
    acceptance_criteria:
      - "Dark mode setting persists after logout"
    notes: ""
    completed_date: null
    
  - id: "item_004"
    title: "Add study timer to dashboard"
    type: "feature"
    status: "todo"
    description: "Show how long user has been studying in current session"
    acceptance_criteria:
      - "Timer shows MM:SS format"
      - "Timer visible on dashboard"
      - "Timer resets on logout"
    notes: "Teacher request"
    completed_date: null
    
  - id: "item_005"
    title: "Optimize leaderboard query speed"
    type: "improvement"
    status: "todo"
    description: "Leaderboard takes 3-4 seconds to load, should be under 1 second"
    acceptance_criteria:
      - "Leaderboard loads in under 1 second"
    notes: "Add database index on weekly_points"
    completed_date: null
```

### Tell Claude to work:

```
Work through the backlog items
```

### Claude works through them:

**Item 003:**
- Status changes to "in_progress"
- Claude fixes the dark mode bug
- Tests it
- Marks as "done" with date
- Adds resolution notes

**Item 004:**
- Status changes to "in_progress"
- Claude builds the timer feature
- Tests against criteria
- Marks as "done" with date

**Item 005:**
- And so on...

---

## When Items Are Done

Claude updates them like this:

```yaml
- id: "item_003"
  title: "Dark mode toggle not persisting"
  type: "bug"
  status: "done"
  description: "Dark mode setting resets after logout"
  acceptance_criteria:
    - "Dark mode setting persists after logout"
  notes: ""
  completed_date: "2025-10-20"
  resolution: |
    Fixed by updating the dark mode state to save to database immediately
    when toggled. Added useEffect hook to sync with database on mount.
    Tested with logout/login cycle - dark mode now persists correctly.
```

---

## Tips

### Keep Items Small
- Each item should take 30min - 4 hours
- If bigger, break into multiple items

### Be Specific
- Clear description of what needs to be done
- Clear acceptance criteria so Claude knows when it's done

### Reorder If Needed
- Important bug? Move it to the top
- Claude always works from top to bottom

### Archive Completed Items
- Once you have 20+ done items, move them to `BACKLOG_ARCHIVE.yaml`
- Keeps the file manageable

---

## Quick Reference

### Add Item
```
Add to backlog: [describe the bug/feature]
```

### Work Next Item
```
Work on the next backlog item
```

### Check Status
```
Show backlog summary
```

### Work Specific Item
```
Work on item_007
```

### Reorder Items
Just drag them around in BACKLOG.yaml - Claude works top to bottom

---

## That's It!

Simple queue system:
1. Add items
2. Claude works top to bottom
3. Items get done
4. Repeat

No complicated priority systems, sprints, or categories - just a simple list.