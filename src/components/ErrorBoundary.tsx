import React from 'react';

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
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected rendering error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0A0E17] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-400/[0.14] rounded-md p-6 space-y-3">
            <h1 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              مُرقاب | Morqab Interface Recovery
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0C2B36] hover:bg-[#103846] rounded-md cursor-pointer"
            >
              Reload Dashboard
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
