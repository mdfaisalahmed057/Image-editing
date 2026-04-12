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

export interface TextLayer {
  id: string;
  text: string;
  fontFamily: string;
  color: string;
  size: string;
  scaleX: number;
  scaleY: number;
  weight: string;
  isStroke: boolean;
  opacity: number;
  x: number;
  y: number;
  align: 'left' | 'center' | 'right';
  behind: boolean;
  letterSpacing: string;
  lineHeight: string;
  rotation: number;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  strokeColor: string;
  strokeWidth: number;
}