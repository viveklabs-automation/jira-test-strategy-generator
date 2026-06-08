# Test Strategy Buddy 🤖🚀

**Test Strategy Buddy** is a lightweight, responsive React + TypeScript web application built with Next.js and Node.js. It automatically retrieves Jira work item requirements via the Jira REST API, consolidates requirements across multiple tickets, and utilizes the GROQ API (powered by the `openai/gpt-oss-120b` model) to compile professional, enterprise-grade QA Test Strategy documents.

---

## ✨ Features

- **Jira REST API Integration:** Fetches work item summary, description, priority, components, labels, and comments. Dynamically parses Atlassian Document Format (ADF) from Jira Cloud (API v3) and falls back to text/HTML for Jira Server/Data Center (API v2).
- **GROQ AI Generation:** Integrates with the `openai/gpt-oss-120b` model to analyze requirements and generate structured test plans based on a QA Architect persona.
- **Requirement Consolidation:** Automatically merges and deduplicates overlapping scopes, risks, and functional areas when multiple Jira IDs (separated by commas) are inputted.
- **Persistent Local Settings:** Securely saves all API endpoints, credentials, and dark/light mode configurations in browser `localStorage`.
- **API Connectivity Testers:** Inline connectivity validations for testing credentials with Jira issues and GROQ models before committing to full generation.
- **Report Actions:** Copy strategy to clipboard, download as Markdown (`.md`), or Print/Save to PDF with specialized clean paper styles.
- **Mock Offline Mode:** Allows complete application simulation (fetching issues and generating documents) without requiring any active API keys.

---

## 🛠️ Technology Stack

- **Frontend:** React, TypeScript, Next.js Pages Router
- **Backend Proxy:** Next.js Server-less Node.js API Routes (bypasses browser CORS policy for Jira and GROQ)
- **Styling:** Custom HSL CSS variables, glassmorphism, smooth micro-animations, and dynamic print rules
- **Markdown Parsing:** `markdown-to-jsx`

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Start the local development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your web browser.

### Building for Production

Compile the project and bundle code using Turbopack:
```bash
npm run build
```

To run the production build server locally:
```bash
npm run start
```

---

## 📂 File Structure

```text
├── src/
│   ├── components/
│   │   └── Layout.tsx        # Persistent Sidebar structure & Theme Switch
│   ├── pages/
│   │   ├── _app.tsx          # App Entry
│   │   ├── _document.tsx     # Custom Document Template
│   │   ├── index.tsx         # Main Dashboard & Generator UI
│   │   ├── settings.tsx      # Configuration forms & verify buttons
│   │   └── api/
│   │       ├── jira.ts       # Backend proxy for Jira fetch (CORS bypass)
│   │       └── generate.ts   # Backend proxy for GROQ API completions
│   └── styles/
│       └── globals.css       # Core styles, animations, dark/light theme, and print rules
```
