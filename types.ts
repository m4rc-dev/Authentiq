
export type SubscriptionTier = 'free' | 'pro' | 'business';

export interface VerificationRecord {
  id: string; // DT-XXXXXX
  userId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  hash: string;
  timestamp: number;
  status: 'authentic' | 'tampered' | 'not_found';
  aiMemo?: string;
  trustScore: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  tier: SubscriptionTier;
  usageCount?: number;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
