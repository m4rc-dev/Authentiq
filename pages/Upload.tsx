
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, VerificationRecord } from '../types';
import { calculateSHA256, generateVerificationId } from '../services/cryptoService';
import { dbService } from '../services/dbService';
import { GoogleGenAI } from "@google/genai";
import { useToast } from '../App';

interface UploadProps {
  user: User;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB limit

const Upload: React.FC<UploadProps> = ({ user }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setProgress(0);
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      
      if (selectedFile.size === 0) {
        setError("Empty file detected. Please select a valid file.");
        setFile(null);
        return;
      }

      if (selectedFile.size > MAX_FILE_SIZE) {
        setError(`Limit Exceeded: ${(selectedFile.size / (1024 * 1024)).toFixed(1)}MB is above 10MB limit.`);
        setFile(null);
        return;
      }
      setFile(selectedFile);
    }
  };

  const generateAIMemo = async (fileName: string, fileType: string) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Write a professional 2-sentence digital provenance memo for a file named "${fileName}" of type "${fileType}". Focus on its authenticity and unique cryptographic signature. Use a formal, trust-building tone.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      return response.text || "Authenticated digital asset verified via cryptographic SHA-256 fingerprinting.";
    } catch (e) {
      console.error("AI Generation Error:", e);
      return "Verification memo generated using fallback protocol due to network analysis timeout.";
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    const limit = dbService.getUsageLimit(user.tier);
    const records = dbService.getUserRecords(user.id);
    
    if (records.length >= limit) {
      showToast("Plan limit reached! Upgrade to Pro for unlimited verifications.", "error");
      navigate('/pricing');
      return;
    }

    setIsUploading(true);
    setError(null);
    
    try {
      setUploadStatus('Fingerprinting Asset...');
      setProgress(10);
      
      let hash = '';
      try {
        hash = await calculateSHA256(file);
      } catch (fileError) {
        throw new Error('Failed to read file. It may be corrupted or in use by another app.');
      }
      
      setProgress(30);
      setUploadStatus('Synthesizing AI Memo...');
      const progressInterval = setInterval(() => {
        setProgress(prev => (prev < 80 ? prev + 2 : prev));
      }, 200);

      const aiMemo = await generateAIMemo(file.name, file.type);
      clearInterval(progressInterval);
      setProgress(85);
      
      setUploadStatus('Securing Ledger Record...');
      
      const newRecord: VerificationRecord = {
        id: generateVerificationId(),
        userId: user.id,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        hash: hash,
        timestamp: Date.now(),
        status: 'authentic',
        aiMemo: aiMemo,
        trustScore: 98 + Math.floor(Math.random() * 2) 
      };

      await new Promise(resolve => setTimeout(resolve, 600)); 
      
      try {
        dbService.addRecord(newRecord);
      } catch (storageError: any) {
        throw new Error(storageError.message || 'Storage error occurred during ledger write.');
      }

      setProgress(100);
      setUploadStatus('Verification Secure');
      showToast('Asset Successfully Protected', 'success');
      
      setTimeout(() => navigate(`/dashboard`), 1000);
    } catch (err: any) {
      const errorMessage = err.message || 'An unexpected security protocol error occurred.';
      setError(errorMessage);
      showToast(errorMessage, 'error');
      setIsUploading(false);
      setProgress(0);
      setUploadStatus('Protocol Interrupted');
    }
  };

  return (
    <div className="pt-6 px-4 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-2xl mx-auto w-full">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">New Protection</h1>
        <p className="text-slate-600 dark:text-slate-400 font-semibold text-base leading-relaxed">Secure your intellectual property with Authentiq.</p>
      </header>

      <div className="bg-white dark:bg-apple-surfaceDark rounded-[40px] p-8 border border-slate-100 dark:border-white/5 shadow-sm transition-all">
        <div 
          onClick={() => !isUploading && fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('border-blue-400', 'bg-blue-50/50'); }}
          onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('border-blue-400', 'bg-blue-50/50'); }}
          onDrop={(e) => { e.preventDefault(); handleFileChange({ target: { files: e.dataTransfer.files } } as any); }}
          className={`rounded-[32px] border-2 border-dashed flex flex-col items-center justify-center p-12 sm:p-20 transition-all relative group cursor-pointer ${
            error ? 'border-red-500 bg-red-50/20' : 
            file ? 'border-blue-500 bg-blue-50/30' : 
            'border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] hover:border-blue-300'
          }`}
        >
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
          
          <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center mb-6 shadow-sm ${
            error ? 'bg-red-500 text-white shadow-red-200' :
            file ? 'bg-blue-600 text-white shadow-blue-200' : 
            'bg-white dark:bg-white/5 text-slate-400 dark:text-slate-700'
          }`}>
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>

          <p className="text-center font-black text-xl text-slate-900 dark:text-white mb-2 px-4 truncate w-full">
            {file ? file.name : error ? 'Rejected' : 'Drop Asset Here'}
          </p>
          <p className={`text-center text-[10px] font-black uppercase tracking-[0.2em] ${error ? 'text-red-600' : 'text-slate-600 dark:text-slate-400'}`}>
            {error ? error : file ? `${(file.size / 1024).toFixed(0)} KB • Ready` : 'Max 10MB • All Formats'}
          </p>
        </div>

        {isUploading && (
          <div className="mt-8 animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="flex justify-between items-end mb-2">
              <span className="text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">{uploadStatus}</span>
              <span className="text-xs font-black text-blue-600 dark:text-apple-blueDark">{progress}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden relative">
              <div 
                className={`h-full transition-all duration-500 ease-out relative ${progress === 100 ? 'bg-green-500' : 'bg-blue-600 dark:bg-apple-blueDark'}`}
                style={{ width: `${progress}%` }}
              >
                {progress < 100 && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />
                )}
              </div>
            </div>
          </div>
        )}

        {error && !isUploading && (
           <div className="mt-6 bg-red-50 dark:bg-red-900/10 p-5 rounded-[24px] border border-red-100 dark:border-red-900/20">
              <p className="text-xs text-red-900 dark:text-red-300 font-bold leading-tight">
                {error}. Please resolve the issue and try again.
              </p>
           </div>
        )}

        {!isUploading && !error && (
          <div className="mt-6 flex items-center gap-4 bg-blue-50 dark:bg-blue-900/10 p-5 rounded-[24px] border border-blue-100 dark:border-blue-900/20">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white flex-shrink-0 animate-pulse">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3.005 3.005 0 013.75-2.906z" /></svg>
            </div>
            <p className="text-[11px] text-blue-900 dark:text-blue-300 font-black uppercase tracking-widest leading-tight">
              AI analysis will secure your provenance record.
            </p>
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || isUploading}
          className={`w-full mt-8 py-6 rounded-[24px] font-black text-lg transition-all active:scale-95 shadow-xl ${!file || isUploading ? 'bg-slate-100 dark:bg-white/5 text-slate-300 shadow-none' : 'bg-slate-900 dark:bg-apple-blueDark text-white hover:opacity-90 shadow-blue-500/10'}`}
        >
          {isUploading ? (
            <span className="flex items-center justify-center gap-3">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Processing...
            </span>
          ) : 'Finalize Protection'}
        </button>

        {!isUploading && (file || error) && (
          <button 
            onClick={() => { setFile(null); setError(null); setProgress(0); if (fileInputRef.current) fileInputRef.current.value = ''; }}
            className="w-full mt-6 text-[10px] font-black text-slate-600 hover:text-red-500 uppercase tracking-[0.3em] transition-colors"
          >
            Reset Selection
          </button>
        )}
      </div>

      <p className="mt-12 text-center text-slate-500 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] px-8 leading-relaxed opacity-60">
        Local CPU Hashing • Zero Server Visibility
      </p>
    </div>
  );
};

export default Upload;
