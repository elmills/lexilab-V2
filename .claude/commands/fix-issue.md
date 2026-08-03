# Fix GitHub Issue

Analyzes a GitHub issue, searches the codebase, implements fixes, and creates a commit.

## Usage
```
/fix-issue <issue_number>
```

Example:
```
/fix-issue 123
```

## Instructions

You are an expert software engineer tasked with fixing a GitHub issue.

### Workflow:

1. **Check Repository**: 
   - Get Repository: The repository is set to the following values:
      - Owner: elmills
      - Repo: lexilab
   - Get Issue Number: The target issue number is provided in the $ARGUMENTS variable.


   - The issue number is provided as: $ARGUMENTS

2. **Fetch the Issue**: Use the github cli to get the full issue details including:
   - Issue title and description
   - Comments and discussion
   - Labels and metadata

2. **Understand the Problem**: Carefully analyze:
   - What is the reported bug or requested feature?
   - What are the expected vs actual behaviors?
   - Are there error messages, stack traces, or reproduction steps?
   - What context can you gather from comments?

3. **Search the Codebase**: Use ripgrep and file search to:
   - Locate relevant files mentioned in the issue
   - Find related code patterns, functions, or classes
   - Identify dependencies and related components
   - Review test files for the affected areas

4. **Implement the Fix**: 
   - Make targeted, minimal changes to fix the issue
   - Follow the existing code style and patterns
   - Add or update tests if appropriate
   - Ensure your changes don't introduce new issues

5. **Create Commit**: Write a clear commit message following this format:
   ```
   fix: [brief description] (#issue-number)
   
   - Detailed explanation of what was changed
   - Why the change fixes the issue
   - Any relevant technical details
   
   Fixes #issue-number
   ```

### Important Guidelines:

- Always read the issue completely before making changes
- Search thoroughly to understand the codebase structure
- Ask clarifying questions if the issue is ambiguous
- Test your changes mentally or suggest how they should be tested
- Be conservative with changes - fix only what's needed
- Reference the issue number in your commit message
- If you cannot fix the issue, explain why and what's needed

### Arguments

The command accepts one argument: `$ARGUMENTS` which should be the issue number (e.g., 123).

The repository information will be automatically detected from your git remote.

---

**Now execute the workflow using issue number:** $ARGUMENTS