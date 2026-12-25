import { Component } from "react";
import { BrokenPage } from "@/components/layout/BrokenPage";

/**
 * Shows a message in place of a page that failed to load or crashed, until
 * `resetKey` changes.
 */
export class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate({ resetKey }) {
    if (this.state.failed && resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  render() {
    return this.state.failed ? <BrokenPage /> : this.props.children;
  }
}
