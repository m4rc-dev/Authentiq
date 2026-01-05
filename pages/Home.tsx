
import React from 'react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <section className="relative mb-24 overflow-visible">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -z-10 blur-[120px] opacity-10 pointer-events-none">
          <div className="w-[500px] h-[500px] bg-blue-600 rounded-full animate-float" />
        </div>

        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-white/5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-8 text-blue-700 dark:text-apple-blueDark shadow-sm">
              The Trust Protocol
            </div>
            
            <h1 className="text-6xl sm:text-8xl font-black text-slate-900 dark:text-white leading-[0.85] tracking-tighter mb-8">
              Assets, <br />
              <span className="text-blue-600 dark:text-apple-blueDark">Proven.</span>
            </h1>
            
            <p className="text-slate-600 dark:text-slate-400 text-lg sm:text-xl font-semibold leading-relaxed max-w-lg mx-auto lg:mx-0 mb-12">
              Secure digital integrity with local cryptographic primitives and AI-driven analysis. Built for the modern web with Authentiq.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link to="/auth" className="bg-slate-900 dark:bg-white text-white dark:text-black px-12 py-5 rounded-[22px] font-black text-lg active:scale-95 transition-all shadow-2xl shadow-slate-400/20 dark:shadow-none text-center">
                Get Started
              </Link>
              <Link to="/verify" className="flex items-center justify-center gap-2 text-slate-700 dark:text-slate-400 font-extrabold text-sm tracking-tight px-12 py-5 hover:text-blue-600 transition-colors">
                Quick Verify ID →
              </Link>
            </div>
          </div>

          <div className="flex-1 hidden lg:block relative">
            <div className="bg-white dark:bg-apple-surfaceDark p-4 rounded-[40px] shadow-2xl border border-slate-100 dark:border-white/5 transform rotate-3 hover:rotate-0 transition-transform duration-700">
               <div className="bg-slate-50 dark:bg-black rounded-[32px] p-8 border border-slate-100 dark:border-white/5">
                  <div className="flex items-center gap-4 mb-12">
                    <div className="w-12 h-12 bg-blue-600 rounded-2xl" />
                    <div className="space-y-2">
                       <div className="w-32 h-3 bg-slate-200 dark:bg-white/10 rounded-full" />
                       <div className="w-20 h-2 bg-slate-100 dark:bg-white/5 rounded-full" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="w-full h-24 bg-blue-50/50 dark:bg-blue-900/5 rounded-[24px]" />
                    <div className="flex justify-between">
                      <div className="w-1/2 h-12 bg-slate-50 dark:bg-white/5 rounded-[18px]" />
                      <div className="w-1/3 h-12 bg-blue-600/10 rounded-[18px]" />
                    </div>
                  </div>
               </div>
            </div>
            {/* Floating elements */}
            <div className="absolute -bottom-8 -left-8 bg-blue-600 text-white p-6 squircle shadow-xl animate-bounce duration-[3000ms]">
               <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" /><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" /></svg>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-apple-surfaceDark p-10 rounded-[32px] border border-slate-100 dark:border-white/5 flex flex-col items-center lg:items-start text-center lg:text-left shadow-sm hover:shadow-xl transition-shadow group">
          <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/10 rounded-2xl flex items-center justify-center text-blue-600 mb-8 shadow-inner group-hover:scale-110 transition-transform">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.148l.827-8.272a2 2 0 012.238-1.78l8.56.992a2 2 0 011.778 2.239l-.827 8.272a2 2 0 01-2.238 1.78l-8.56-.992a2 2 0 01-1.778-2.239z" /></svg>
          </div>
          <h3 className="text-2xl font-black mb-3 tracking-tight text-slate-900 dark:text-white">SHA-256 Signatures</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 font-semibold leading-relaxed">Local-only hashing ensures your actual data never leaves your browser window.</p>
        </div>

        <div className="bg-slate-900 dark:bg-apple-surfaceDark p-10 rounded-[32px] border border-white/5 flex flex-col items-center lg:items-start text-center lg:text-left text-white shadow-xl hover:shadow-2xl transition-all group">
          <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h3 className="text-2xl font-black mb-3 tracking-tight">Immutable Chain</h3>
          <p className="text-sm text-slate-300 dark:text-slate-400 font-semibold leading-relaxed">Every proof is timestamped and recorded permanently in your personal Authentiq registry ledger.</p>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-10 rounded-[32px] flex flex-col items-center lg:items-start text-center lg:text-left text-white shadow-xl hover:shadow-blue-500/20 transition-all group">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <h3 className="text-2xl font-black mb-3 tracking-tight">AI Engine</h3>
          <p className="text-sm text-blue-50 font-semibold leading-relaxed">Intelligent provenance memos are generated automatically for every cryptographic proof you create.</p>
        </div>
      </div>

      <footer className="mt-24 pt-12 border-t border-slate-200 dark:border-white/5 text-center">
         <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 mb-4">Immutable Trust for the Digital Age</p>
         <div className="flex justify-center gap-8">
            <a href="#" className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-blue-600">Privacy</a>
            <a href="#" className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-blue-600">API Docs</a>
            <a href="#" className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-blue-600">Contact</a>
         </div>
      </footer>
    </div>
  );
};

export default Home;
