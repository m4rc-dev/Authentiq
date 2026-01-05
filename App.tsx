
import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { User } from './types';
import { dbService } from './services/dbService';
import Layout from './components/Layout';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import VerifyPublic from './pages/VerifyPublic';
import Auth from './pages/Auth';
import Pricing from './pages/Pricing';

// Toast Context Types
type ToastType = 'success' | 'error' | 'info';
interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('authentiq_theme');
    if (saved) return saved as 'light' | 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const currentUser = dbService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const currentUser = dbService.getCurrentUser();
      if (JSON.stringify(currentUser) !== JSON.stringify(user)) {
        setUser(currentUser);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('authentiq_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleInstallClick = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
      }
      setInstallPrompt(null);
    });
  };

  const handleLogin = (newUser: User) => {
    setUser(newUser);
  };

  const handleLogout = () => {
    dbService.setCurrentUser(null);
    setUser(null);
    window.location.hash = '#/';
  };

  if (loading) return null;

  return (
    <ToastContext.Provider value={{ showToast }}>
      <Router>
        <Layout user={user} onLogout={handleLogout} theme={theme} onToggleTheme={toggleTheme}>
          {/* Toast Notification */}
          {toast && (
            <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-[380px] animate-in slide-in-from-top-4 fade-in duration-300">
              <div className={`apple-blur border px-6 py-4 rounded-[24px] shadow-2xl flex items-center gap-4 ${
                toast.type === 'success' ? 'border-green-500/30' : 
                toast.type === 'error' ? 'border-red-500/30' : 
                'border-blue-500/30'
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  toast.type === 'success' ? 'bg-green-500 text-white' : 
                  toast.type === 'error' ? 'bg-red-500 text-white' : 
                  'bg-blue-600 text-white'
                }`}>
                  {toast.type === 'success' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
                  {toast.type === 'error' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>}
                  {toast.type === 'info' && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                </div>
                <p className="text-sm font-black text-slate-900 dark:text-white leading-tight">{toast.message}</p>
              </div>
            </div>
          )}

          {installPrompt && (
            <div className="fixed bottom-32 left-6 right-6 z-[100] sm:hidden animate-in slide-in-from-bottom-10 fade-in duration-500">
              <div className="bg-slate-900 text-white p-5 rounded-[32px] shadow-2xl flex items-center justify-between border border-white/10">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                  </div>
                  <div>
                    <p className="text-sm font-black">Install Authentiq</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Add to your home screen</p>
                  </div>
                </div>
                <button 
                  onClick={handleInstallClick}
                  className="bg-white text-black px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest"
                >
                  Install
                </button>
              </div>
            </div>
          )}

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/verify/:id" element={<VerifyPublic user={user} />} />
            <Route path="/verify" element={<VerifyPublic user={user} />} />
            <Route path="/pricing" element={<Pricing />} />
            
            <Route 
              path="/auth" 
              element={user ? <Navigate to="/dashboard" /> : <Auth onLogin={handleLogin} />} 
            />
            
            <Route 
              path="/dashboard" 
              element={user ? <Dashboard user={user} /> : <Navigate to="/auth" />} 
            />
            
            <Route 
              path="/upload" 
              element={user ? <Upload user={user} /> : <Navigate to="/auth" />} 
            />
            
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Layout>
      </Router>
    </ToastContext.Provider>
  );
};

export default App;
