
import React, { useState, useEffect, useRef } from 'react';
import Header from './Header';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getUserImages, saveImageMetadata } from '../services/firebase/dbService';
import { uploadImage } from '../services/firebase/storageService';
import { STORAGE_PATHS } from '../schema/appSchema';
import { useImageState } from '../App';
import type { ImageMetadata } from '../types/index';
import MagicLoader from './MagicLoader';

const ProfilePage: React.FC = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [assets, setAssets] = useState<ImageMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { setHistory, setHistoryIndex } = useImageState();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      setHistory([file]);
      setHistoryIndex(0);
      navigate("/editor");
      if (user) {
        try {
          const url = await uploadImage(file, STORAGE_PATHS.USER_UPLOADS(user.uid));
          await saveImageMetadata({ userId: user.uid, originalUrl: url, fileName: file.name, type: 'upload', timestamp: Date.now() });
        } catch (err) {
          console.error("Backup failed:", err);
        }
      }
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleCameraClick = () => {
    cameraInputRef.current?.click();
  };

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/auth');
    }
  }, [isAuthenticated, loading, navigate]);

  useEffect(() => {
    if (user) {
      setIsLoading(true);
      getUserImages(user.uid)
        .then(setAssets)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [user]);

  if (loading || isLoading) return <div className="min-h-screen bg-black flex items-center justify-center"><MagicLoader message="Accessing Archive..." /></div>;

  return (
    <div className="bg-[#050608] min-h-screen text-white font-sans selection:bg-accent selection:text-black">
      <Header />
      
      <main className="max-w-[1440px] mx-auto px-8 pt-48 pb-24">
        {assets.length === 0 ? (
          <div className="py-40 flex flex-col items-center justify-center text-center mt-20">
             <h2 className="text-xl font-bold text-zinc-500 mb-8">No assets in the library</h2>
             <div className="flex flex-col md:flex-row gap-4">
               <button 
                 onClick={handleUploadClick}
                 className="flex items-center gap-2 px-8 py-4 bg-white text-black text-xs font-black uppercase tracking-widest transition-all rounded-full hover:bg-zinc-200"
               >
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
                 Upload Photo
               </button>
               
               {/* MOBILE ONLY CAMERA */}
               <button 
                 onClick={handleCameraClick}
                 className="md:hidden flex items-center gap-2 px-8 py-4 bg-accent text-black text-xs font-black uppercase tracking-widest transition-all rounded-full hover:bg-white"
               >
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15a2.25 2.25 0 0 0 2.25-2.25V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z"/></svg>
                 Take Picture
               </button>
             </div>
             
             <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e.target.files)} />
             <input ref={cameraInputRef} type="file" className="hidden" accept="image/*" capture="environment" onChange={(e) => handleImageUpload(e.target.files)} />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {assets.map((asset) => (
              <div 
                key={asset.id}
                onClick={() => navigate('/editor', { state: { resumeAsset: asset } })}
                className="group relative aspect-[3/4] bg-zinc-900 rounded-[2.5rem] overflow-hidden border border-white/5 cursor-pointer hover:border-accent/40 transition-all duration-500"
              >
                <div className="absolute inset-0 bg-zinc-800 animate-pulse z-0"></div>
                <img 
                  src={asset.originalUrl} 
                  alt={asset.fileName} 
                  onLoad={(e) => {
                    const target = e.currentTarget;
                    target.classList.remove('opacity-0');
                    target.previousElementSibling?.classList.add('hidden');
                  }}
                  className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-110 opacity-0 relative z-10" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-40 transition-opacity"></div>
                <div className="absolute bottom-8 left-8 right-8">
                  <span className="inline-block px-3 py-1 bg-accent/20 text-accent text-[8px] font-black uppercase tracking-widest rounded-full mb-3 border border-accent/20">
                    {asset.type}
                  </span>
                  <p className="text-xs font-black text-white uppercase tracking-tighter truncate mb-1">
                    {asset.fileName}
                  </p>
                  <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest">
                    {new Date(asset.timestamp).toLocaleDateString()} // {new Date(asset.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="absolute top-8 right-8 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                  <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center shadow-2xl">
                    <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="pt-32 pb-20 px-8 bg-dark text-center border-t border-white/5">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600">© 2025 DRIP ARCHIVES // END TO END ENCRYPTION ACTIVE</p>
      </footer>
    </div>
  );
};

export default ProfilePage;
