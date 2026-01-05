
import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, theme, onToggleTheme }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path || (path === '/verify' && location.pathname.startsWith('/verify'));

  return (
    <div className="flex flex-col min-h-screen relative overflow-x-hidden bg-apple-bg dark:bg-apple-bgDark">
      {/* App Header - Adaptive for Desktop */}
      <header className="apple-blur border-b border-slate-200/30 dark:border-white/5 sticky top-0 z-[60] px-4 sm:px-12 py-4 flex items-center justify-between safe-top">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center active:scale-95 transition-transform group">
            <span className="text-2xl font-black tracking-tighter text-slate-900 dark:text-white">
              Authent<span className="text-blue-600 dark:text-apple-blueDark">iq</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          {user && (
            <nav className="hidden sm:flex items-center gap-1">
              <Link to="/dashboard" className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isActive('/dashboard') ? 'text-blue-600 dark:text-apple-blueDark bg-blue-50 dark:bg-blue-900/10' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}>Ledger</Link>
              <Link to="/upload" className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isActive('/upload') ? 'text-blue-600 dark:text-apple-blueDark bg-blue-50 dark:bg-blue-900/10' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}>Protect</Link>
              <Link to="/verify" className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isActive('/verify') ? 'text-blue-600 dark:text-apple-blueDark bg-blue-50 dark:bg-blue-900/10' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}>Verify</Link>
            </nav>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden sm:flex items-center mr-4 border-r border-slate-200 dark:border-white/10 pr-4">
               <Link 
                to="/pricing" 
                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                  user.tier === 'free' ? 'bg-blue-600 text-white shadow-md' : 'bg-amber-400 text-black'
                }`}
              >
                {user.tier === 'free' ? 'Upgrade Plan' : `${user.tier.toUpperCase()} Member`}
              </Link>
            </div>
          )}
          
          <button 
            onClick={onToggleTheme}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 active:scale-90 transition-all"
            aria-label="Toggle dark mode"
          >
            {theme === 'light' ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            )}
          </button>

          {user && (
            <button onClick={onLogout} className="hidden sm:block px-4 py-2 border border-slate-200 dark:border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-red-500 transition-colors">Logout</button>
          )}
          
          {!user && location.pathname !== '/auth' && (
            <Link to="/auth" className="hidden sm:block bg-slate-900 dark:bg-white text-white dark:text-black px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest active:scale-95 transition-transform">Get Started</Link>
          )}
        </div>
      </header>

      {/* Responsive Main Container */}
      <main className={`flex-grow w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-12 ${user ? 'pb-24 sm:pb-12' : 'pb-8'} flex flex-col`}>
        {children}
      </main>

      {/* Mobile-Only Bottom Tab Bar */}
      {user && (
        <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-[70] px-6 pb-6 pt-2 pointer-events-none">
          <div className="max-w-[480px] mx-auto apple-blur border border-white/20 dark:border-white/5 shadow-2xl rounded-[32px] flex items-center justify-between p-1.5 pointer-events-auto shadow-blue-500/5">
            <Link 
              to="/dashboard" 
              className={`flex flex-col items-center gap-1.5 py-3 px-6 rounded-[24px] transition-all duration-300 flex-1 relative active:scale-95 ${isActive('/dashboard') ? 'text-white' : 'text-slate-400'}`}
            >
              {isActive('/dashboard') && (
                <div className="absolute inset-0 bg-blue-600 rounded-[24px] shadow-lg shadow-blue-500/30 animate-in zoom-in-95 duration-300 -z-10" />
              )}
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              <span className="text-[8px] font-black uppercase tracking-widest">Records</span>
            </Link>
            
            <Link 
              to="/upload" 
              className="bg-slate-900 dark:bg-white w-14 h-14 rounded-full flex items-center justify-center text-white dark:text-black shadow-xl transform -translate-y-4 border-4 border-apple-bg dark:border-apple-bgDark active:scale-90 active:-translate-y-2 transition-all duration-300"
              aria-label="New Protection"
            >
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" />
              </svg>
            </Link>

            <Link 
              to="/verify" 
              className={`flex flex-col items-center gap-1.5 py-3 px-6 rounded-[24px] transition-all duration-300 flex-1 relative active:scale-95 ${isActive('/verify') ? 'text-white' : 'text-slate-400'}`}
            >
              {isActive('/verify') && (
                <div className="absolute inset-0 bg-blue-600 rounded-[24px] shadow-lg shadow-blue-500/30 animate-in zoom-in-95 duration-300 -z-10" />
              )}
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-[8px] font-black uppercase tracking-widest">Verify</span>
            </Link>
          </div>
        </nav>
      )}
    </div>
  );
};

export default Layout;
