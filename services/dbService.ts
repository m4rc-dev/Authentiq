
import { VerificationRecord, User, SubscriptionTier } from '../types';

const STORAGE_KEY_RECORDS = 'veritrust_records';
const STORAGE_KEY_CURRENT_USER = 'veritrust_current_user';

export const dbService = {
  getRecords: (): VerificationRecord[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_RECORDS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Failed to read from storage", e);
      return [];
    }
  },

  getRecordById: (id: string): VerificationRecord | null => {
    const records = dbService.getRecords();
    return records.find(r => r.id.toUpperCase() === id.toUpperCase()) || null;
  },

  findRecordByHash: (hash: string): VerificationRecord | null => {
    const records = dbService.getRecords();
    return records.find(r => r.hash === hash) || null;
  },

  addRecord: (record: VerificationRecord) => {
    try {
      const records = dbService.getRecords();
      records.push(record);
      localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(records));
    } catch (e) {
      if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
        throw new Error('Registry limit reached on this device. Please clear some records.');
      }
      throw new Error('Could not save to digital ledger. Storage might be blocked.');
    }
  },

  getUserRecords: (userId: string): VerificationRecord[] => {
    const records = dbService.getRecords();
    return records.filter(r => r.userId === userId);
  },

  getCurrentUser: (): User | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
      if (!data) return null;
      const user = JSON.parse(data);
      if (!user.tier) user.tier = 'free';
      return user;
    } catch (e) {
      return null;
    }
  },

  setCurrentUser: (user: User | null) => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
      }
    } catch (e) {
      console.error("Failed to set user in storage", e);
    }
  },

  getUsageLimit: (tier: SubscriptionTier): number => {
    switch (tier) {
      case 'pro': return Infinity;
      case 'business': return Infinity;
      default: return 5;
    }
  },

  upgradeTier: (tier: SubscriptionTier) => {
    const user = dbService.getCurrentUser();
    if (user) {
      user.tier = tier;
      dbService.setCurrentUser(user);
    }
  }
};
