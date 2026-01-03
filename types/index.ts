export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt: number;
  lastLogin: number;
}

export interface ImageMetadata {
  id: string;
  userId: string;
  originalUrl: string;
  editedUrl?: string;
  fileName: string;
  type: 'upload' | 'edited' | 'imagine';
  prompt?: string;
  timestamp: number;
}

export interface UserInteraction {
  id: string;
  userId: string;
  type: 'filter' | 'retouch' | 'imagine' | 'crop' | 'export';
  timestamp: number;
  metadata?: any;
}