import { Component, type ErrorInfo, type ReactNode } from 'react';
import { DAYAH_ASSETS } from '../data/defaultContent';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Terjadi kesalahan pada tampilan aplikasi.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled application error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#E8F5EC] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#A9D3B8] rounded-xl p-8 text-center">
            <img
              src={DAYAH_ASSETS.logoDayah}
              alt="Logo Dayah Darul Falah"
              className="w-16 h-16 object-contain mx-auto mb-5"
              referrerPolicy="no-referrer"
            />
            <h1 className="font-display text-2xl font-bold text-[#0A3C22] mb-2">
              Halaman Mengalami Kendala
            </h1>
            <p className="text-sm text-[#234734] mb-6 leading-relaxed">
              Mohon maaf, terjadi gangguan tak terduga. Silakan muat ulang halaman untuk melanjutkan.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B6637] hover:bg-[#084F2A] rounded-lg transition-colors cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
