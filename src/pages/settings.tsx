import React, { useState, useEffect } from "react";
import Head from "next/head";
import Layout from "@/components/Layout";

export default function Settings() {
  const [jiraUrl, setJiraUrl] = useState("");
  const [jiraEmail, setJiraEmail] = useState("");
  const [jiraToken, setJiraToken] = useState("");
  const [groqKey, setGroqKey] = useState("");

  // UI state feedback
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [jiraTestId, setJiraTestId] = useState("");
  const [jiraTestStatus, setJiraTestStatus] = useState<{ state: "idle" | "loading" | "success" | "error"; message?: string }>({ state: "idle" });
  const [groqTestStatus, setGroqTestStatus] = useState<{ state: "idle" | "loading" | "success" | "error"; message?: string }>({ state: "idle" });

  useEffect(() => {
    // Load config from localStorage
    setJiraUrl(localStorage.getItem("tsb-jira-url") || "");
    setJiraEmail(localStorage.getItem("tsb-jira-email") || "");
    setJiraToken(localStorage.getItem("tsb-jira-token") || "");
    setGroqKey(localStorage.getItem("tsb-groq-key") || "");
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem("tsb-jira-url", jiraUrl.trim());
      localStorage.setItem("tsb-jira-email", jiraEmail.trim());
      localStorage.setItem("tsb-jira-token", jiraToken.trim());
      localStorage.setItem("tsb-groq-key", groqKey.trim());
      
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch (err) {
      setSaveStatus("error");
    }
  };

  const testJiraConnection = async () => {
    if (!jiraUrl) {
      setJiraTestStatus({ state: "error", message: "Jira URL is required for testing connection." });
      return;
    }
    if (!jiraTestId) {
      setJiraTestStatus({ state: "error", message: "Enter a test Jira ID (e.g. ECOM-101) to verify connection." });
      return;
    }

    setJiraTestStatus({ state: "loading" });

    try {
      const response = await fetch("/api/jira", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-jira-url": jiraUrl.trim(),
          "x-jira-email": jiraEmail.trim(),
          "x-jira-token": jiraToken.trim(),
        },
        body: JSON.stringify({ issueId: jiraTestId.trim() }),
      });

      const data = await response.json();

      if (response.ok) {
        setJiraTestStatus({
          state: "success",
          message: `Success! Successfully fetched issue [${data.key}]: "${data.summary}"`,
        });
      } else {
        setJiraTestStatus({
          state: "error",
          message: data.error || "Failed to fetch issue from Jira.",
        });
      }
    } catch (err: any) {
      setJiraTestStatus({
        state: "error",
        message: `Network error: ${err.message || err}`,
      });
    }
  };

  const testGroqConnection = async () => {
    if (!groqKey) {
      setGroqTestStatus({ state: "error", message: "GROQ API Key is required for testing connection." });
      return;
    }

    setGroqTestStatus({ state: "loading" });

    try {
      // Send a minimal mock issue to GROQ api to verify keys and model response
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-groq-key": groqKey.trim(),
        },
        body: JSON.stringify({
          issues: [
            {
              key: "CONN-TEST",
              summary: "Connection Verification",
              description: "This is a connectivity test.",
              priority: "Low",
              components: [],
              labels: [],
              comments: "",
            },
          ],
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setGroqTestStatus({
          state: "success",
          message: "Success! GROQ API authentication and model connectivity are valid.",
        });
      } else {
        setGroqTestStatus({
          state: "error",
          message: data.error || "Failed to connect to GROQ API.",
        });
      }
    } catch (err: any) {
      setGroqTestStatus({
        state: "error",
        message: `Network error: ${err.message || err}`,
      });
    }
  };

  return (
    <Layout>
      <Head>
        <title>Settings - Test Strategy Buddy</title>
      </Head>

      <div className="page-header">
        <div className="page-title">
          <h1>⚙️ Configuration Settings</h1>
          <p>Configure credentials and API connection details. Secrets are saved locally in your browser.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Settings Form */}
        <div className="glass-card">
          <h2 style={{ fontSize: "1.25rem", marginBottom: "1.5rem", fontWeight: 700 }}>
            API Credentials
          </h2>
          
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">Jira Base URL</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://your-domain.atlassian.net"
                value={jiraUrl}
                onChange={(e) => setJiraUrl(e.target.value)}
                required
              />
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "4px", display: "block" }}>
                Make sure to include https:// (e.g. for Jira Cloud or Jira Server).
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">Jira User Email</label>
              <input
                type="email"
                className="form-input"
                placeholder="user@company.com"
                value={jiraEmail}
                onChange={(e) => setJiraEmail(e.target.value)}
              />
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "4px", display: "block" }}>
                Leave empty if using a Personal Access Token (PAT) for Jira Server/Data Center.
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">Jira API Token / PAT</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••••••••••••••••••"
                value={jiraToken}
                onChange={(e) => setJiraToken(e.target.value)}
                required
              />
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "4px", display: "block" }}>
                API Token for Jira Cloud, or Personal Access Token (PAT) for Jira Server.
              </span>
            </div>

            <div className="form-group" style={{ marginBottom: "2rem" }}>
              <label className="form-label">GROQ API Key</label>
              <input
                type="password"
                className="form-input"
                placeholder="gsk_••••••••••••••••••••••••"
                value={groqKey}
                onChange={(e) => setGroqKey(e.target.value)}
                required
              />
            </div>

            <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
              <button type="submit" className="btn btn-primary">
                💾 Save Settings
              </button>

              {saveStatus === "success" && (
                <div className="alert alert-success" style={{ margin: 0, padding: "0.5rem 1rem" }}>
                  Saved successfully!
                </div>
              )}
              {saveStatus === "error" && (
                <div className="alert alert-danger" style={{ margin: 0, padding: "0.5rem 1rem" }}>
                  Failed to save.
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Connection Testing Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {/* Test Jira Connection */}
          <div className="glass-card" style={{ marginBottom: 0 }}>
            <h2 style={{ fontSize: "1.25rem", marginBottom: "1rem", fontWeight: 700 }}>
              Test Jira Integration
            </h2>
            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
              Enter a real Jira issue ID to verify that URL and credentials can connect successfully.
            </p>

            <div className="form-group">
              <label className="form-label">Test Jira ID</label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. ECOM-101"
                  value={jiraTestId}
                  onChange={(e) => setJiraTestId(e.target.value)}
                  style={{ maxWidth: "200px" }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={testJiraConnection}
                  disabled={jiraTestStatus.state === "loading" || !jiraUrl}
                >
                  {jiraTestStatus.state === "loading" ? "Verifying..." : "⚡ Test Connection"}
                </button>
              </div>
            </div>

            {jiraTestStatus.state === "loading" && (
              <div className="loader-container" style={{ padding: "1rem" }}>
                <div className="loader-spinner" style={{ width: "24px", height: "24px" }} />
              </div>
            )}

            {jiraTestStatus.state === "success" && (
              <div className="alert alert-success" style={{ fontSize: "0.9rem" }}>
                {jiraTestStatus.message}
              </div>
            )}

            {jiraTestStatus.state === "error" && (
              <div className="alert alert-danger" style={{ fontSize: "0.9rem" }}>
                {jiraTestStatus.message}
              </div>
            )}
          </div>

          {/* Test GROQ Connection */}
          <div className="glass-card" style={{ marginBottom: 0 }}>
            <h2 style={{ fontSize: "1.25rem", marginBottom: "1rem", fontWeight: 700 }}>
              Test GROQ Integration
            </h2>
            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
              Test GROQ connectivity to verify model <code>openai/gpt-oss-120b</code> is active and your key is valid.
            </p>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={testGroqConnection}
              disabled={groqTestStatus.state === "loading" || !groqKey}
            >
              {groqTestStatus.state === "loading" ? "Verifying..." : "⚡ Test GROQ Model"}
            </button>

            {groqTestStatus.state === "loading" && (
              <div className="loader-container" style={{ padding: "1rem" }}>
                <div className="loader-spinner" style={{ width: "24px", height: "24px" }} />
              </div>
            )}

            {groqTestStatus.state === "success" && (
              <div className="alert alert-success" style={{ fontSize: "0.9rem", marginTop: "1rem" }}>
                {groqTestStatus.message}
              </div>
            )}

            {groqTestStatus.state === "error" && (
              <div className="alert alert-danger" style={{ fontSize: "0.9rem", marginTop: "1rem" }}>
                {groqTestStatus.message}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
