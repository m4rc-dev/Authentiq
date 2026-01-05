
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { dbService } from '../services/dbService';
import { SubscriptionTier } from '../types';
import { useToast } from '../App';

const Pricing: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const user = dbService.getCurrentUser();

  const handleUpgrade = (tier: SubscriptionTier) => {
    if (!user) { navigate('/auth'); return; }
    dbService.upgradeTier(tier);
    showToast(`Successfully moved to ${tier.toUpperCase()} Protocol`, 'success');
    navigate('/dashboard');
  };

  const plans = [
    {
      id: 'free' as SubscriptionTier,
      name: 'Standard',
      price: '$0',
      description: 'Casual digital tracking.',
      features: ['5 Monthly Verifications', 'SHA-256 Hashing', 'Local Record Tracking'],
      button: 'Current Plan',
    },
    {
      id: 'pro' as SubscriptionTier,
      name: 'Pro Registry',
      price: '$12',
      description: 'Serious creators & collectors.',
      features: ['Unlimited Proofs', 'AI Trust Insights', 'Priority Processing', 'API Search Tools'],
      button: 'Upgrade to Pro',
      popular: true,
    },
    {
      id: 'business' as SubscriptionTier,
      name: 'Enterprise',
      price: '$49',
      description: 'Galleries and agencies.',
      features: ['White-Label Proofs', 'Multi-User Access', 'Audit Logs', 'Dedicated Support'],
      button: 'Go Enterprise',
    }
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4">
      <header className="text-center mb-16">
        <h1 className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tighter mb-4">Protocol Tiers</h1>
        <p className="text-slate-600 dark:text-slate-400 font-semibold text-lg max-w-xl mx-auto">Scalable cryptographic security for your personal or professional registry.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        {plans.map((plan) => (
          <div 
            key={plan.id}
            className={`p-10 rounded-[40px] border-2 transition-all duration-500 relative flex flex-col h-full ${
              plan.id === 'pro' 
                ? 'border-blue-600 dark:border-apple-blueDark bg-white dark:bg-apple-surfaceDark shadow-2xl shadow-blue-500/10 scale-105 z-10' 
                : 'border-slate-100 dark:border-white/5 bg-white/50 dark:bg-apple-surfaceDark/50 shadow-sm'
            }`}
          >
            {plan.popular && (
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[9px] font-black uppercase px-6 py-2 rounded-full shadow-lg shadow-blue-500/30 tracking-widest">
                Recommended
              </span>
            )}
            
            <div className="mb-10 text-center md:text-left">
              <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-2">
                {plan.name}
              </h3>
              <div className="flex items-baseline justify-center md:justify-start gap-1">
                <span className="text-5xl font-black text-slate-900 dark:text-white">{plan.price}</span>
                <span className="text-sm text-slate-500 font-bold">/mo</span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-[0.2em] mt-4">{plan.description}</p>
            </div>

            <ul className="space-y-4 mb-12 flex-grow">
              {plan.features.map((f, i) => (
                <li key={i} className="flex items-start gap-4 text-sm font-black text-slate-700 dark:text-slate-300">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-blue-50 dark:bg-blue-900/10 text-blue-600">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" /></svg>
                  </div>
                  <span className="leading-tight">{f}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={() => handleUpgrade(plan.id)}
              disabled={user?.tier === plan.id}
              className={`w-full py-5 rounded-[22px] font-black text-sm active:scale-95 transition-all shadow-lg ${
                user?.tier === plan.id 
                  ? 'bg-slate-50 dark:bg-white/5 text-slate-400 dark:text-slate-700 shadow-none' 
                  : plan.id === 'pro'
                    ? 'bg-blue-600 text-white shadow-blue-500/20 hover:bg-blue-700' 
                    : 'bg-slate-900 dark:bg-white text-white dark:text-black shadow-slate-900/10'
              }`}
            >
              {user?.tier === plan.id ? 'Active Protocol' : plan.button}
            </button>
          </div>
        ))}
      </div>

      <p className="mt-20 text-center text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] max-w-sm mx-auto">
        Authentiq Gateway Security Protocol v2.5
      </p>
    </div>
  );
};

export default Pricing;
