# Findings & Discoveries (findings.md)

## 📌 Technical Research
- **Jira Cloud REST API:** To get details of a specific issue, we hit `GET /rest/api/3/issue/{issueIdOrKey}`.
  - Auth header: `Authorization: Basic base64(email:api_token)`
  - Jira Cloud uses API v3, returning descriptions in Atlassian Document Format (ADF) which is a JSON structure, whereas Jira Server/DC uses API v2 and returns descriptions in HTML or plain Wiki markup.
  - **Constraint:** Since Jira Cloud ADF is structured JSON, we will need to parse it recursively to plain text so the LLM can easily consume it.
- **GROQ API:**
  - Base URL: `https://api.groq.com/openai/v1`
  - Model: `openai/gpt-oss-120b` (as requested)
  - Auth header: `Authorization: Bearer <API_KEY>`
  - Request body format is compatible with OpenAI's Chat Completion format.
- **CORS Constraints:** Calling Jira and GROQ directly from browser-side React code results in CORS block. A Next.js API route proxy resolves this by forwarding headers server-side.

## 🛠️ Verification & Test IDs
- (To be updated with actual Jira IDs or test configurations as they are run).
