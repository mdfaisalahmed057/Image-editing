import { CLOUDINARY_CONFIG } from "../cloudinaryService";

/**
 * Upload an image file or blob to Cloudinary and return its public URL.
 * Replaces the previous Firebase Storage implementation.
 */
export const uploadImage = async (file: File | Blob, path: string): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_CONFIG.upload_preset);
  formData.append('api_key', CLOUDINARY_CONFIG.apiKey);
  formData.append('folder', path); 

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Cloudinary upload failed');
    }

    const data = await response.json();
    // Return the secure URL for public access
    return data.secure_url;
  } catch (error) {
    console.error('Cloudinary Upload Error:', error);
    throw error;
  }
};