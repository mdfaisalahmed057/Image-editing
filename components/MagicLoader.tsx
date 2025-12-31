/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

interface MagicLoaderProps {
  message?: string;
}

const MagicLoader: React.FC<MagicLoaderProps> = ({ message = "Processing..." }) => {
  return (
    <div className="flex flex-col items-center gap-8 bg-black/90 p-12 rounded-[3rem] border border-white/5 shadow-2xl">
      <div className="relative w-24 h-24">
        {/* Outer Ring */}
        <div className="absolute inset-0 border-4 border-[#C8FF00]/10 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-t-[#C8FF00] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        
        {/* Inner Pulsing Core */}
        <div className="absolute inset-4 bg-[#C8FF00] rounded-full animate-pulse blur-sm opacity-50"></div>
        <div className="absolute inset-6 border border-white/40 rounded-full animate-ping"></div>
        
        {/* Orbiting Particles */}
        <div className="absolute inset-[-10px] animate-[spin_3s_linear_infinite]">
          <div className="w-2 h-2 bg-[#C8FF00] rounded-full absolute top-0 left-1/2 -translate-x-1/2 shadow-[0_0_15px_#C8FF00]"></div>
        </div>
      </div>
      
      <div className="text-center">
        <p className="text-3xl font-black italic uppercase tracking-tighter text-[#C8FF00] animate-pulse">
          {message}
        </p>
        <p className="text-[10px] text-zinc-600 mt-2 uppercase tracking-[0.5em] font-bold">Neural Engine Calibration Active</p>
      </div>
    </div>
  );
};

export default MagicLoader;