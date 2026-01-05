
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, VerificationRecord } from '../types';
import { dbService } from '../services/dbService';
import { useToast } from '../App';

interface DashboardProps {
  user: User;
}

type FilterType = 'all' | 'image' | 'document' | 'other';
type SortOrder = 'newest' | 'oldest' | 'name';

// Simplified Minimalist File Icon
const FileIcon: React.FC<{ type: string }> = ({ type }) => {
  const ext = type.split('/')[1]?.toUpperCase() || 'FILE';
  const isPDF = ext === 'PDF';
  const isIMG = type.startsWith('image/');
  
  const bgColor = isPDF ? 'bg-red-500' : isIMG ? 'bg-blue-600' : 'bg-slate-600';

  return (
    <div className={`w-14 h-16 ${bgColor} rounded-[18px] flex flex-col items-center justify-center shadow-lg shadow-black/10 group-hover:scale-105 transition-all duration-300 flex-shrink-0 border border-white/10`}>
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

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [records, setRecords] = useState<VerificationRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<FilterType>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  
  const navigate = useNavigate();
  const { showToast } = useToast();

  const refreshData = () => {
    setRecords(dbService.getUserRecords(user.id));
  };

  useEffect(() => {
    refreshData();
  }, [user.id]);

  const filteredRecords = useMemo(() => {
    let result = [...records];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(r => r.fileName.toLowerCase().includes(q) || r.id.toLowerCase().includes(q));
    }
    if (typeFilter !== 'all') {
      result = result.filter(r => {
        if (typeFilter === 'image') return r.fileType.startsWith('image/');
        if (typeFilter === 'document') return r.fileType.includes('pdf') || r.fileType.includes('text') || r.fileType.includes('word');
        return !r.fileType.startsWith('image/') && !r.fileType.includes('pdf');
      });
    }
    result.sort((a, b) => {
      if (sortOrder === 'newest') return b.timestamp - a.timestamp;
      if (sortOrder === 'oldest') return a.timestamp - b.timestamp;
      if (sortOrder === 'name') return a.fileName.localeCompare(b.fileName);
      return 0;
    });
    return result;
  }, [records, searchQuery, typeFilter, sortOrder]);

  const handleShare = async (e: React.MouseEvent, record: VerificationRecord) => {
    e.stopPropagation();
    const basePath = window.location.href.split('#')[0];
    const url = `${basePath}#/verify/${record.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Authentiq Cryptographic Proof', text: `Verify ${record.fileName} authenticity.`, url: url });
      } catch (err) {}
    } else {
      navigator.clipboard.writeText(url).then(() => showToast('Link Copied', 'success'));
    }
  };

  const limit = dbService.getUsageLimit(user.tier);
  const usagePercent = limit === Infinity ? 0 : (records.length / limit) * 100;

  return (
    <div className="flex-grow flex flex-col max-w-7xl mx-auto w-full">
      <header className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="flex-grow">
          <h1 className="text-5xl sm:text-7xl font-black tracking-tighter text-slate-900 dark:text-white mb-2 leading-none">Registry Ledger</h1>
          <p className="text-slate-600 dark:text-slate-400 font-semibold text-lg">Your immutable history of digital integrity.</p>
        </div>

        {user.tier === 'free' && records.length > 0 && (
          <div className="bg-white dark:bg-apple-surfaceDark p-6 rounded-[32px] border border-slate-100 dark:border-white/5 shadow-sm min-w-[280px]">
             <div className="flex justify-between items-center mb-2">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Plan Usage</span>
               <span className="text-xs font-black text-slate-900 dark:text-white">{records.length} / {limit}</span>
             </div>
             <div className="w-full h-2 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
               <div className="h-full bg-blue-600 transition-all duration-1000" style={{ width: `${Math.min(usagePercent, 100)}%` }}></div>
             </div>
          </div>
        )}
      </header>

      <div className="mb-12 flex flex-col xl:flex-row items-stretch xl:items-center gap-4">
        <div className="relative flex-grow group">
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by file name or DT-ID..."
            className="w-full bg-white dark:bg-apple-surfaceDark border border-slate-100 dark:border-white/5 py-5 pl-14 pr-6 rounded-[24px] text-base font-semibold outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all shadow-sm dark:text-white"
          />
          <svg className="w-6 h-6 absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto pb-2 xl:pb-0 no-scrollbar flex-shrink-0">
          {(['all', 'image', 'document', 'other'] as FilterType[]).map((filter) => (
            <button
              key={filter}
              onClick={() => setTypeFilter(filter)}
              className={`flex-shrink-0 px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.15em] transition-all min-w-[100px] text-center ${
                typeFilter === filter 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                  : 'bg-white dark:bg-white/5 text-slate-500 border border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/10'
              }`}
            >
              {filter}
            </button>
          ))}
          <div className="h-10 w-px bg-slate-200 dark:bg-white/10 mx-2 hidden xl:block" />
          <select 
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            className="bg-white dark:bg-apple-surfaceDark border border-slate-100 dark:border-white/5 rounded-2xl px-6 py-4 text-[11px] font-black uppercase tracking-widest text-blue-600 outline-none cursor-pointer shadow-sm hover:border-blue-500/30 transition-all"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name">A-Z Name</option>
          </select>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="flex-grow flex items-center justify-center py-12">
          <div className="bg-white dark:bg-apple-surfaceDark rounded-[48px] p-12 sm:p-16 text-center border border-slate-100 dark:border-white/5 shadow-sm max-w-xl w-full animate-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-slate-50 dark:bg-white/5 rounded-[32px] flex items-center justify-center mx-auto mb-10 text-slate-300">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
            </div>
            <h3 className="text-4xl font-black mb-4 text-slate-900 dark:text-white tracking-tight">Empty Registry</h3>
            <p className="text-slate-500 dark:text-slate-400 font-semibold mb-12 text-lg leading-relaxed px-6">You haven't protected any digital assets yet. Secure your first cryptographic proof now.</p>
            <Link to="/upload" className="inline-block bg-blue-600 text-white px-14 py-6 rounded-full font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-blue-500/30">Protect Asset</Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRecords.map((record) => (
            <div 
              key={record.id} 
              className="bg-white dark:bg-apple-surfaceDark rounded-[40px] p-8 border border-slate-100 dark:border-white/5 hover:border-blue-500/30 hover:shadow-2xl transition-all cursor-pointer group flex flex-col"
              onClick={() => navigate(`/verify/${record.id}`)}
            >
              <div className="flex items-center gap-6 mb-8">
                 <FileIcon type={record.fileType} />
                 <div className="flex-grow overflow-hidden">
                    <p className="font-black text-slate-900 dark:text-white truncate text-xl leading-tight mb-1.5">{record.fileName}</p>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.25em]">Registered: {new Date(record.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                 </div>
              </div>
              
              <div className="bg-slate-50 dark:bg-white/5 p-7 rounded-[28px] mb-8 flex-grow border border-slate-100/50 dark:border-white/5">
                 <p className="text-[14px] text-slate-600 dark:text-slate-300 font-semibold italic leading-relaxed line-clamp-3">
                   "{record.aiMemo || "Authenticated digital asset verified via cryptographic SHA-256 fingerprinting."}"
                 </p>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-white/5">
                 <div className="flex flex-col">
                   <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Audit Key</span>
                   <span className="font-mono text-[12px] text-blue-600 font-black tracking-wider bg-blue-50 dark:bg-blue-900/10 px-3 py-1 rounded-lg">{record.id}</span>
                 </div>
                 <button 
                  onClick={(e) => handleShare(e, record)}
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors bg-slate-50 dark:bg-white/5 px-4 py-2 rounded-full"
                 >
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                   Share
                 </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
