import { collection, addDoc, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "../../config/firebase/db";
import { COLLECTIONS } from "../../schema/appSchema";
import type { ImageMetadata, UserInteraction } from "../../types/index";

/**
 * Save generated or uploaded image metadata to Firestore
 */
export const saveImageMetadata = async (metadata: Omit<ImageMetadata, 'id'>) => {
  if (!db) return null;
  return await addDoc(collection(db, COLLECTIONS.IMAGES), {
    ...metadata,
    timestamp: Date.now()
  });
};

/**
 * Log user interactions for analytics
 */
export const logInteraction = async (interaction: Omit<UserInteraction, 'id'>) => {
  if (!db) return null;
  return await addDoc(collection(db, COLLECTIONS.INTERACTIONS), {
    ...interaction,
    timestamp: Date.now()
  });
};

/**
 * Fetch all images belonging to a specific user
 */
export const getUserImages = async (userId: string) => {
  if (!db) return [];
  const q = query(
    collection(db, COLLECTIONS.IMAGES),
    where("userId", "==", userId)
  );
  
  const snapshot = await getDocs(q);
  
  const images = snapshot.docs.map(doc => ({ 
    id: doc.id, 
    ...(doc.data() as object) 
  } as ImageMetadata));
  
  // Client-side sort by timestamp descending to avoid needing a Firestore composite index
  return images.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
};