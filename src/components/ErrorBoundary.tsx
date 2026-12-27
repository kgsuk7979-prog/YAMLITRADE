import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error): void {
    console.error('YALITRADE ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-[#060A18] text-[#F1F5FF] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-[#0B1124] border border-[#1E2D54] p-6 text-center space-y-4">
            <h1 className="text-lg font-bold text-white">YALITRADE</h1>
            <p className="text-sm text-[#93A4CB]">
              Something went wrong while communicating with the database. Please refresh and try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-11 px-6 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-sm font-semibold cursor-pointer"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
