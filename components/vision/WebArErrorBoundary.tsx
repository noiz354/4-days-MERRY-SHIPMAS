"use client";

import { Component, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { failed: boolean };

/**
 * Thin guard around the lazy WebAR scene: a WebGL/R3F failure (including a
 * lost GL context) degrades silently to the Canvas 2D overlay instead of
 * crashing `/trip/vision`.
 */
export class WebArErrorBoundary extends Component<Props, State> {
  override state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  override componentDidCatch(): void {
    // Intentionally silent: fallback is the 2D overlay the user already sees.
  }

  override render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}
