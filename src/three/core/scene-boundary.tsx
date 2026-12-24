"use client";

import { Component, type ReactNode } from "react";

/** If a scene fails to load or render, drop it and leave the static backdrop in place. */
export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
