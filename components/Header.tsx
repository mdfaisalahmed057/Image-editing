
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

const SparkleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
  </svg>
);

interface HeaderProps {
  onExport?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onExport }) => {
  return (
    <header className="fixed top-0 left-0 right-0 py-10 px-12 flex items-center justify-between z-[100] transition-all duration-500 bg-gradient-to-b from-black/80 to-transparent">
      <div className="flex items-center gap-4 group cursor-pointer" onClick={() => window.location.reload()}>
          <div className="relative">
            <SparkleIcon className="w-5 h-5 text-accent group-hover:rotate-180 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-accent/30 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
          <h1 className="text-xs font-black uppercase tracking-[0.8em] text-white">
            PIXSHOP <span className="text-zinc-700">STUDIO</span>
          </h1>
      </div>
      
      <div className="flex items-center gap-8">
        <nav className="hidden lg:flex items-center gap-10">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500 hover:text-white cursor-pointer transition-colors">Performance</span>
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500 hover:text-white cursor-pointer transition-colors">Laboratory</span>
        </nav>
        
        <div className="flex items-center gap-4">
           {onExport && (
             <button 
              onClick={onExport}
              className="px-6 py-2.5 bg-accent text-black text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(200,255,0,0.3)] hover:scale-105 transition-all active:scale-95"
             >
               Export Work
             </button>
           )}
           <div className="w-8 h-[1px] bg-white/20"></div>
           <span className="text-[9px] font-black uppercase tracking-widest text-accent px-4 py-2 border border-accent/20">ACCESS GRANTED</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
