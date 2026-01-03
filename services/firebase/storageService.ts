import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../../config/firebase/storage";

/**
 * Upload an image file or blob to Firebase Storage and return its public URL
 */
export const uploadImage = async (file: File | Blob, path: string) => {
  const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}`;
  const fileRef = ref(storage, `${path}/${fileName}`);
  await uploadBytes(fileRef, file);
  return await getDownloadURL(fileRef);
};