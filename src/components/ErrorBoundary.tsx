import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'حدث خطأ غير متوقع في التطبيق.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#070912] text-slate-100 flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-[#0d1120] border border-white/10 rounded-2xl p-8 text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-violet-500/15 text-violet-300 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="font-display text-xl font-bold mb-2">تعذر عرض هذه الصفحة</h1>
            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
              واجه التطبيق مشكلة مؤقتة أثناء التحميل. يمكنك إعادة المحاولة لتحديث الواجهة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="gz-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              إعادة التحميل
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
