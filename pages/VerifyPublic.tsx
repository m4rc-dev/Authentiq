
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { VerificationRecord, User } from '../types';
import { dbService } from '../services/dbService';
import { calculateSHA256 } from '../services/cryptoService';
import { useToast } from '../App';

interface VerifyPublicProps {
  user: User | null;
}

// Minimalist File Icon (Consistent with Dashboard)
const FileIcon: React.FC<{ type: string }> = ({ type }) => {
  const ext = type.split('/')[1]?.toUpperCase() || 'FILE';
  const isPDF = ext === 'PDF';
  const isIMG = type.startsWith('image/');
  const bgColor = isPDF ? 'bg-red-500' : isIMG ? 'bg-blue-600' : 'bg-slate-600';

  return (
    <div className={`w-14 h-16 ${bgColor} rounded-[18px] flex flex-col items-center justify-center shadow-lg border border-white/10 flex-shrink-0`}>
      <span className="text-[10px] font-black text-white tracking-tighter mb-1">{ext}</span>
      <div className="w-6 h-0.5 bg-white/30 rounded-full mb-1" />
      <svg className="w-5 h-5 text-white/40" fill="currentColor" viewBox="0 0 20 20">
        {isIMG ? (
          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
        ) : (
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
        )}
      </svg>
    </div>
  );
};

const VerifyPublic: React.FC<VerifyPublicProps> = ({ user }) => {
  const { id: urlId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [record, setRecord] = useState<VerificationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [verificationResult, setVerificationResult] = useState<'match' | 'mismatch' | null>(null);
  const [comparisonFile, setComparisonFile] = useState<File | null>(null);
  const [manualId, setManualId] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scanInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchRecord = async () => {
      setLoading(true);
      if (urlId) {
        try {
          const found = dbService.getRecordById(urlId);
          setRecord(found);
        } catch (e) {
          showToast("Error retrieving record from storage.", "error");
          setRecord(null);
        }
      } else {
        setRecord(null);
      }
      setLoading(false);
    };
    fetchRecord();
  }, [urlId]);

  const handleManualLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = manualId.trim();
    if (cleanId) {
      const formattedId = cleanId.toUpperCase().startsWith('DT-') ? cleanId.toUpperCase() : `DT-${cleanId.toUpperCase()}`;
      navigate(`/verify/${formattedId}`);
    }
  };

  const handleQuickScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setScanning(true);
      try {
        const hash = await calculateSHA256(file);
        const found = dbService.findRecordByHash(hash);
        if (found) {
          navigate(`/verify/${found.id}`);
        } else {
          showToast("Fingerprint not found in public registry.", "error");
        }
      } catch (err) {
        showToast("Failed to process file signature.", "error");
      } finally {
        setScanning(false);
        if (scanInputRef.current) scanInputRef.current.value = '';
      }
    }
  };

  const handleVerify = async () => {
    if (!comparisonFile || !record) return;
    setVerifying(true);
    try {
      const hash = await calculateSHA256(comparisonFile);
      const isMatch = hash === record.hash;
      setVerificationResult(isMatch ? 'match' : 'mismatch');
      if (isMatch) {
        showToast("Integrity Verified!", "success");
      } else {
        showToast("Signature Mismatch Detected", "error");
      }
    } catch (error) {
      showToast('Integrity check failed.', 'error');
    } finally {
      setVerifying(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!urlId) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-12 px-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="max-w-4xl w-full">
          <header className="mb-12 text-center">
             <h1 className="text-5xl sm:text-7xl font-black text-slate-900 dark:text-white tracking-tighter mb-4">Verification Center</h1>
             <p className="text-slate-600 dark:text-slate-400 font-semibold text-lg max-w-2xl mx-auto leading-relaxed">
               Secure your digital ecosystem by identifying registered fingerprints or retrieving official ledger certificates.
             </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <section className="bg-blue-600 p-10 rounded-[40px] text-white shadow-2xl shadow-blue-500/20 cursor-pointer relative overflow-hidden group hover:scale-[1.02] transition-all duration-500 flex flex-col justify-between min-h-[340px]" onClick={() => !scanning && scanInputRef.current?.click()}>
                <input type="file" ref={scanInputRef} onChange={handleQuickScan} className="hidden" />
                {scanning && (
                  <div className="absolute inset-0 bg-blue-700/95 flex flex-col items-center justify-center z-20 backdrop-blur-md">
                    <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin mb-4" />
                    <span className="text-xs font-black uppercase tracking-[0.3em]">Analyzing Signal...</span>
                  </div>
                )}
                <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                   <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
                </div>
                <div>
                   <h3 className="text-3xl font-black mb-3 tracking-tight">Identify Fingerprint</h3>
                   <p className="text-white/70 font-semibold leading-relaxed">Instantly match a local file signature against the Authentiq public global ledger.</p>
                </div>
             </section>

             <section className="bg-white dark:bg-apple-surfaceDark p-10 rounded-[40px] border border-slate-100 dark:border-white/5 shadow-sm flex flex-col justify-between min-h-[340px]">
                <div>
                  <h3 className="text-3xl font-black mb-3 tracking-tight text-slate-900 dark:text-white">Registry Lookup</h3>
                  <p className="text-slate-500 dark:text-slate-400 font-semibold leading-relaxed mb-8">Access official certificates using a unique Digital Trust identifier.</p>
                </div>
                <form onSubmit={handleManualLookup} className="space-y-4">
                  <input 
                    type="text" 
                    placeholder="DT-XXXXXX" 
                    value={manualId} 
                    onChange={(e) => setManualId(e.target.value)} 
                    className="w-full bg-slate-50 dark:bg-white/5 px-6 py-5 rounded-[24px] text-xl font-black tracking-widest text-center uppercase border border-transparent focus:border-blue-500/30 outline-none transition-all text-slate-900 dark:text-white shadow-inner" 
                    required 
                  />
                  <button type="submit" className="w-full bg-slate-900 dark:bg-white text-white dark:text-black py-5 rounded-[24px] font-black text-xs uppercase tracking-[0.2em] active:scale-[0.98] transition-all hover:opacity-90">Retrieve Record</button>
                </form>
             </section>
          </div>
        </div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-20 px-6 text-center">
        <div className="bg-white dark:bg-apple-surfaceDark p-12 rounded-[48px] max-w-md w-full border border-slate-100 dark:border-white/5 shadow-xl">
          <div className="w-20 h-20 bg-red-50 dark:bg-red-900/10 text-red-600 rounded-3xl flex items-center justify-center mx-auto mb-8">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <h2 className="text-3xl font-black mb-3 text-slate-900 dark:text-white tracking-tight">Record Not Found</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-10 font-semibold leading-relaxed">Registry ID <span className="text-blue-600 font-mono">{urlId}</span> is invalid or has been purged.</p>
          <button onClick={() => navigate('/verify')} className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest active:scale-95 transition-all">Return to Center</button>
        </div>
      </div>
    );
  }

  const trustValue = record.trustScore || 100;
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (trustValue / 100) * circumference;

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-4 sm:py-8 animate-in fade-in duration-500">
      
      {/* Global Ledger Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8 sm:mb-12 no-print">
         <div className="flex items-center gap-5 sm:gap-6">
            <button onClick={() => navigate('/verify')} className="p-4 bg-white dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/10 text-slate-400 hover:text-blue-600 transition-all shadow-sm active:scale-90">
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div>
               <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Audit Ledger</h1>
               <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Entry Ref:</span>
                  <span className="text-[10px] font-mono font-black text-blue-600 uppercase tracking-widest">{record.id}</span>
               </div>
            </div>
         </div>
         <div className="flex items-center gap-3">
            <button onClick={() => window.print()} className="bg-slate-900 dark:bg-white text-white dark:text-black px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-black text-[10px] sm:text-xs uppercase tracking-widest flex items-center gap-3 active:scale-95 transition-all hover:opacity-90 shadow-xl shadow-black/5">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
               Download PDF
            </button>
         </div>
      </div>

      {/* Primary Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-start">
        
        {/* Left: The Certificate Column */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white dark:bg-apple-surfaceDark rounded-[40px] sm:rounded-[56px] p-8 sm:p-14 border border-slate-50 dark:border-white/5 shadow-2xl shadow-black/5 relative overflow-hidden group">
             
             {/* Header Section: Score & Status */}
             <div className="flex flex-col md:flex-row items-center gap-10 sm:gap-14 mb-12 sm:mb-16 pb-12 border-b border-slate-100 dark:border-white/5">
                <div className="relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90 overflow-visible">
                    <circle cx="50" cy="50" r={radius} stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-100 dark:text-white/5" />
                    <circle cx="50" cy="50" r={radius} stroke="currentColor" strokeWidth="6" fill="transparent" className="text-blue-600 transition-all duration-1000 ease-out" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-white leading-none tracking-tighter">{trustValue}</span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Score</span>
                  </div>
                </div>

                <div className="text-center md:text-left">
                  <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 border border-green-500/20">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                    Authenticity Validated
                  </div>
                  <h2 className="text-5xl sm:text-7xl font-black text-slate-900 dark:text-white tracking-tighter mb-2 leading-tight">Verified Origin</h2>
                  <p className="text-base sm:text-lg font-bold text-slate-500 leading-relaxed max-w-md">This digital asset is registered on the immutable Authentiq cryptographic ledger.</p>
                </div>
             </div>

             {/* Details Grid */}
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 sm:gap-12 mb-12">
                <div className="space-y-10">
                   <div className="flex items-center gap-5">
                      <FileIcon type={record.fileType} />
                      <div className="overflow-hidden">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1.5">Asset Descriptor</p>
                         <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white truncate max-w-full leading-tight">{record.fileName}</h3>
                         <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">{(record.fileSize / 1024).toFixed(1)} KB • {record.fileType.toUpperCase()}</p>
                      </div>
                   </div>
                   <div className="pt-2">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">Ledger Fingerprint (SHA-256)</p>
                      <div className="font-mono text-[10px] sm:text-xs font-black text-blue-600 bg-blue-50/50 dark:bg-blue-900/5 p-5 rounded-2xl border border-blue-100/30 dark:border-white/5 break-all leading-relaxed shadow-inner">
                        {record.hash}
                      </div>
                   </div>
                </div>

                <div className="space-y-10">
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">Immutable Timestamp</p>
                      <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                        {new Date(record.timestamp).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' })}
                      </h3>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Registry Lock Confirmed</p>
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">Security Protocol</p>
                      <p className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-200">Authentiq Shield v2.5</p>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Active Provenance Tracking</p>
                   </div>
                </div>
             </div>

             {/* AI Analysis Block */}
             <div className="bg-slate-50 dark:bg-white/5 p-8 sm:p-10 rounded-[32px] sm:rounded-[40px] border border-slate-100 dark:border-white/5 shadow-inner relative">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3.005 3.005 0 013.75-2.906z" /></svg>
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Provenance Analysis</span>
                </div>
                <p className="text-xl sm:text-2xl font-semibold text-slate-800 dark:text-slate-200 leading-[1.6] italic tracking-tight relative">
                  <span className="text-blue-600 text-5xl absolute -top-4 -left-6 opacity-20 font-serif">“</span>
                  {record.aiMemo || "Authenticated digital asset verified via cryptographic SHA-256 fingerprinting."}
                  <span className="text-blue-600 text-5xl absolute -bottom-8 -right-4 opacity-20 font-serif">”</span>
                </p>
             </div>
          </div>
        </div>

        {/* Right: The Tools Column */}
        <div className="lg:col-span-4 space-y-8 no-print">
           
           {/* Integrity Terminal */}
           <div className="bg-slate-900 dark:bg-apple-surfaceDark p-8 sm:p-10 rounded-[40px] sm:rounded-[48px] text-white shadow-2xl border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-3xl -z-10 group-hover:bg-blue-600/20 transition-all" />
              <h3 className="text-2xl font-black mb-2 tracking-tight">Integrity Tool</h3>
              <p className="text-slate-400 mb-8 font-semibold leading-relaxed text-sm">Validate a local copy against this master ledger record.</p>

              <div 
                onClick={() => !verifying && fileInputRef.current?.click()} 
                className={`rounded-[32px] border-2 border-dashed p-10 flex flex-col items-center justify-center transition-all cursor-pointer group/upload ${
                  comparisonFile 
                    ? 'border-blue-500 bg-blue-500/10' 
                    : 'border-white/10 bg-white/5 hover:border-white/30'
                }`}
              >
                <input type="file" ref={fileInputRef} onChange={(e) => {setComparisonFile(e.target.files?.[0] || null); setVerificationResult(null)}} className="hidden" />
                <svg className={`w-10 h-10 mb-4 transition-transform group-hover/upload:scale-110 ${comparisonFile ? 'text-blue-500' : 'text-slate-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                <span className="text-xs font-black truncate max-w-[180px] text-center uppercase tracking-widest">{comparisonFile ? comparisonFile.name : 'Select Local Asset'}</span>
              </div>

              {comparisonFile && (
                <button onClick={handleVerify} disabled={verifying} className="w-full mt-6 py-5 bg-blue-600 rounded-[22px] font-black text-sm uppercase tracking-widest active:scale-95 transition-all shadow-xl shadow-blue-500/20 hover:bg-blue-700">
                  {verifying ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Comparing...
                    </span>
                  ) : 'Verify Integrity'}
                </button>
              )}

              {verificationResult && (
                <div className={`mt-6 p-6 rounded-[24px] border-2 animate-in zoom-in duration-300 ${verificationResult === 'match' ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                   <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${verificationResult === 'match' ? 'bg-green-500' : 'bg-red-500'}`}>
                         {verificationResult === 'match' ? (
                           <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                         ) : (
                           <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                         )}
                      </div>
                      <div>
                        <h4 className="font-black text-lg leading-tight">{verificationResult === 'match' ? 'Match Confirmed' : 'Integrity Failure'}</h4>
                        <p className="text-[9px] font-black text-white/50 uppercase tracking-widest mt-1 leading-none">{verificationResult === 'match' ? 'Local fingerprint is identical' : 'Signatures do not align'}</p>
                      </div>
                   </div>
                </div>
              )}
           </div>

           {/* Quick Access Actions */}
           <div className="bg-white dark:bg-apple-surfaceDark p-8 rounded-[40px] border border-slate-100 dark:border-white/5 shadow-sm space-y-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center mb-2">Management Controls</p>
              <button onClick={() => navigate('/upload')} className="w-full py-4 bg-slate-50 dark:bg-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-all active:scale-95">Protect New Asset</button>
              <button onClick={() => navigate('/dashboard')} className="w-full py-4 bg-slate-50 dark:bg-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-all active:scale-95">Return to Ledger</button>
           </div>
           
           <div className="text-center px-10">
              <p className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-400 opacity-50 leading-relaxed">
                Immutable SHA-256 Chain<br/>Verified by Global Ledger Nodes
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyPublic;
