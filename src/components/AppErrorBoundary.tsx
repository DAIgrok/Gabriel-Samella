import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class AppErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare props: ErrorBoundaryProps;
  declare setState: (nextState: Partial<ErrorBoundaryState>) => void;

  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Erro inesperado ao renderizar esta tela.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[Nosso Mundo] Erro capturado pela proteção global:', error, info.componentStack);
  }

  handleRecover = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  handleReloadPage = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-[100dvh] w-full bg-[#050816] text-slate-100 flex items-center justify-center p-5">
        <div className="w-full max-w-md rounded-[28px] p-7 text-center bg-gradient-to-b from-[#170a2e] to-[#0a0418] border border-white/15 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.22)] space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-[#7c3aed]/35 to-[#e11d74]/35 border border-pink-300/35 flex items-center justify-center shadow-[0_0_28px_rgba(225,29,116,0.28)]">
            <Sparkles className="w-6 h-6 text-[#e8c589]" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold text-white font-display">
              Algo tropeçou por um segundo
            </h1>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              Todas as suas fotos, cartas, moedas e conquistas estão salvas e protegidas. Toque abaixo para retomar normalmente.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleRecover}
              className="flex-1 min-h-[46px] px-4 rounded-2xl bg-gradient-to-r from-[#e11d74] to-[#7c3aed] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_10px_28px_-8px_rgba(225,29,116,0.55)] cursor-pointer active:scale-[0.98] transition-transform"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Tentar de novo</span>
            </button>
            <button
              type="button"
              onClick={this.handleReloadPage}
              className="flex-1 min-h-[46px] px-4 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/15 text-purple-100 text-xs sm:text-sm font-semibold flex items-center justify-center cursor-pointer active:scale-[0.98] transition-all"
            >
              Recarregar tela
            </button>
          </div>
        </div>
      </div>
    );
  }
}
