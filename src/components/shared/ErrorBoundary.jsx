import { Component } from "react";

/**
 * Error boundary that catches render errors in child components
 * and displays a fallback UI instead of crashing the entire app.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    if (typeof window !== "undefined") {
      const errorLog = JSON.parse(localStorage.getItem("trilok_error_log") || "[]");
      errorLog.push({
        message: error?.message,
        stack: error?.stack?.slice(0, 500),
        component: errorInfo?.componentStack?.slice(0, 300),
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem("trilok_error_log", JSON.stringify(errorLog.slice(-10)));
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#080b12", fontFamily: "'Outfit', sans-serif" }}>
          <div style={{ background: "#111927", border: "1px solid #1e2d42", borderRadius: 12, padding: 40, maxWidth: 480, textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
            <h2 style={{ color: "#e8eef6", fontSize: 20, fontWeight: 700, margin: "0 0 8px" }}>Something went wrong</h2>
            <p style={{ color: "#6b8aaa", fontSize: 14, margin: "0 0 20px" }}>
              {this.state.error?.message || "An unexpected error occurred."}
            </p>
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); window.location.hash = "dashboard"; }}
              style={{ background: "#1a8cff", color: "#fff", border: "none", borderRadius: 8, padding: "10px 24px", cursor: "pointer", fontSize: 14, fontWeight: 600, fontFamily: "inherit" }}
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
