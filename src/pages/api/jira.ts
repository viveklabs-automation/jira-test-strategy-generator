import type { NextApiRequest, NextApiResponse } from "next";

// Helper to recursively parse Atlassian Document Format (ADF) to plain Markdown/Text
function parseADF(node: any): string {
  if (!node) return "";
  
  if (node.type === "text") {
    let text = node.text || "";
    // Apply bold or italic formatting markers if present in marks
    if (node.marks && Array.isArray(node.marks)) {
      for (const mark of node.marks) {
        if (mark.type === "strong") {
          text = `**${text}**`;
        } else if (mark.type === "em") {
          text = `*${text}*`;
        } else if (mark.type === "code") {
          text = `\`${text}\``;
        }
      }
    }
    return text;
  }

  let textContent = "";
  if (node.content && Array.isArray(node.content)) {
    for (const child of node.content) {
      textContent += parseADF(child);
    }
  }

  // Formatting spacing and tags based on node type
  switch (node.type) {
    case "paragraph":
      return `${textContent}\n\n`;
    case "heading":
      const level = node.attrs?.level || 1;
      const hashes = "#".repeat(level);
      return `${hashes} ${textContent}\n\n`;
    case "listItem":
      return `* ${textContent}\n`;
    case "bulletList":
    case "orderedList":
      return `${textContent}\n`;
    case "codeBlock":
      const lang = node.attrs?.language || "";
      return `\`\`\`${lang}\n${textContent}\n\`\`\`\n\n`;
    case "blockquote":
      return `> ${textContent.trim()}\n\n`;
    case "hardBreak":
      return "\n";
    default:
      return textContent;
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { issueId } = req.body;
  const jiraUrl = req.headers["x-jira-url"] as string;
  const jiraEmail = req.headers["x-jira-email"] as string;
  const jiraToken = req.headers["x-jira-token"] as string;

  if (!issueId) {
    return res.status(400).json({ error: "Missing issueId parameter." });
  }
  if (!jiraUrl) {
    return res.status(400).json({ error: "Missing x-jira-url header." });
  }

  try {
    // Determine whether to use base64 basic auth (Cloud) or Bearer/PAT auth
    // If jiraEmail is provided, we do basic auth (email:token). If not, we do Bearer token.
    const headers: HeadersInit = {
      "Accept": "application/json",
      "Content-Type": "application/json",
    };

    if (jiraEmail && jiraToken) {
      const authBase64 = Buffer.from(`${jiraEmail}:${jiraToken}`).toString("base64");
      headers["Authorization"] = `Basic ${authBase64}`;
    } else if (jiraToken) {
      // Personal Access Token support for Jira Server / Data Center
      headers["Authorization"] = `Bearer ${jiraToken}`;
    }

    // Try API v3 (Jira Cloud standard)
    const cleanUrl = jiraUrl.replace(/\/$/, "");
    let response = await fetch(`${cleanUrl}/rest/api/3/issue/${issueId}?expand=comment`, {
      method: "GET",
      headers,
    });

    let isV2 = false;
    if (response.status === 404 || response.status === 405) {
      // Fallback to API v2 (Jira Server/DC standard)
      response = await fetch(`${cleanUrl}/rest/api/2/issue/${issueId}?expand=comment`, {
        method: "GET",
        headers,
      });
      isV2 = true;
    }

    if (!response.ok) {
      const errorMsg = await response.text();
      return res.status(response.status).json({
        error: `Jira API returned error (${response.status}): ${errorMsg || response.statusText}`
      });
    }

    const data = await response.json();
    const fields = data.fields || {};

    // Parse description dynamically
    let descriptionText = "";
    const description = fields.description;
    if (description) {
      if (typeof description === "string") {
        descriptionText = description;
      } else if (typeof description === "object") {
        // Parse ADF (Jira Cloud JSON format)
        descriptionText = parseADF(description);
      }
    }

    // Extract Priority
    const priority = fields.priority?.name || "None";

    // Extract Labels
    const labels: string[] = Array.isArray(fields.labels) ? fields.labels : [];

    // Extract Components
    const components: string[] = Array.isArray(fields.components)
      ? fields.components.map((c: any) => c.name)
      : [];

    // Extract Comments
    let commentsText = "";
    const commentsList = fields.comment?.comments;
    if (Array.isArray(commentsList) && commentsList.length > 0) {
      commentsText = commentsList
        .map((comment: any) => {
          const author = comment.author?.displayName || "User";
          const body = typeof comment.body === "string"
            ? comment.body
            : parseADF(comment.body);
          return `[Comment by ${author}]: ${body.trim()}`;
        })
        .join("\n\n");
    }

    // Standardize issue response format for client usage
    const parsedIssue = {
      key: data.key,
      summary: fields.summary || "",
      description: descriptionText.trim(),
      priority,
      labels,
      components,
      comments: commentsText.trim(),
      rawFields: fields // Include other raw fields in case client needs them
    };

    return res.status(200).json(parsedIssue);
  } catch (error: any) {
    console.error("Jira API proxy error:", error);
    return res.status(500).json({ error: `Internal server error: ${error.message || error}` });
  }
}
