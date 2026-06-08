# Project Constitution: Test Strategy Buddy (LLM.md)

This file acts as the project constitution, detailing the data schemas, architectural invariants, and behavioral rules of the application.

---

## 📋 Data Schemas

### 1. Settings Schema (Stored in localStorage)
```json
{
  "jiraBaseUrl": "https://your-domain.atlassian.net",
  "jiraEmail": "user@example.com",
  "jiraToken": "API_TOKEN_STRING",
  "groqApiKey": "gsk_...",
  "theme": "light" | "dark"
}
```

### 2. Jira Issue Payload (From Jira REST API proxy)
We request fields: `summary`, `description`, `priority`, `components`, `labels`, `issuelink`, `subtasks`, `comment`.
```json
{
  "id": "ECOM-101",
  "key": "ECOM-101",
  "fields": {
    "summary": "Implement Login Flow",
    "description": "As a user, I want to login...",
    "priority": {
      "name": "High"
    },
    "components": [
      { "name": "Authentication" }
    ],
    "labels": ["security", "frontend"],
    "subtasks": []
  }
}
```

### 3. Consolidated Requirement Schema (Sent to GROQ)
```json
{
  "issues": [
    {
      "key": "ECOM-101",
      "summary": "Implement Login Flow",
      "description": "...",
      "priority": "High",
      "components": ["Authentication"],
      "labels": ["security", "frontend"]
    }
  ],
  "unifiedSummary": "Merged requirement descriptions..."
}
```

### 4. Generated Test Strategy Schema (Output)
A Markdown document with the following headers:
- `# Test Strategy Document`
- `## Objective`
- `## Scope`
  - `### In Scope`
  - `### Out of Scope`
- `## Focus Areas`
- `## Approach`
- `## Deliverables`
- `## Team & Schedule`
- `## Entry & Exit Criteria`
- `## Risks`

---

## 🏛️ Architectural Invariants
1. **Next.js & TypeScript:** Built using Next.js (Pages Router) and strictly typed TypeScript.
2. **Client-Side Storage:** Jira credentials and GROQ API keys are stored solely in the user's browser `localStorage`. They are never stored on a server.
3. **CORS Bypass Proxy:** Next.js API endpoints (`/api/jira` and `/api/generate`) act as proxies, using credentials passed from the client side in request headers (e.g. custom headers like `x-jira-url`, `x-jira-email`, `x-jira-token`, `x-groq-key`) to perform requests to Jira and GROQ servers.
4. **Separation of Concerns:** Business logic for merging Jira issues and compiling prompts is isolated in helpers/services.

---

## ⚙️ Behavioral Rules
1. **Zero hardcoded credentials:** Absolutely no keys, usernames, or domains must be checked into git.
2. **Graceful degradation:** If Jira or GROQ is unavailable, display user-friendly error messages specifying the issue (e.g., "Invalid Jira API Token", "Rate Limit Exceeded on GROQ").
3. **Aesthetic Excellence:** Modern, responsive UI using harmonious HSL-based styling, supporting dark and light themes, and smooth micro-animations.
4. **No Placeholders:** Ensure the application is fully functional. If mock data is needed for local fallback testing, provide toggleable mock controls.
