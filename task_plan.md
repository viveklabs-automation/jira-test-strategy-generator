# Task Plan: Test Strategy Buddy (task_plan.md)

## Phase 1: Project Setup (Vite / Next.js Bootstrapping)
- [ ] Initialize Next.js app with TypeScript.
- [ ] Configure `package.json` with necessary packages (JS-PDF, markdown-to-jsx, etc.).
- [ ] Setup folder structure (`src/components`, `src/pages`, `src/utils`, `src/styles`).

## Phase 2: Design System & Styling (S - Stylize)
- [ ] Create `globals.css` with CSS variables for Light & Dark themes.
- [ ] Implement layout framework (Sidebar/Header/Main view) with premium aesthetics.
- [ ] Add smooth micro-animations, loading animations, and transitions.

## Phase 3: Settings & Local Storage
- [ ] Create Settings interface.
- [ ] Implement secure retrieval/save of settings in `localStorage` with masking.
- [ ] Add API validation feedback (Check Connection button).

## Phase 4: Jira Integration (L - Link)
- [ ] Build `/api/jira` proxy endpoint to query Jira REST API.
- [ ] Implement parser to extract: summary, description, requirements, priority, etc.
- [ ] Add logic to consolidate duplicate or overlapping details when multiple Jira IDs are provided.

## Phase 5: AI Integration & Generation
- [ ] Build `/api/generate` proxy endpoint to query GROQ API.
- [ ] Configure system prompt for QA Architect persona using model `openai/gpt-oss-120b`.
- [ ] Render the strategy dynamically inside the browser.

## Phase 6: Document Actions & Exports
- [ ] Implement "Copy to Clipboard".
- [ ] Implement "Download as Markdown".
- [ ] Implement "Download as PDF" with page styling.

## Phase 7: Verification & Final Polish
- [ ] Run typescript checks.
- [ ] Validate light/dark theme persistence.
- [ ] Perform mock and integration test runs.
