import React, { useState, useRef, useEffect } from 'react';
import Header from './Header';
import { UploadIcon, CameraIcon } from './icons';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isFirebaseConfigured } from '../config/firebase/app';
import type { ImageMetadata } from '../types/index';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface StartScreenProps {
  onFileSelect: (files: FileList | null) => void;
  recentAssets?: ImageMetadata[];
  onSelectAsset?: (asset: ImageMetadata) => void;
  isLoadingAssets?: boolean;
}

const MiniSlider: React.FC<{ before: string, after: string, label: string, sublabel: string }> = ({ before, after, label, sublabel }) => {
  const [pos, setPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = 'touches' in e ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const p = ((x - rect.left) / rect.width) * 100;
    setPos(Math.min(Math.max(p, 0), 100));
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full overflow-hidden cursor-col-resize select-none group"
      onMouseMove={handleMove}
      onTouchMove={handleMove}
    >
      <img src={after} className="absolute inset-0 w-full h-full object-cover grayscale brightness-50" alt="After" />
      <div className="absolute inset-y-0 left-0 border-r border-accent/40 overflow-hidden" style={{ width: `${pos}%` }}>
        <div className="relative h-full w-[800px] md:w-[1200px]">
          <img src={before} className="absolute inset-0 w-full h-full object-cover grayscale brightness-50" alt="Before" />
        </div>
      </div>
      
      <div className="absolute top-4 left-4 z-30 px-3 py-1 bg-black/50 backdrop-blur-md rounded-full text-[8px] font-black uppercase tracking-widest text-zinc-400 border border-white/5 opacity-0 group-hover:opacity-100 transition-opacity">Before</div>
      <div className="absolute top-4 right-4 z-30 px-3 py-1 bg-accent text-black rounded-full text-[8px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">After</div>

      <div className="absolute top-0 bottom-0 w-0.5 bg-accent/60 pointer-events-none" style={{ left: `${pos}%` }}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 bg-black border border-accent/30 rounded-full flex items-center justify-center shadow-2xl backdrop-blur-xl group-hover:scale-110 transition-transform">
           <div className="flex gap-1">
              <svg className="w-2 h-2 md:w-2.5 md:h-2.5 text-accent rotate-180" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              <svg className="w-2 h-2 md:w-2.5 md:h-2.5 text-accent" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
           </div>
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none"></div>
      <div className="absolute bottom-4 left-4 md:bottom-8 md:left-8 pointer-events-none z-20">
        <h4 className="text-xl md:text-2xl font-bebas italic text-white uppercase tracking-tight">{label}</h4>
        <p className="text-[8px] md:text-[10px] font-black text-accent uppercase tracking-widest mt-1 md:mt-2">{sublabel}</p>
      </div>
    </div>
  );
};

const StartScreen: React.FC<StartScreenProps> = ({ onFileSelect, recentAssets = [], onSelectAsset, isLoadingAssets = false }) => {
  const [sliderPos, setSliderPos] = useState(50);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const isDragging = useRef(false);
  const promoVideoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const socialCardsRef = useRef<HTMLDivElement>(null);
  const pricingRef = useRef<HTMLDivElement>(null);
  const workflowRef = useRef<HTMLDivElement>(null);
  const matrixRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const uploadButtonRef = useRef<HTMLDivElement>(null);
  
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleUploadClick = () => {
    if (isAuthenticated || !isFirebaseConfigured) {
      fileInputRef.current?.click();
    } else {
      navigate('/auth');
    }
  };

  const handleCameraClick = () => {
    if (isAuthenticated || !isFirebaseConfigured) {
      cameraInputRef.current?.click();
    } else {
      navigate('/auth');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFileSelect(e.target.files);
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = 'touches' in e ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const position = ((x - rect.left) / rect.width) * 100;
    setSliderPos(Math.min(Math.max(position, 0), 100));
  };

  useEffect(() => {
    const handleUp = () => (isDragging.current = false);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchend', handleUp);
    return () => {
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchend', handleUp);
    };
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (matrixRef.current) {
        const cards = matrixRef.current.querySelectorAll('.capability-card');
        gsap.fromTo(cards, 
          { y: 60, opacity: 0, scale: 0.95 },
          {
            y: 0, opacity: 1, scale: 1,
            stagger: 0.2, duration: 1.2, ease: "expo.out",
            scrollTrigger: {
              trigger: matrixRef.current,
              start: "top 85%",
            }
          }
        );
      }

      if (workflowRef.current) {
        gsap.fromTo(workflowRef.current.querySelector('.workflow-content'),
          { y: 50, opacity: 0 },
          {
            y: 0, opacity: 1,
            duration: 1, ease: "power3.out",
            scrollTrigger: {
              trigger: workflowRef.current,
              start: "top 80%",
            }
          }
        );

        gsap.fromTo(workflowRef.current.querySelector('.workflow-video'),
          { y: 100, opacity: 0, scale: 0.95 },
          {
            y: 0, opacity: 1, scale: 1,
            duration: 1.5, ease: "expo.out",
            scrollTrigger: {
              trigger: workflowRef.current,
              start: "top 70%",
            }
          }
        );
      }

      if (uploadButtonRef.current && containerRef.current) {
        gsap.to(uploadButtonRef.current, {
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "bottom center",
            scrub: 1.2,
          },
          left: "50%",
          right: "auto",
          xPercent: -50,
          bottom: "32px",
          scale: 0.9,
        });
      }

      const socialCards = Array.from(socialCardsRef.current?.children || []);
      if (socialCards.length > 0) {
        gsap.fromTo(socialCards, 
          { y: 350, opacity: 0, scale: 0.85 },
          {
            y: 0, opacity: 1, scale: 1,
            stagger: 0.1, duration: 1.5, ease: "expo.out",
            scrollTrigger: {
              trigger: socialCardsRef.current,
              start: "top 95%",
              toggleActions: "play none none reverse",
            }
          }
        );
      }

      if (pricingRef.current) {
        const pricingCards = pricingRef.current.querySelectorAll('.pricing-card');
        gsap.fromTo(pricingCards, 
          { y: 100, opacity: 0 },
          {
            y: 0, opacity: 1,
            stagger: 0.15, duration: 1.2, ease: "power4.out",
            scrollTrigger: {
              trigger: pricingRef.current,
              start: "top 90%",
              toggleActions: "play none none reverse",
            }
          }
        );
      }
      
      ScrollTrigger.refresh();
    });
    
    return () => ctx.revert();
  }, []);

  const socialImages = [
    "https://i.pinimg.com/1200x/32/3c/68/323c68f960f5848ef8f1b9b5122c1636.jpg",
    "https://i.pinimg.com/736x/19/f3/c2/19f3c23f55436f0df5b794ac0acaf292.jpg",
    "https://i.pinimg.com/736x/55/5c/c1/555cc167794237087afbed1d3ba759f9.jpg",
    "https://i.pinimg.com/1200x/b0/8f/1b/b08f1bac8652e6237d9fb7344bdf13bf.jpg",
    "https://i.pinimg.com/736x/53/bb/04/53bb04d43aeac6e79864850e81b4ff37.jpg",
  ];

  const pricingPlans = [
    { name: "Starter", price: "0", features: ["10 AI Renders / mo", "Basic Editing Tools", "Community Presets", "Standard Export"] },
    { name: "Creator", price: "29", features: ["Unlimited AI Renders", "Advanced Neural Lab", "Custom Preset Engine", "4K High-Res Export", "Priority Support"], highlighted: true },
    { name: "Studio", price: "99", features: ["Team Collaboration", "API Integration", "Dedicated Support", "Commercial Licensing", "White-label Sharing"] }
  ];

  return (
    <div className="bg-[#050608] min-h-screen text-white font-sans selection:bg-accent selection:text-black">
      <Header onHome={() => navigate("/")} />

      <section 
        id="product"
        ref={containerRef}
        className="relative h-[60vh] md:h-screen w-full comparison-slider overflow-hidden select-none"
        onMouseDown={() => (isDragging.current = true)}
        onTouchStart={() => (isDragging.current = true)}
        onMouseMove={handleMove}
        onTouchMove={handleMove}
      >
        <div className="absolute inset-0 w-full h-full">
          <img 
            src="../assets/pixshop-export.png" 
            className="w-full h-full object-cover pointer-events-none select-none" 
            alt="After" 
            draggable={false}
          />
        </div>

        <div 
          className="absolute inset-y-0 left-0 z-10 border-r-2 border-accent/40 overflow-hidden pointer-events-none select-none" 
          style={{ width: `${sliderPos}%` }}
        >
          <div className="relative h-full w-[100vw]">
            <img 
              src="../assets/quit_strength.jpg" 
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none" 
              alt="Before" 
              draggable={false}
              style={{ width: '100vw' }}
            />
          </div>
        </div>

        <div className="absolute top-0 bottom-0 z-20 w-1 bg-accent/60 group pointer-events-none" style={{ left: `${sliderPos}%` }}>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-10 h-10 md:w-14 md:h-14 bg-accent rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(124,255,78,0.6)] scale-90 group-hover:scale-100 transition-transform">
              <div className="flex gap-1 md:gap-1.5"><div className="w-0.5 md:w-1 h-2 md:h-3 bg-black rounded-full"></div><div className="w-0.5 md:w-1 h-2 md:h-3 bg-black rounded-full"></div></div>
            </div>
          </div>
        </div>

      </section>

      <div 
        ref={uploadButtonRef}
        className="fixed bottom-6 right-6 md:bottom-12 md:right-12 z-[100] transition-all duration-500 flex flex-row items-center gap-2 md:gap-3"
      >
        {/* CAMERA BUTTON - MOBILE ONLY */}
        <button 
          onClick={handleCameraClick}
          className="md:hidden flex items-center justify-center cursor-pointer bg-dark/60 backdrop-blur-3xl border border-white/10 p-2 rounded-2xl hover:border-accent/40 transition-all shadow-2xl active:scale-95 group"
        >
          <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center shadow-lg shadow-accent/20 transition-transform group-hover:scale-105">
            <CameraIcon className="w-6 h-6 text-black" />
          </div>
        </button>

        <button 
          onClick={handleUploadClick}
          className="flex items-center gap-3 cursor-pointer bg-dark/60 backdrop-blur-3xl border border-white/10 p-2 md:p-3 rounded-2xl md:rounded-[2rem] hover:border-accent/40 transition-all shadow-2xl active:scale-95 group"
        >
          <div className="w-12 h-12 md:w-16 md:h-16 bg-accent rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg shadow-accent/20 transition-transform group-hover:scale-105">
            <UploadIcon className="w-6 h-6 md:w-8 md:h-8 text-black" />
          </div>
          <div className="pr-4 md:pr-6 text-left">
            <h4 className="text-[10px] md:text-sm font-black uppercase tracking-widest text-white">
              {isAuthenticated ? 'Upload' : 'Login'}
            </h4>
            <p className="hidden md:block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">
              Start editing
            </p>
          </div>
        </button>
        
        {/* Hidden Inputs */}
        <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
        <input ref={cameraInputRef} type="file" className="hidden" accept="image/*" capture="environment" onChange={handleFileChange} />
      </div>

      <section id="capabilities" className="py-16 md:py-40 px-6 bg-[#050608] relative z-20">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 md:mb-24 gap-8">
            <div className="max-w-2xl">
              <span className="text-accent text-[9px] md:text-[11px] font-black tracking-[0.5em] uppercase mb-4 md:mb-8 block text-center md:text-left">AI Features</span>
              <h2 className="text-4xl md:text-8xl font-bebas italic leading-none tracking-tighter uppercase text-center md:text-left">Powerful <span className="text-outline text-accent">AI Edits</span></h2>
            </div>
            <p className="text-zinc-500 font-bold text-[10px] md:text-xs uppercase tracking-[0.3em] max-w-sm text-center md:text-left">The easiest way to edit your photos using AI.</p>
          </div>

          <div ref={matrixRef} className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <div className="capability-card group relative aspect-video bg-zinc-900 rounded-3xl md:rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl">
              {/* <video autoPlay muted loop playsInline className="w-full h-full object-cover grayscale brightness-50 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-1000">
                <source src="https://assets.mixkit.co/videos/preview/mixkit-fashion-model-showing-off-her-outfit-34531-large.mp4" type="video/mp4" />
              </video> */}
                <MiniSlider 
                before="https://i.pinimg.com/736x/10/21/55/1021553fc33229c487b30d5fbfa153fb.jpg" 
                after="https://i.pinimg.com/736x/db/15/06/db15064e515aa41282f03ba897c5a5d5.jpg"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none"></div>
              <div className="absolute bottom-6 left-6 md:bottom-8 md:left-8">
              </div>
            </div>

            <div className="capability-card group relative aspect-video bg-zinc-900 rounded-3xl md:rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl">
              <MiniSlider 
                before="https://i.pinimg.com/1200x/71/20/b3/7120b35aa5cda92a8700167ffbe59e66.jpg" 
                after="https://i.pinimg.com/1200x/ca/77/e3/ca77e300484302eb811e39e394bc9212.jpg"
              />
            </div>

            <div className="capability-card group relative aspect-video bg-zinc-900 rounded-3xl md:rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl">
              <MiniSlider 
                before="../assets/ronaldo.jpg" 
                after="../assets/after_ronaldo.jpg"
              />
            </div>

            <div className="capability-card group relative aspect-video bg-zinc-900 rounded-3xl md:rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl">
              {/* <video autoPlay muted loop playsInline className="w-full h-full object-cover grayscale brightness-50 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-1000">
                <source src="https://assets.mixkit.co/videos/preview/mixkit-top-aerial-shot-of-a-person-editing-photos-34358-large.mp4" type="video/mp4" />
              </video> */}
                <MiniSlider 
                before="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1200&auto=format&fit=crop" 
                after="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1200&auto=format&fit=crop&grayscale=1"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none"></div>
              <div className="absolute bottom-6 left-6 md:bottom-8 md:left-8">
              </div>
            </div>
          </div>
        </div>
      </section>

      {recentAssets.length > 0 && (
        <section className="py-12 md:py-24 px-6 md:px-8 bg-zinc-950/50 border-t border-white/5 relative z-30">
          <div className="max-w-[1440px] mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center md:items-end mb-10 gap-4">
              <div className="text-center md:text-left">
                <span className="text-accent text-[9px] font-black tracking-[0.4em] uppercase mb-2 block">Saved Photos</span>
                <h2 className="text-2xl md:text-5xl font-bebas italic text-white uppercase tracking-tighter">Your Recent Photos</h2>
              </div>
              <button onClick={() => navigate('/profile')} className="text-[9px] md:text-[10px] font-black text-zinc-500 uppercase tracking-widest hover:text-accent transition-colors">View All Images</button>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
              {recentAssets.slice(0, 6).map((asset) => (
                <div 
                  key={asset.id} 
                  onClick={() => onSelectAsset?.(asset)}
                  className="group relative aspect-[3/4] bg-zinc-900 rounded-xl md:rounded-2xl overflow-hidden border border-white/5 cursor-pointer hover:border-accent/40 transition-all"
                >
                  <img src={asset.originalUrl} alt={asset.fileName} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80"></div>
                  <div className="absolute bottom-3 left-3 md:bottom-4 md:left-4 right-3 md:right-4">
                    <p className="text-[7px] md:text-[8px] font-black text-accent uppercase tracking-widest mb-1">{asset.type}</p>
                    <p className="text-[9px] md:text-[10px] font-bold text-white truncate uppercase tracking-tighter">{asset.fileName}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="workflow" ref={workflowRef} className="bg-[#050608] py-16 md:py-40 px-6 overflow-hidden">
        <div className="max-w-[1440px] mx-auto flex flex-col items-center">
          <div className="workflow-content text-center mb-12 md:mb-24 max-w-4xl">
            <span className="text-accent text-[9px] md:text-[11px] font-black tracking-[0.5em] uppercase mb-6 md:mb-8 block">How It Works</span>
            <h2 className="text-4xl md:text-7xl lg:text-[9rem] font-bebas italic leading-tight md:leading-[0.85] tracking-tighter uppercase mb-8 md:mb-12">
              SMART <br className="md:hidden" />
              <span className="text-outline text-accent">EDITING</span>
            </h2>
            <p className="mx-auto text-zinc-400 font-bold text-[10px] md:text-sm uppercase tracking-[0.2em] md:tracking-[0.3em] leading-relaxed md:leading-loose">
              Use AI to make your photos look professional in seconds. <br className="hidden md:block"/>
              Upload a photo, choose an style, and save the result.
            </p>
          </div>

          <div className="workflow-video relative w-full max-w-5xl aspect-video bg-[#050608] rounded-3xl md:rounded-[3rem] overflow-hidden shadow-[0_0_120px_rgba(124,255,78,0.12)] border border-accent/20 group transition-transform duration-700 hover:scale-[1.01]">
            <video 
              ref={promoVideoRef}
              autoPlay muted={isVideoMuted} loop playsInline 
              className="w-full h-full object-cover"
            >
              <source src="/assets/drip_promo.mp4" type="video/mp4" />
            </video>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            <div className="absolute top-4 left-4 md:top-6 md:left-6 px-3 py-1.5 bg-black/70 backdrop-blur-md rounded-full border border-accent/30 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="text-[9px] font-black uppercase tracking-[0.25em] text-accent">DRIP Promo • Beat-Synced</span>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !isVideoMuted;
                setIsVideoMuted(next);
                if (promoVideoRef.current) promoVideoRef.current.muted = next;
              }}
              className="absolute bottom-4 right-4 md:bottom-6 md:right-6 px-4 py-2 bg-black/75 hover:bg-accent hover:text-black text-white backdrop-blur-md rounded-full border border-white/15 text-[10px] font-black uppercase tracking-[0.2em] transition-all cursor-pointer"
            >
              {isVideoMuted ? 'Unmute Beat' : 'Mute'}
            </button>
          </div>
        </div>
      </section>

      <section id="presets" className="bg-black py-16 md:py-40 overflow-hidden min-h-0 md:min-h-[900px] flex flex-col items-center relative z-0">
        <div className="w-full max-w-[1440px] px-8 relative z-20">
          <div className="text-center relative z-0 mb-[-20px] md:mb-[-40px]">
            <h2 className="flex flex-col items-center select-none tracking-tighter">
              <span className="block text-[12vw] md:text-[7vw] font-black text-white leading-[0.7] uppercase">Popular</span>
              <span className="block font-serif italic text-[14vw] md:text-[9vw] text-zinc-800 font-light lowercase mt-[-3vw]">Edits</span>
            </h2>
          </div>
          <div ref={socialCardsRef} className="relative flex items-end justify-center h-[400px] md:h-[750px] mt-12 md:mt-24 perspective-[2000px]">
            {socialImages.map((img, i) => {
              const isHovered = hoveredCard === i;
              const isAnyHovered = hoveredCard !== null;
              
              const baseTranslateX = (i - 2) * (window.innerWidth < 768 ? 60 : 190);
              const baseTranslateY = Math.abs(i - 2) * (window.innerWidth < 768 ? 20 : 65);
              const baseRotate = (i - 2) * (window.innerWidth < 768 ? 6 : 12);
              
              const translateX = isHovered ? baseTranslateX * 1.1 : baseTranslateX;
              const translateY = isHovered ? baseTranslateY - 60 : baseTranslateY;
              const rotate = isHovered ? 0 : baseRotate;
              const scale = isHovered ? 1.15 : (isAnyHovered ? 0.95 : 1);
              const zIndex = isHovered ? 60 : 20 - Math.abs(i - 2);

              return (
                <div 
                  key={i} 
                  onMouseEnter={() => setHoveredCard(i)}
                  onMouseLeave={() => setHoveredCard(null)}
                  className="absolute w-[220px] md:w-[380px] aspect-[3/4.4] rounded-[2rem] md:rounded-[3.5rem] overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.8)] cursor-pointer bg-zinc-900 transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                  style={{ 
                    transform: `translateX(${translateX}px) translateY(${translateY}px) rotate(${rotate}deg) scale(${scale})`, 
                    zIndex 
                  }}
                >
                  <img src={img} className={`w-full h-full object-cover transition-all duration-1000 ${isHovered || i === 2 ? 'grayscale-0' : 'grayscale'}`} alt={`Social ${i}`} />
                  <div className={`absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent transition-opacity duration-700 ${isHovered ? 'opacity-10' : 'opacity-60'}`}></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="pricing" ref={pricingRef} className="py-20 md:py-40 px-6 bg-[#050608] border-t border-white/5 relative z-20">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-center mb-16 md:mb-32 flex flex-col items-center">
             <span className="text-accent text-[9px] md:text-[11px] font-black tracking-[0.5em] uppercase mb-6 md:mb-8 block">Pricing</span>
             <h2 className="text-4xl md:text-7xl lg:text-[8rem] font-bebas italic leading-tight md:leading-[0.85] tracking-tighter uppercase">
               <span className="text-white">Choose Your</span> <br/>
               <span className="text-accent bg-black px-4 md:px-8 inline-block">Plan</span>
             </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {pricingPlans.map((plan) => (
              <div 
                key={plan.name} 
                className={`pricing-card relative p-8 md:p-16 flex flex-col border border-white/10 bg-zinc-950 shadow-2xl rounded-3xl md:rounded-l-[4rem] md:rounded-r-none hover:border-accent/30 transition-all duration-500`}
              >
                {plan.highlighted && <div className="absolute top-6 right-6 md:top-8 md:right-8 bg-accent text-black text-[8px] md:text-[9px] font-black px-2 py-1 rounded-full uppercase tracking-tighter">Most Popular</div>}
                <div className="mb-8 md:mb-12">
                  <h4 className="text-accent text-[10px] md:text-xs font-black uppercase tracking-[0.4em] mb-4">{plan.name}</h4>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl md:text-6xl font-display font-black tracking-tighter">$</span>
                    <span className="text-5xl md:text-8xl font-display font-black tracking-tighter leading-none">{plan.price}</span>
                    <span className="text-zinc-600 font-bold uppercase tracking-widest text-[10px]">/mo</span>
                  </div>
                </div>
                <div className="flex-grow space-y-4 md:space-y-6 mb-12 md:mb-16">
                  {plan.features.map(f => (
                    <div key={f} className="flex items-center gap-3 md:gap-4">
                      <div className="w-1 md:w-1.5 h-1 md:h-1.5 bg-accent rounded-full"></div>
                      <span className="text-zinc-400 text-[10px] md:text-sm font-bold uppercase tracking-widest">{f}</span>
                    </div>
                  ))}
                </div>
                <button className={`w-full py-4 md:py-6 text-[10px] md:text-xs font-black uppercase tracking-[0.3em] transition-all rounded-xl md:rounded-2xl ${plan.highlighted ? 'bg-accent text-black hover:bg-white' : 'bg-zinc-900 text-zinc-400 border border-white/5 hover:bg-white hover:text-black'}`}>
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="relative pt-20 pb-16 md:pt-32 md:pb-20 px-8 bg-dark overflow-hidden text-center border-t border-white/5">
        <h3 className="text-5xl md:text-[12vw] font-bebas italic leading-none md:leading-[0.75] text-white uppercase tracking-tighter mb-8 md:mb-12">Modern<br/><span className="text-outline text-accent">Photo</span><br/>Editing.</h3>
        <p className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600">© 2025 DRIP // ALL RIGHTS RESERVED.</p>
      </footer>
    </div>
  );
};

export default StartScreen;