
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { UploadIcon } from './icons';

interface StartScreenProps {
  onFileSelect: (files: FileList | null) => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onFileSelect }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFileSelect(e.target.files);
  };

  const socialImages = [
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1976&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1974&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1974&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?q=80&w=1974&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?q=80&w=1974&auto=format&fit=crop"
  ];

  const partnerLogos = [
    "Google", "Ralph Lauren", "Android", "Monster Energy", "Logitech", "Uber", "Quadrant", "Bell Helmets", "Tumi", "Dell Technologies"
  ];

  return (
    <div className="scroll-container bg-[#080808]">
      {/* SECTION 1: THE HERO (Portrait + Topography + Background Text) */}
      <section className="scroll-section flex flex-col items-center justify-center overflow-hidden bg-[#0a0a0a] bg-topo">
        {/* Background Text Layer */}
        <div className="absolute inset-0 flex items-center justify-center z-0 pointer-events-none">
          <h1 className="text-[25vw] font-[1000] tracking-tighter uppercase italic stroke-text-heavy opacity-20 select-none">
            PIXSHOP
          </h1>
        </div>

        {/* Floating Topography Accents */}
        <div className="absolute top-[10%] left-[5%] opacity-30 animate-pulse">
           <svg width="200" height="150" viewBox="0 0 200 150" className="stroke-accent/40 fill-none">
              <path d="M10,140 C50,120 80,150 120,130 S180,100 190,40" strokeWidth="1" />
              <path d="M10,120 C50,100 80,130 120,110 S180,80 190,20" strokeWidth="0.5" />
           </svg>
        </div>

        {/* Subject Image (Portrait) */}
        <div className="relative z-10 w-full h-full flex items-center justify-center pt-20">
          <img 
            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1974&auto=format&fit=crop" 
            className="h-[90vh] w-auto object-contain grayscale mix-blend-screen hover:grayscale-0 transition-all duration-1000"
            alt="Lead Portrait"
          />
        </div>

        {/* Corner Brand Elements */}
        <div className="absolute left-12 bottom-12 z-20 flex flex-col gap-6 border-l border-accent/20 pl-8">
            <div className="space-y-1">
               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600">Next Sprint</p>
               <p className="text-white font-bold text-sm tracking-widest">MELBOURNE GP</p>
            </div>
            <div className="w-12 h-px bg-accent/30"></div>
            <div className="space-y-1">
               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600">Team Module</p>
               <p className="text-white font-bold text-sm tracking-widest">MCLAREN F1 SINCE 2019</p>
            </div>
        </div>

        <div className="absolute top-32 right-12 z-20 hidden md:block">
           <div className="px-6 py-3 border border-accent/30 bg-accent/5 backdrop-blur-md rounded-full flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-accent animate-ping"></div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">Studio Active // v2.5.0</span>
           </div>
        </div>
      </section>

      {/* SECTION 2: THE DUEL (ON/OFF TRACK) */}
      <section className="scroll-section flex items-center justify-center bg-[#050505] overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-1/3 z-10 pointer-events-none opacity-40">
           <img src="https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=2070&auto=format&fit=crop" className="h-full w-full object-cover grayscale" />
           <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#050505]"></div>
        </div>
        
        <div className="relative z-20 flex flex-col items-center">
           <div className="flex items-center gap-24 relative">
              <div className="text-center group cursor-default">
                 <h2 className="text-[12vw] font-[1000] italic uppercase tracking-tighter stroke-text-heavy opacity-20 group-hover:opacity-100 transition-all">ON</h2>
                 <p className="text-[10px] font-black tracking-[0.5em] text-zinc-600">TRACK</p>
              </div>
              <div className="text-center group cursor-default translate-y-12">
                 <h2 className="text-[12vw] font-[1000] italic uppercase tracking-tighter stroke-text-heavy opacity-20 group-hover:opacity-100 transition-all">OFF</h2>
                 <p className="text-[10px] font-black tracking-[0.5em] text-zinc-600">TRACK</p>
              </div>
              {/* Signature Style Overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <span className="text-[15vw] font-black text-accent text-neon italic translate-y-[-20%] rotate-[-6deg] opacity-80">
                   Duel
                 </span>
              </div>
           </div>
        </div>

        <div className="absolute right-0 top-0 bottom-0 w-1/3 z-10 pointer-events-none opacity-40">
           <img src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2070&auto=format&fit=crop" className="h-full w-full object-cover grayscale scale-x-[-1]" />
           <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#050505]"></div>
        </div>
      </section>

      {/* SECTION 3: SOCIALS (Fanned Out Gallery with Hover) */}
      <section className="scroll-section flex flex-col items-center justify-center bg-[#0a0a0a] py-24 overflow-hidden">
        <div className="text-center mb-24 space-y-2 z-20">
           <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter text-white">WHAT'S UP</h2>
           <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter stroke-text opacity-50">ON SOCIALS</h2>
        </div>

        <div className="relative w-full max-w-7xl flex justify-center items-end h-[45vh] perspective-1500 px-12">
          {socialImages.map((src, idx) => {
            const offset = idx - 2; 
            const rotation = offset * 15;
            const translateY = Math.abs(offset) * 40;
            const translateZ = -Math.abs(offset) * 100;
            const translateX = offset * 110;
            
            return (
              <div 
                key={idx}
                className="absolute w-44 md:w-60 aspect-[3/4] transition-all duration-700 ease-out z-10 hover:z-50 group cursor-pointer"
                style={{
                  transform: `translateX(${translateX}px) rotate(${rotation}deg) translateY(${translateY}px) translateZ(${translateZ}px)`
                }}
              >
                <div className="w-full h-full rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl transition-all duration-500 
                              group-hover:scale-125 group-hover:-translate-y-24 group-hover:rotate-0 group-hover:border-accent group-hover:shadow-[0_0_50px_rgba(200,255,0,0.2)]">
                  <img 
                    src={src} 
                    alt={`Social ${idx}`} 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-8">
                     <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center border border-accent/40 backdrop-blur-sm">
                        <span className="text-accent text-xs font-black">LN</span>
                     </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-32 z-20">
           <button className="px-10 py-4 bg-zinc-900 border border-white/10 text-[10px] font-black uppercase tracking-[0.5em] text-zinc-500 hover:text-accent hover:border-accent transition-all">
             Discover The Feed
           </button>
        </div>
      </section>

      {/* SECTION 4: THE ULTIMATE FOOTER (Exact Match to Screenshot) */}
      <section className="scroll-section flex flex-col items-center justify-center bg-[#0a0b08] bg-topo overflow-hidden">
        {/* Editorial Heading */}
        <div className="relative z-10 w-full max-w-6xl text-center mb-24 px-6">
            <h2 className="text-6xl md:text-[9vw] font-black leading-none uppercase tracking-tighter text-white select-none">
              ALWAYS <span className="text-zinc-800">BRINGING</span><br/>
              THE <span className="stroke-text-heavy opacity-40 italic">FIGHT.</span>
            </h2>
            <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 pointer-events-none">
               <span className="text-accent text-[14vw] opacity-40 font-black italic -rotate-12 translate-y-12 text-neon">
                 Lando
               </span>
            </div>
        </div>

        {/* Main Footer Layout */}
        <div className="relative z-10 w-full max-w-7xl grid md:grid-cols-3 gap-16 md:gap-8 items-center px-12 pb-12">
            {/* Left Nav (Pages) */}
            <div className="space-y-10 order-2 md:order-1">
               <div className="space-y-2">
                  <p className="text-[11px] font-black uppercase tracking-[0.5em] text-zinc-700">Pages</p>
                  <div className="flex flex-col gap-3">
                    {['HOME', 'ON TRACK', 'OFF TRACK', 'CALENDAR', 'STORE'].map(p => (
                      <span key={p} className="text-2xl font-[1000] uppercase tracking-tighter text-white hover:text-accent cursor-pointer transition-all hover:translate-x-2">
                        {p}
                      </span>
                    ))}
                  </div>
               </div>
               <div className="pt-4">
                  <span className="text-accent text-sm font-black uppercase tracking-[0.3em] cursor-pointer hover:underline underline-offset-8">
                    VISIT STORE →
                  </span>
               </div>
            </div>

            {/* Central Focal Point */}
            <div className="flex flex-col items-center gap-10 order-1 md:order-2">
               <div className="relative w-full max-w-[340px] aspect-[4/5] overflow-hidden rounded-[4rem] border border-white/10 group cursor-pointer shadow-2xl">
                  <img 
                    src="https://images.unsplash.com/photo-1542332213-9b5a5a3fad35?q=80&w=2070&auto=format&fit=crop" 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-110"
                    alt="Center Character"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                  {/* Topography overlay inside card */}
                  <div className="absolute inset-0 bg-topo opacity-10"></div>
               </div>
               <button className="group relative px-14 py-6 bg-zinc-950 border border-white/10 text-xs font-black uppercase tracking-[0.5em] text-white hover:bg-white hover:text-black transition-all overflow-hidden">
                 <span className="relative z-10">BUSINESS ENQUIRIES</span>
                 <div className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
               </button>
            </div>

            {/* Right Side (Socials) */}
            <div className="space-y-10 md:text-right order-3">
               <div className="space-y-2">
                  <p className="text-[11px] font-black uppercase tracking-[0.5em] text-zinc-700">Follow On</p>
                  <div className="flex flex-col gap-3">
                    {['TIKTOK', 'INSTAGRAM', 'YOUTUBE', 'TWITCH'].map(s => (
                      <span key={s} className="text-2xl font-[1000] uppercase tracking-tighter text-white hover:text-accent cursor-pointer transition-all hover:-translate-x-2">
                        {s}
                      </span>
                    ))}
                  </div>
               </div>
            </div>
        </div>

        {/* Brand Partner Ticker (Moving Horizontal Names) */}
        <div className="w-full mt-20 py-12 border-y border-white/5 bg-black/40 backdrop-blur-sm overflow-hidden">
            <div className="animate-marquee flex gap-32 whitespace-nowrap">
                {[...partnerLogos, ...partnerLogos].map((logo, idx) => (
                    <span key={idx} className="text-4xl font-black italic uppercase tracking-tighter text-zinc-900 hover:text-accent transition-colors cursor-default">
                        {logo}
                    </span>
                ))}
            </div>
        </div>

        {/* Legal Bottom Bar */}
        <div className="w-full max-w-7xl flex flex-col md:flex-row justify-between items-center py-10 px-12 gap-6 mt-auto">
            <span className="text-[10px] font-black text-zinc-800 uppercase tracking-[0.4em]">
              &copy; 2025 PIXSHOP STUDIO. ALL RIGHTS RESERVED
            </span>
            <div className="flex gap-12 text-[10px] font-black text-zinc-800 uppercase tracking-[0.4em]">
               <span className="hover:text-accent cursor-pointer transition-colors">PRIVACY POLICY</span>
               <span className="hover:text-accent cursor-pointer transition-colors">TERMS</span>
            </div>
        </div>
      </section>

      {/* Initiation Overlay */}
      <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[90]">
         <label htmlFor="master-upload" className="group relative cursor-pointer active:scale-95 transition-all">
            <div className="absolute -inset-1 bg-accent/20 rounded-sm blur-lg group-hover:bg-accent/40 transition"></div>
            <div className="relative px-12 py-5 bg-accent text-black font-black text-sm uppercase tracking-[0.3em] flex items-center gap-4">
               <UploadIcon className="w-5 h-5" />
               ENTER STUDIO
            </div>
         </label>
         <input id="master-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
      </div>
    </div>
  );
};

export default StartScreen;
