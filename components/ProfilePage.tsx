
import React, { useState, useEffect } from 'react';
import Header from './Header';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getUserImages } from '../services/firebase/dbService';
import type { ImageMetadata } from '../types/index';
import MagicLoader from './MagicLoader';

const ProfilePage: React.FC = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [assets, setAssets] = useState<ImageMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
        <header className="mb-24 flex flex-col md:flex-row justify-between items-end gap-12">
          <div className="max-w-2xl">
            <span className="text-accent text-[11px] font-black tracking-[0.5em] uppercase mb-8 block">Member Profile</span>
            <h1 className="text-7xl md:text-9xl font-bebas italic leading-[0.85] tracking-tighter uppercase">
              YOUR <span className="text-outline text-accent">CREATIVE</span><br/>ARCHIVE
            </h1>
          </div>
          <div className="flex items-center gap-6 p-6 bg-zinc-950 border border-white/5 rounded-[2rem]">
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-accent/20">
               <img src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName}&background=111&color=7CFF4E`} alt="User" className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase text-accent tracking-[0.2em] mb-1">Authenticated</p>
              <p className="text-lg font-bebas text-white uppercase tracking-wider leading-none">{user?.displayName || 'Unknown Creator'}</p>
              <p className="text-[9px] font-bold text-zinc-500 uppercase mt-1 tracking-widest">{assets.length} Assets Forged</p>
            </div>
          </div>
        </header>

        {assets.length === 0 ? (
          <div className="py-40 text-center border-t border-white/5">
             <h2 className="text-4xl font-bebas italic text-zinc-800 uppercase mb-8">No assets in the forge yet</h2>
             <button 
               onClick={() => navigate('/editor')}
               className="px-12 py-5 bg-white text-black text-xs font-black uppercase tracking-[0.4em] hover:bg-accent transition-all rounded-full"
             >
               Start Forging
             </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {assets.map((asset) => (
              <div 
                key={asset.id}
                onClick={() => navigate('/editor', { state: { resumeAsset: asset } })}
                className="group relative aspect-[3/4] bg-zinc-900 rounded-[2.5rem] overflow-hidden border border-white/5 cursor-pointer hover:border-accent/40 transition-all duration-500"
              >
                <img 
                  src={asset.originalUrl} 
                  alt={asset.fileName} 
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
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
