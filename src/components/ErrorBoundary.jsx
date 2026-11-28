import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from './ui/Button';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    if (typeof console !== 'undefined' && console.error) {
      console.error('SpendWise ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (typeof this.props.onRetry === 'function') {
      this.props.onRetry();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex min-h-[60vh] items-center justify-center p-6"
          role="alert"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-7 text-center shadow-sm dark:border-[#1E293B] dark:bg-[#111827]">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626] dark:bg-[#DC2626]/15 dark:text-[#F87171]">
              <AlertTriangle size={24} aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Something interrupted this view
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
              {this.state.error?.message ||
                'An unexpected rendering issue occurred. Your saved ledger and accounts remain intact.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <Button size="sm" onClick={this.handleReset}>
                <RefreshCw size={14} aria-hidden="true" />
                Retry View
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  window.location.href = '/dashboard';
                }}
              >
                <Home size={14} aria-hidden="true" />
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
