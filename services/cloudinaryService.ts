import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';

/**
 * Cloudinary Configuration
 * Note: Secret key is provided but client-side uploads should primarily use Unsigned Upload Presets
 * to avoid exposing the secret.
 */
export const CLOUDINARY_CONFIG = {
  cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '',
  apiKey: import.meta.env.VITE_CLOUDINARY_API_KEY || '',
  upload_preset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || ''
};

export const cld = new Cloudinary({ 
  cloud: { 
    cloudName: CLOUDINARY_CONFIG.cloudName,
    apiKey: CLOUDINARY_CONFIG.apiKey
  } 
});

/**
 * Returns an optimized version of a Cloudinary image URL
 * @param publicId The Cloudinary public ID
 */
export const getOptimizedUrl = (publicId: string, width: number = 1200, height?: number) => {
  const img = cld.image(publicId)
    .format('auto')
    .quality('auto');
    
  if (height) {
    img.resize(auto().gravity(autoGravity()).width(width).height(height));
  } else {
    img.resize(auto().width(width));
  }
  
  return img.toURL();
};