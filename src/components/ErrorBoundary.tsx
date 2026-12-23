import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let message = 'एपमा समस्या आयो। कृपया पेज फेरि लोड गर्नुहोस्।';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error?.toLowerCase().includes('permission')) {
        message = 'तपाईंलाई यो जानकारी हेर्ने वा बदल्ने अनुमति छैन। कृपया सही खाताबाट लगइन गर्नुहोस्।';
      }
    } catch {
      // keep friendly default message
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen bg-[#F6F3E8] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl border border-[#D9B8B0] bg-[#FFFCF4] p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDECE8] text-[#B32E1C]">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-[#261E16]">केही समस्या देखियो</h1>
          <p className="text-sm leading-relaxed text-[#5A4D40]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#216835] px-5 text-sm font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span>फेरि खोल्नुहोस्</span>
          </button>
        </div>
      </div>
    );
  }
}
