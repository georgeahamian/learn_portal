import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    try {
      localStorage.removeItem('vibeCode_blockly_save_v1');
    } catch {}
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-void text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full p-6 rounded-3xl bg-surface border border-red-500/30 text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-3xl">
              ⚠️
            </div>
            <h2 className="text-xl font-black text-white">System Anomaly Detected</h2>
            <p className="text-xs text-white/60">
              The game encountered an unexpected state. You can restore default configurations or reload.
            </p>
            {this.state.error && (
              <pre className="p-3 rounded-xl bg-black/60 border border-white/10 text-red-400 font-mono text-[10px] text-left overflow-x-auto max-h-32">
                {this.state.error.toString()}
              </pre>
            )}
            <div className="flex gap-2 justify-center pt-2">
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs font-bold transition-all cursor-pointer"
              >
                ↻ Reload Page
              </button>
              <button
                onClick={this.handleReset}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-mono text-xs font-bold transition-all cursor-pointer shadow-lg shadow-cyan-950/50"
              >
                Reset Data & Reload
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

