import React from "react";

type State = {
  hasError: boolean;
  error?: Error | null;
  info?: string;
};

export default class ErrorBoundary extends React.Component<{}, State> {
  constructor(props: {}) {
    super(props);
    this.state = { hasError: false, error: null, info: undefined };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // log to console and keep stack for display
    console.error("ErrorBoundary caught:", error, info);
    this.setState({ info: info.componentStack });
  }

  copyErrorToClipboard = async () => {
    const text = `${this.state.error?.message ?? ""}\n\n${this.state.info ?? ""}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children as React.ReactElement;
    }

    return (
      <div style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
        <h1 style={{ marginBottom: 8 }}>Application error</h1>
        <p style={{ color: "#b91c1c", marginBottom: 12 }}>
          An error occurred while loading the page — details below.
        </p>

        <div
          style={{
            background: "#111827",
            color: "#e5e7eb",
            padding: 12,
            borderRadius: 8,
            whiteSpace: "pre-wrap",
            fontSize: 13,
          }}
        >
          <strong>Message:</strong> {this.state.error?.message ?? "Unknown error"}
          {"\n\n"}
          <strong>Stack / Component trace:</strong>
          {"\n"}
          {this.state.info ?? "No stack available"}
        </div>

        <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
          <button
            onClick={() => { window.location.reload(); }}
            style={{ padding: "8px 12px", borderRadius: 6, background: "#2563eb", color: "white", border: "none" }}
          >
            Reload
          </button>
          <button
            onClick={this.copyErrorToClipboard}
            style={{ padding: "8px 12px", borderRadius: 6, background: "#374151", color: "white", border: "none" }}
          >
            Copy error
          </button>
        </div>

        <div
          style={{ marginTop: 12, color: "#9ca3af", fontSize: 13 }}
        >
          After copying, paste the error here or open DevTools → Console and paste the first error line.
        </div>
      </div>
    );
  }
}
