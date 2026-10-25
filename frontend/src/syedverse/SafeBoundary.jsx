import { Component } from "react";

/** Error boundary that renders `fallback` (and reports once) instead of crashing the tree. */
export default class SafeBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    this.props.onError?.(error);
    if (import.meta.env.DEV) console.warn("[SYEDVERSE] recovered from error:", error);
  }

  render() {
    if (this.state.error) {
      const { fallback } = this.props;
      return typeof fallback === "function" ? fallback(this.state.error) : (fallback ?? null);
    }
    return this.props.children;
  }
}
