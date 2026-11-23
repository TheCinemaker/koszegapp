import React from 'react';
import { IoConstructOutline, IoRefreshOutline } from 'react-icons/io5';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] Caught fatal error:', error, errorInfo);
  }

  handleReset = () => {
    // Clear potentially corrupted storage and reload
    try {
      window.sessionStorage.clear();
      // Keep localStorage for user preferences if possible, or clear only specific ones?
      // For now, let's just reload.
    } catch (e) {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface-light dark:bg-surface-dark flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-surface-card dark:bg-surface-card-dark rounded-2xl p-8 shadow-card border border-slate-200/80 dark:border-white/10">
            <div className="w-20 h-20 bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/30 rounded-full flex items-center justify-center mx-auto mb-6 text-amber-600 dark:text-amber-400">
              <IoConstructOutline className="text-4xl" />
            </div>
            
            <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-3 tracking-tight">Hoppá, valami elakadt</h1>
            <p className="text-slate-500 dark:text-zinc-400 mb-8 text-sm leading-relaxed">
              Az oldal betöltése közben hiba történt (valószínűleg a hálózati kapcsolat megszakadt). Kérlek, próbáld meg frissíteni az oldalt!
            </p>
            
            <button
              onClick={this.handleReset}
              className="w-full py-4 bg-brand text-gold-light border border-gold/30 hover:opacity-90 font-bold rounded-xl shadow-card transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <IoRefreshOutline className="text-lg" /> Oldal újratöltése
            </button>
            
            <button 
                onClick={() => window.location.href = '/'}
                className="mt-4 text-xs font-bold text-slate-500 dark:text-zinc-400 hover:text-gold-text dark:hover:text-gold-light uppercase tracking-widest transition-colors"
            >
                Vissza a főoldalra
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
