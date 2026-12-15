import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { UniqueBackground } from '../UniqueBackground/UniqueBackground';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="relative flex min-h-screen items-center justify-center bg-[#161827] p-4 text-slate-100">
          <UniqueBackground />
          <div className="veloop-card-gold relative z-10 w-full max-w-md rounded-2xl p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-rose-400/30 bg-rose-500/10">
              <AlertTriangle className="h-7 w-7 text-rose-300" />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-white">
              Something Went Wrong
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              We ran into an issue loading your VELOOP Rewards account. Please reload to try again.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="veloop-gold-btn mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold"
            >
              <RefreshCw className="h-4 w-4" />
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
