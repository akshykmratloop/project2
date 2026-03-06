export interface User {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  authProvider: 'email' | 'google' | 'microsoft' | 'apple' | 'replit';
  emailVerified: boolean;
  isImpersonating?: boolean;
  originalAdminId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpsertUser {
  id: string;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  profileImageUrl?: string | null;
  authProvider?: string;
  googleId?: string;
  microsoftId?: string;
  appleId?: string;
}
