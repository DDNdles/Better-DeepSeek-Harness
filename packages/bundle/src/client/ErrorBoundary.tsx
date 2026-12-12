import React from 'react';

interface ErrorBoundaryProps {
  readonly label: string;
  readonly children: React.ReactNode;
}

interface ErrorBoundaryState {
  readonly error: Error | null;
}

export class ModuleErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error): void {
    console.error(`[better-deepseek-harness] UI error in ${this.props.label}:`, error);
  }

  override render(): React.ReactNode {
    if (this.state.error) {
      return (
        <div className="bdsh-error-box">
          <strong>{this.props.label}</strong>
          <span>{this.state.error.message}</span>
        </div>
      );
    }
    return this.props.children;
  }
}
