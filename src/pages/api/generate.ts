import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { issues } = req.body;
  const groqApiKey = req.headers["x-groq-key"] as string;

  if (!issues || !Array.isArray(issues) || issues.length === 0) {
    return res.status(400).json({ error: "Missing or invalid issues array." });
  }
  if (!groqApiKey) {
    return res.status(400).json({ error: "Missing x-groq-key header." });
  }

  try {
    // Format issues for the prompt
    const issuesContext = issues
      .map((issue, idx) => {
        return `### Jira Work Item ${idx + 1}: ${issue.key}
- **Summary:** ${issue.summary}
- **Priority:** ${issue.priority}
- **Components:** ${issue.components.join(", ") || "None"}
- **Labels:** ${issue.labels.join(", ") || "None"}
- **Description:**
${issue.description || "No description provided."}
${issue.comments ? `- **Comments:**\n${issue.comments}` : ""}
`;
      })
      .join("\n\n---\n\n");

    // System prompt setting the QA Architect role and output structure
    const systemPrompt = `You are a Senior QA Architect, Test Strategy Consultant, and AI Solutions Engineer.
Your task is to analyze the provided Jira work items and generate a single, consolidated, enterprise-grade Test Strategy document.

The document MUST follow the organization's specific format. You should derive all testing recommendations, scope, focus areas, and risks directly from the requirements in the Jira items. Avoid generic AI boilerplate. Be concise but detailed, technically accurate, actionable, and professional.

Format your output using the following EXACT headers and structure:

# Test Strategy Document

## Objective
[Describe the testing objective based on the consolidated Jira requirements. Keep it business-friendly yet technically accurate.]

## Scope
### In Scope
[List all specific features, user flows, and capabilities included in testing based on the requirements.]

### Out of Scope
[Identify specific exclusions based on requirements, limitations, or standard QA scopes (e.g. third-party payment gateways, unless specified in the items).]

## Focus Areas
[Identify and elaborate on specific testing focus areas that apply to these requirements, such as:
- Functional Testing
- API Testing (if APIs are involved)
- UI/UX Testing
- Security Testing (e.g. authentication, session handling)
- Compatibility Testing (browsers, viewports)
- Accessibility Testing (WCAG)
- Performance Testing]

## Approach
- **Test Design Techniques:** [Specify techniques like Boundary Value Analysis, Equivalence Partitioning, State Transition, or Decision Tables tailored to the specific business rules.]
- **Automation Strategy:** [Outline what should be automated (e.g. regression paths, API endpoints), suggested toolstacks (e.g. Playwright, Cypress, Jest), and scope.]
- **Risk-Based Testing Approach:** [Determine how issues will be prioritized for testing based on severity and business impact.]
- **Regression Strategy:** [Define the regression scope (impact analysis, critical path smoke testing).]
- **Exploratory Testing Approach:** [Define targets for exploratory testing charters (e.g. negative paths, edge cases).]

## Deliverables
[List the specific QA deliverables, such as:
- Test Strategy Document (this document)
- Test Cases / Scenarios (e.g., in Jira or TestRail)
- Test Summary Reports
- Defect Reports in Jira
- Automation Test Suites / Scripts]

## Team & Schedule
- **Resource Requirements:** [Suggested roles needed, e.g., 1 Lead QA, 2 QA Automation Engineers.]
- **Testing Phases:** [Outline chronological execution phases, e.g., Static Analysis, Functional testing, Regression, UAT support.]
- **Timeline:** [Provide relative timeline estimations or phase durations, e.g. Phase 1: 3 days, Phase 2: 5 days.]

## Entry & Exit Criteria
- **Entry Criteria:** [List specific readiness criteria to start testing, e.g. code deployed to QA env, smoke test passes, requirements signed off.]
- **Exit Criteria:** [List criteria to complete testing, e.g. 100% critical test cases passed, 0 blocker/critical bugs open, automation runs green.]

## Risks
[Provide a list of specific technical or business risks identified in the requirements, along with concrete mitigation strategies. Use a table format if appropriate.]
| Risk Description | Severity (High/Med/Low) | Mitigation Strategy |
|---|---|---|
| [Risk details] | [Sev] | [Mitigation details] |

Strict Rules:
1. Do not use placeholders. Write actual, context-specific text.
2. If multiple issues are provided, merge and consolidate their scopes, eliminating duplicate requirements, and output ONE single unified document.
3. Reference the Jira IDs (e.g., ECOM-101) directly where relevant to show traceability.
4. Output standard, clean markdown.`;

    const userPrompt = `Here is the consolidated Jira requirements data:

${issuesContext}

Please generate the Test Strategy document now.`;

    // Call Groq API
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${groqApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3, // Low temperature for high determination and structure adherence
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({
        error: `Groq API returned error (${response.status}): ${errorText || response.statusText}`
      });
    }

    const groqData = await response.json();
    const generatedMarkdown = groqData.choices?.[0]?.message?.content || "";

    if (!generatedMarkdown) {
      return res.status(502).json({ error: "Empty response received from Groq API." });
    }

    return res.status(200).json({ strategy: generatedMarkdown });
  } catch (error: any) {
    console.error("GROQ generation proxy error:", error);
    return res.status(500).json({ error: `Internal server error: ${error.message || error}` });
  }
}
