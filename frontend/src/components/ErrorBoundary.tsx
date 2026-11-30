import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { hasError: boolean; message: string };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): State {
    return { hasError: true, message: error instanceof Error ? error.message : 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      const pt = typeof window !== 'undefined' && localStorage.getItem('medpulse_lang') === 'pt';
      return (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-800">
          <div className="text-sm font-semibold">{pt ? 'Algo deu errado' : 'Something went wrong'}</div>
          <div className="mt-1 text-sm text-red-700">{this.state.message}</div>
          <button
            type="button"
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            onClick={() => this.setState({ hasError: false, message: '' })}
          >
            {pt ? 'Tentar novamente' : 'Try again'}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
