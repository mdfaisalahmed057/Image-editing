/**
 * Firebase Firestore Schema definition
 * 
 * Collections:
 * - users: {uid} -> UserProfile
 * - images: {imageId} -> ImageMetadata
 * - interactions: {interactionId} -> UserInteraction
 */

export const COLLECTIONS = {
  USERS: 'users',
  IMAGES: 'images',
  INTERACTIONS: 'interactions',
} as const;

export const STORAGE_PATHS = {
  USER_UPLOADS: (userId: string) => `users/${userId}/uploads`,
  USER_EDITS: (userId: string) => `users/${userId}/edits`,
} as const;