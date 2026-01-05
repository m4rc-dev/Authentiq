
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';
import { dbService } from '../services/dbService';

interface AuthProps {
  onLogin: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mockUser: User = { 
      id: btoa(email), 
      email, 
      name: email.split('@')[0],
      tier: 'free'
    };
    dbService.setCurrentUser(mockUser);
    onLogin(mockUser);
    navigate('/dashboard');
  };

  return (
    <div className="fixed inset-0 flex flex-col lg:flex-row bg-white dark:bg-black overflow-hidden z-[100] animate-in fade-in duration-700">
      
      {/* Left Sidebar: Brand & Trust Visual (Desktop Only) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 dark:bg-apple-surfaceDark items-center justify-center p-20 overflow-hidden border-r border-white/5">
        {/* Ambient Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full">
           <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-600/20 blur-[120px] rounded-full animate-pulse-slow" />
           <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[120px] rounded-full animate-float" />
        </div>

        <div className="relative z-10 max-w-lg">
           <div className="mb-10">
              <span className="text-4xl font-black text-white tracking-tighter">
                Authent<span className="text-blue-500">iq</span>
              </span>
           </div>

           <h1 className="text-6xl font-black text-white leading-[0.9] tracking-tighter mb-8">
             Digital <span className="text-blue-500">Integrity</span> <br/>
             Made Absolute.
           </h1>

           <div className="space-y-6">
              {[
                { title: 'SHA-256 Protocol', desc: 'Secure local-first cryptographic hashing.' },
                { title: 'Immutable Ledger', desc: 'Permanent registry of digital provenance.' },
                { title: 'AI Verification', desc: 'Neural analysis of asset authenticity.' }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 group">
                   <div className="w-px h-12 bg-white/10 group-hover:bg-blue-500 transition-colors" />
                   <div>
                      <h4 className="text-sm font-black text-white uppercase tracking-widest mb-1">{item.title}</h4>
                      <p className="text-slate-400 text-sm font-medium">{item.desc}</p>
                   </div>
                </div>
              ))}
           </div>

           <div className="mt-20 pt-10 border-t border-white/5">
              <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">
                Securing 4.2M+ Digital Proofs Worldwide
              </p>
           </div>
        </div>
      </div>

      {/* Right Content: Login Form */}
      <div className="flex-grow flex flex-col justify-center px-6 lg:px-24 py-12 relative">
        {/* Mobile Header (Visible only on small screens) */}
        <div className="lg:hidden flex justify-center mb-12">
           <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">
             Authent<span className="text-blue-600">iq</span>
           </span>
        </div>

        <div className="max-w-md w-full mx-auto">
          {/* Back Action */}
          <button 
            onClick={() => navigate('/')}
            className="mb-10 flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-all group"
          >
            <svg className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
            <span className="text-xs font-black uppercase tracking-widest">Exit Portal</span>
          </button>

          <header className="mb-10">
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tighter leading-none mb-3">
              {isLogin ? 'Authentication' : 'Registration'}
            </h2>
            <p className="text-slate-500 font-bold text-sm tracking-tight">Access your personal cryptographic vault.</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Terminal</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 px-6 py-5 rounded-[24px] outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold dark:text-white shadow-inner"
                placeholder="name@company.com"
                required
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Passkey</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 px-6 py-5 rounded-[24px] outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold dark:text-white shadow-inner"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 dark:bg-white text-white dark:text-black py-6 rounded-[24px] font-black text-lg shadow-2xl active:scale-[0.98] transition-all mt-6 hover:opacity-90"
            >
              {isLogin ? 'Begin Session' : 'Create Registry'}
            </button>
          </form>

          <div className="mt-12 text-center pt-8 border-t border-slate-100 dark:border-white/5">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-widest group"
            >
              {isLogin ? "New user?" : "Already verified?"} 
              <span className="text-blue-600 dark:text-apple-blueDark ml-2 group-hover:underline">
                {isLogin ? "Sign up for a ledger" : "Sign in here"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
