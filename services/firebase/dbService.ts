import { collection, addDoc, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "../../config/firebase/db";
import { COLLECTIONS } from "../../schema/appSchema";
import type { ImageMetadata, UserInteraction } from "../../types/index";

/**
 * Save generated or uploaded image metadata to Firestore
 */
export const saveImageMetadata = async (metadata: Omit<ImageMetadata, 'id'>) => {
  return await addDoc(collection(db, COLLECTIONS.IMAGES), {
    ...metadata,
    timestamp: Date.now()
  });
};

/**
 * Log user interactions for analytics
 */
export const logInteraction = async (interaction: Omit<UserInteraction, 'id'>) => {
  return await addDoc(collection(db, COLLECTIONS.INTERACTIONS), {
    ...interaction,
    timestamp: Date.now()
  });
};

/**
 * Fetch all images belonging to a specific user
 */
export const getUserImages = async (userId: string) => {
  const q = query(
    collection(db, COLLECTIONS.IMAGES),
    where("userId", "==", userId),
    orderBy("timestamp", "desc")
  );
  const snapshot = await getDocs(q);
  // Fix: Spread types may only be created from object types.
  // Casting doc.data() to object ensures it is recognized as a spreadable type by the TypeScript compiler.
  return snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as object) } as ImageMetadata));
};