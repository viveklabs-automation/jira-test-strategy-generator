import React, { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import Layout from "@/components/Layout";
import Markdown from "markdown-to-jsx";

interface JiraIssue {
  key: string;
  summary: string;
  description: string;
  priority: string;
  components: string[];
  labels: string[];
  comments: string;
}

export default function Home() {
  const [jiraIds, setJiraIds] = useState("");
  const [isMockMode, setIsMockMode] = useState(false);
  const [hasConfig, setHasConfig] = useState(false);

  // Connection config loaded from localStorage
  const [jiraUrl, setJiraUrl] = useState("");
  const [jiraEmail, setJiraEmail] = useState("");
  const [jiraToken, setJiraToken] = useState("");
  const [groqKey, setGroqKey] = useState("");

  // UI Execution State
  const [isLoading, setIsLoading] = useState(false);
  const [progressMsg, setProgressMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  
  // Loaded issues list & strategy output
  const [fetchedIssues, setFetchedIssues] = useState<JiraIssue[]>([]);
  const [generatedStrategy, setGeneratedStrategy] = useState("");
  
  // Notification states
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Check if configuration exists
    const url = localStorage.getItem("tsb-jira-url") || "";
    const token = localStorage.getItem("tsb-jira-token") || "";
    const gKey = localStorage.getItem("tsb-groq-key") || "";
    const email = localStorage.getItem("tsb-jira-email") || "";

    setJiraUrl(url);
    setJiraEmail(email);
    setJiraToken(token);
    setGroqKey(gKey);

    if (url && token && gKey) {
      setHasConfig(true);
    }
  }, []);

  // Preset Mock Issues data matching the ECOM-101 and ECOM-102 description
  const mockIssues: Record<string, JiraIssue> = {
    "ECOM-101": {
      key: "ECOM-101",
      summary: "User Authentication & Security Flow",
      description: "Implement secure user login and credentials validation. Acceptance Criteria: 1. User should login successfully with valid email and password. 2. Password validation must check for length >= 8, containing at least one special character, one number, and one uppercase letter. 3. Implement 'Remember Me' feature using secure cookies. 4. Implement 'Forgot Password' link sending verification emails.",
      priority: "High",
      components: ["Authentication", "Security"],
      labels: ["critical", "sprint-3", "frontend", "backend"],
      comments: "[Comment by Lead Dev]: Security audit requires passwords to be salted and hashed.\n\n[Comment by Sec Engineer]: Remember me cookie must have HttpOnly and Secure flags."
    },
    "ECOM-102": {
      key: "ECOM-102",
      summary: "Main Landing Dashboard Widgets",
      description: "Implement the primary landing dashboard with dynamic widgets. Acceptance Criteria: 1. Welcome widget displaying username and last login time. 2. Recent Orders widget fetching and displaying the last 5 user orders. 3. Wishlist summary widget displaying items saved to wishlist. 4. Real-time notifications bell for status updates on shipments.",
      priority: "Medium",
      components: ["Dashboard", "Frontend"],
      labels: ["usability", "sprint-3", "frontend"],
      comments: "[Comment by QA Lead]: Need to test dashboard load latency under concurrent users to ensure loading is less than 1.5 seconds."
    }
  };

  const mockStrategyContent = `# Test Strategy Document

## Objective
The testing objective is to validate the secure user authentication flow and landing dashboard widgets for the Ecommerce portal. The goal is to ensure end-to-end functionality, high security, cross-browser compatibility, and acceptable performance latency before release.

## Scope
### In Scope
* User Authentication Flow (ECOM-101): Login verification, password rules validation, secure "Remember Me" cookie implementation, and "Forgot Password" verification emails.
* Landing Dashboard Widgets (ECOM-102): Rendering and data accuracy of Welcome widget, Recent Orders widget (last 5 orders), Wishlist summary, and real-time shipment notifications bell.
* Security aspects: Salting & hashing of passwords, and validating secure cookie attributes (HttpOnly, Secure).
* UI Layout and cross-browser responsiveness.

### Out of Scope
* Integration testing with real bank payment gateways (mocked endpoints only).
* Email server load testing (email delivery volume limits).
* Legacy browser support (e.g. Internet Explorer).

## Focus Areas
* **Functional Testing:** Verifying user credentials validation, password complexity constraints, widget rendering, and bell notification triggers.
* **API Testing:** Validating API endpoints for login requests, recent orders retrieval, and notifications.
* **UI Testing:** Verifying responsiveness of login pages and dashboard layout widgets on Chrome, Firefox, Safari, and Mobile Viewports.
* **Security Testing:** Validating cookie attributes, verifying password encryption mechanisms in backend logs, and input field sanitization.
* **Performance Testing:** Ensuring the Dashboard load time is under 1.5 seconds under standard concurrent user loads (ECOM-102).

## Approach
* **Test Design Techniques:** Equivalence Partitioning (valid/invalid emails), Boundary Value Analysis (password lengths: 7, 8, 9 characters), and State Transition (logged out, locked out, logged in).
* **Automation Strategy:** 
  - API testing using Jest.
  - End-to-end user flows (Login, Dashboard layout checks) automated using Playwright.
  - Integration into Jenkins CI/CD pipeline on every push.
* **Risk-Based Testing Approach:** Prioritize security and authentication testing (ECOM-101) as critical severity, followed by dashboard widget data retrieval (ECOM-102) as medium severity.
* **Regression Strategy:** Run a full automated smoke test suite on every deployment. Conduct manual impact analysis on authentication module changes.
* **Exploratory Testing Approach:** Exploratory testing targeting cookie hijacking scenarios, session timeouts, and intermittent network losses during dashboard API loads.

## Deliverables
* Test Strategy Document
* Automated Playwright Regression Suites
* Jira Bug Defect Reports
* Test Execution Summary & Performance Reports

## Team & Schedule
* **Resource Requirements:**
  - 1 QA Lead (Test planning, manual exploratory, security review)
  - 1 QA Automation Engineer (Playwright script writing, API testing)
* **Testing Phases:**
  - Phase 1: Static Analysis & Test Case Design (2 Days)
  - Phase 2: API & Core Functional Testing (4 Days)
  - Phase 3: Security & Performance Audits (2 Days)
  - Phase 4: Automation Script Development & Regression (3 Days)
* **Timeline:** Target testing cycle: 11 business days.

## Entry & Exit Criteria
* **Entry Criteria:**
  - User story requirements signed off.
  - Test environment ready and code built successfully.
  - Test data (users, dummy orders) created.
* **Exit Criteria:**
  - 100% of functional test cases executed.
  - No Blocker, Critical, or Major defects open.
  - Playwright automation runs show 95%+ pass rate.
  - Dashboard load time confirmed under 1.5 seconds.

## Risks
| Risk Description | Severity (High/Med/Low) | Mitigation Strategy |
|---|---|---|
| Insecure storage of "Remember Me" credentials (ECOM-101) | High | Implement cookies strictly with HttpOnly, Secure, and SameSite=Strict flags. |
| Slow loading of dashboard widgets (ECOM-102) | Medium | Implement Redis caching for recent orders API. Run early load test scripts. |
| Email server delays for password resets | Low | Mock the SMTP email delivery check at the gateway layer. |`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jiraIds) return;

    setErrorMsg("");
    setGeneratedStrategy("");
    setFetchedIssues([]);
    setIsLoading(true);

    const ids = jiraIds
      .split(",")
      .map((id) => id.trim())
      .filter((id) => id.length > 0);

    if (ids.length === 0) {
      setErrorMsg("Please enter valid Jira ID(s).");
      setIsLoading(false);
      return;
    }

    if (!isMockMode && !hasConfig) {
      setErrorMsg("Configuration is missing. Please click Settings on the sidebar to add your credentials.");
      setIsLoading(false);
      return;
    }

    try {
      const issuesList: JiraIssue[] = [];

      for (const id of ids) {
        setProgressMsg(`Fetching work item ${id}...`);
        
        if (isMockMode) {
          // Mock fetch
          await new Promise((resolve) => setTimeout(resolve, 800));
          const mockIssue = mockIssues[id];
          if (mockIssue) {
            issuesList.push(mockIssue);
          } else {
            // Generate generic mock issue if key is custom
            issuesList.push({
              key: id,
              summary: `Custom Feature Requirements for ${id}`,
              description: `This is a dynamically generated mock description for custom Jira key ${id}. It involves API calls, database read/writes, and frontend styling. Acceptance Criteria: 1. Service should process data correctly. 2. UI must display error messages. 3. System should scale to 100 concurrent requests.`,
              priority: "Medium",
              components: ["CustomModule"],
              labels: ["auto-generated"],
              comments: ""
            });
          }
        } else {
          // Real fetch
          const response = await fetch("/api/jira", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-jira-url": jiraUrl,
              "x-jira-email": jiraEmail,
              "x-jira-token": jiraToken,
            },
            body: JSON.stringify({ issueId: id }),
          });

          if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || `Failed to fetch Jira ID: ${id}`);
          }

          const parsedIssue = await response.json();
          issuesList.push(parsedIssue);
        }
      }

      setFetchedIssues(issuesList);

      // Consolidating & Generating
      setProgressMsg("Analyzing and generating Test Strategy...");
      
      if (isMockMode) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        // If they requested exactly ECOM-101, ECOM-102, give them the high-quality predefined doc
        setGeneratedStrategy(mockStrategyContent);
      } else {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-groq-key": groqKey,
          },
          body: JSON.stringify({ issues: issuesList }),
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || "Generation API error.");
        }

        const data = await response.json();
        setGeneratedStrategy(data.strategy);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred during execution.");
    } finally {
      setIsLoading(false);
      setProgressMsg("");
    }
  };

  const copyToClipboard = () => {
    if (!generatedStrategy) return;
    navigator.clipboard.writeText(generatedStrategy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadMarkdown = () => {
    if (!generatedStrategy) return;
    const blob = new Blob([generatedStrategy], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const filename = `Test_Strategy_${fetchedIssues.map(i => i.key).join("_") || "Document"}.md`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <Layout>
      <Head>
        <title>Dashboard - Test Strategy Buddy</title>
      </Head>

      <div className="page-header">
        <div className="page-title">
          <h1>🚀 Test Strategy Generator</h1>
          <p>Retrieve Jira requirements and compile professional QA Strategy documents using GROQ AI.</p>
        </div>
      </div>

      {!hasConfig && !isMockMode && (
        <div className="alert alert-info">
          ⚠️ <strong>API Credentials Needed:</strong> You have not configured your Jira and GROQ keys. 
          Go to <Link href="/settings" style={{ textDecoration: "underline", fontWeight: "600" }}>Settings</Link> to save them, or toggle the <strong>Mock Offline Mode</strong> below to test-drive the application instantly.
        </div>
      )}

      {errorMsg && (
        <div className="alert alert-danger">
          🛑 {errorMsg}
        </div>
      )}

      <div className="dashboard-grid">
        {/* Left Input Card */}
        <div className="glass-card">
          <h2 style={{ fontSize: "1.25rem", marginBottom: "1.5rem", fontWeight: 700 }}>
            Generate Request
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Jira Issue ID(s)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. ECOM-101, ECOM-102"
                value={jiraIds}
                onChange={(e) => setJiraIds(e.target.value)}
                disabled={isLoading}
                required
              />
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "4px", display: "block" }}>
                Enter single Jira ID or multiple separated by commas.
              </span>
            </div>

            <div className="form-group" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input
                type="checkbox"
                id="mock-mode-toggle"
                checked={isMockMode}
                onChange={(e) => setIsMockMode(e.target.checked)}
                disabled={isLoading}
                style={{ width: "16px", height: "16px", cursor: "pointer" }}
              />
              <label htmlFor="mock-mode-toggle" style={{ fontWeight: 500, cursor: "pointer", fontSize: "0.95rem" }}>
                🧪 Try with Mock Offline Mode (Skip API requirements)
              </label>
            </div>

            {isMockMode && (
              <div style={{ background: "rgba(124, 58, 237, 0.05)", border: "1px solid var(--border-color)", padding: "0.85rem", borderRadius: "8px", marginBottom: "1.5rem", fontSize: "0.85rem" }}>
                💡 <strong>Mock Mode Active:</strong> Try using keys <code>ECOM-101</code> and <code>ECOM-102</code> to simulate the authentication and dashboard widgets example.
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading || !jiraIds}
              style={{ width: "100%", padding: "1rem" }}
            >
              {isLoading ? "Generating..." : "⚡ Compile Test Strategy"}
            </button>
          </form>

          {/* Fetched issues progress / list */}
          {fetchedIssues.length > 0 && (
            <div style={{ marginTop: "2rem", borderTop: "1px solid var(--border-color)", paddingTop: "1.5rem" }}>
              <h3 style={{ fontSize: "0.95rem", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "1rem" }}>
                Analyzed Issues ({fetchedIssues.length})
              </h3>
              <div className="issue-chips">
                {fetchedIssues.map((issue) => (
                  <div key={issue.key} className="issue-chip success">
                    <strong>{issue.key}</strong>: {issue.summary}
                    <span className="badge badge-primary">{issue.priority}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Preview Card / Loader */}
        <div>
          {isLoading && (
            <div className="glass-card" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
              <div className="loader-container">
                <div className="loader-spinner" />
                <div className="loader-progress">{progressMsg}</div>
              </div>
            </div>
          )}

          {!isLoading && !generatedStrategy && (
            <div className="glass-card" style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: "400px", color: "var(--text-secondary)", textAlign: "center" }}>
              <span style={{ fontSize: "3rem", marginBottom: "1rem" }}>📄</span>
              <h3 style={{ fontWeight: 600, fontSize: "1.1rem" }}>No Strategy Generated Yet</h3>
              <p style={{ maxWidth: "300px", fontSize: "0.9rem", marginTop: "0.25rem" }}>
                Enter Jira work items on the left and compile to generate a customized strategy.
              </p>
            </div>
          )}

          {!isLoading && generatedStrategy && (
            <div className="document-viewer">
              {/* Document actions */}
              <div className="document-header-actions">
                <button className="btn btn-secondary" onClick={copyToClipboard}>
                  📋 {copied ? "Copied!" : "Copy Clipboard"}
                </button>
                <button className="btn btn-secondary" onClick={downloadMarkdown}>
                  📥 Download MD
                </button>
                <button className="btn btn-primary" onClick={handlePrintPDF}>
                  🖨️ Save as PDF
                </button>
              </div>

              {/* Rendered markdown body */}
              <div className="markdown-body">
                <Markdown>{generatedStrategy}</Markdown>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
