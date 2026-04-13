export type UserRole = 'admin' | 'trader' | 'viewer';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  themeColor: string;
  isDarkMode: boolean;
  confluences: string[]; // Custom confluence list for this user/admin
}

export interface Analysis {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  images: string[]; // Array of base64 images
  date: string;
  pair: string;
  comment: string;
  confluences: string[];
  likes: string[]; // Array of user UIDs
  annotations?: string[]; // Array of base64 canvas data corresponding to images
  status: 'pending' | 'success' | 'fail';
  createdAt: number;
}

export interface Comment {
  id: string;
  analysisId: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  text: string;
  createdAt: number;
}
