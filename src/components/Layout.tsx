import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">("dark"); // Default to dark for a premium look
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load theme from localStorage
    const savedTheme = localStorage.getItem("tsb-theme") as "light" | "dark" | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    } else {
      // Default to dark, set attribute
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("tsb-theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  };

  if (!mounted) {
    return <div style={{ backgroundColor: "#0a0a0a", minHeight: "100vh" }} />;
  }

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div>
          <div className="sidebar-brand">
            <span className="brand-icon">🤖</span>
            <span className="brand-text">Strategy Buddy</span>
          </div>

          <nav className="nav-menu">
            <Link href="/" className={`nav-item ${router.pathname === "/" ? "active" : ""}`}>
              <span>📄</span>
              <span>Generator</span>
            </Link>

            <Link href="/settings" className={`nav-item ${router.pathname === "/settings" ? "active" : ""}`}>
              <span>⚙️</span>
              <span>Settings</span>
            </Link>
          </nav>
        </div>

        <div className="sidebar-footer">
          <button className="theme-toggle-btn" onClick={toggleTheme}>
            <span>{theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}</span>
          </button>
          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textAlign: "center" }}>
            v1.0.0
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
