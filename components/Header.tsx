
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';

interface HeaderProps {
  onHome?: () => void;
  // Added onExport property to fix the TypeScript error in App.tsx
  onExport?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onHome, onExport }) => {
  return (
    <nav className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] w-auto">
      <div className="bg-dark/40 backdrop-blur-2xl border border-white/5 px-8 py-4 rounded-full flex items-center gap-12 shadow-2xl">
        <div 
          className="flex items-center gap-3 cursor-pointer group" 
          onClick={onHome}
        >
          <div className="w-6 h-6 bg-accent rounded-sm rotate-45 group-hover:rotate-[225deg] transition-transform duration-700"></div>
          <span className="text-xs font-display font-black tracking-[0.4em] uppercase text-white">PhotonForge</span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {['Product', 'Presets', 'Pricing'].map(item => (
            <a 
              key={item} 
              href={`#${item.toLowerCase()}`} 
              className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 hover:text-accent transition-colors"
            >
              {item}
            </a>
          ))}
        </div>

        {/* Conditionally render the button based on whether onExport is provided */}
        {onExport ? (
          <button 
            onClick={onExport}
            className="px-6 py-2 bg-accent text-black text-[10px] font-black uppercase tracking-widest rounded-full hover:bg-white transition-all"
          >
            Export Render
          </button>
        ) : (
          <button className="px-6 py-2 bg-accent text-black text-[10px] font-black uppercase tracking-widest rounded-full hover:bg-white transition-all">
            Start Editing
          </button>
        )}
      </div>
    </nav>
  );
};

export default Header;
