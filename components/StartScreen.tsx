import React, { useState, useRef, useEffect } from 'react';
import Header from './Header';
import { UploadIcon } from './icons';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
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
      className="relative w-full h-full overflow-hidden cursor-col-resize select-none"
      onMouseMove={handleMove}
      onTouchMove={handleMove}
    >
      <img src={after} className="absolute inset-0 w-full h-full object-cover grayscale brightness-50" alt="After" />
      <div className="absolute inset-y-0 left-0 border-r border-accent/40 overflow-hidden" style={{ width: `${pos}%` }}>
        <div className="relative h-full w-[800px] md:w-[1200px]">
          <img src={before} className="absolute inset-0 w-full h-full object-cover grayscale brightness-50" alt="Before" />
        </div>
      </div>
      <div className="absolute top-0 bottom-0 w-0.5 bg-accent/60 pointer-events-none" style={{ left: `${pos}%` }}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-black border border-accent/30 rounded-full flex items-center justify-center shadow-2xl backdrop-blur-xl group-hover:scale-110 transition-transform">
           <div className="flex gap-1.5">
              <svg className="w-2.5 h-2.5 text-accent rotate-180" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              <svg className="w-2.5 h-2.5 text-accent" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
           </div>
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none"></div>
      <div className="absolute bottom-8 left-8 pointer-events-none z-20">
        <h4 className="text-2xl font-bebas italic text-white uppercase tracking-tight">{label}</h4>
        <p className="text-[10px] font-black text-accent uppercase tracking-widest mt-2">{sublabel}</p>
      </div>
    </div>
  );
};

const StartScreen: React.FC<StartScreenProps> = ({ onFileSelect, recentAssets = [], onSelectAsset, isLoadingAssets = false }) => {
  const [sliderPos, setSliderPos] = useState(50);
  const isDragging = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const socialCardsRef = useRef<HTMLDivElement>(null);
  const pricingRef = useRef<HTMLDivElement>(null);
  const workflowRef = useRef<HTMLDivElement>(null);
  const matrixRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadButtonRef = useRef<HTMLDivElement>(null);
  
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleUploadClick = () => {
    if (isAuthenticated) {
      fileInputRef.current?.click();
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
      // Matrix (Capabilities Grid) Animation
      if (matrixRef.current) {
        const cards = matrixRef.current.querySelectorAll('.capability-card');
        gsap.fromTo(cards, 
          { y: 60, opacity: 0, scale: 0.95 },
          {
            y: 0, opacity: 1, scale: 1,
            stagger: 0.2, duration: 1.2, ease: "expo.out",
            scrollTrigger: {
              trigger: matrixRef.current,
              start: "top 75%",
            }
          }
        );
      }

      // Existing Workflow Animations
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
              start: "top 60%",
            }
          }
        );
      }

      // Dynamic Upload Button Migration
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
          borderRadius: "9999px",
          backgroundColor: "rgba(5, 6, 8, 0.8)",
          borderColor: "rgba(124, 255, 78, 0.2)",
        });
      }

      // Social Grid Animations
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

      // Pricing Table Animations
      if (pricingRef.current) {
        const pricingCards = pricingRef.current.querySelectorAll('.pricing-card');
        gsap.fromTo(pricingCards, 
          { y: 100, opacity: 0 },
          {
            y: 0, opacity: 1,
            stagger: 0.15, duration: 1.2, ease: "power4.out",
            scrollTrigger: {
              trigger: pricingRef.current,
              start: "top 80%",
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

      {/* HERO SECTION */}
      <section 
        id="product"
        ref={containerRef}
        className="relative h-screen w-full comparison-slider overflow-hidden select-none"
        onMouseDown={() => (isDragging.current = true)}
        onTouchStart={() => (isDragging.current = true)}
        onMouseMove={handleMove}
        onTouchMove={handleMove}
      >
        <div className="absolute inset-0 w-full h-full">
          <img 
            src="https://images.unsplash.com/photo-1542332213-9b5a5a3fad35?q=80&w=2000&auto=format&fit=crop" 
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
              src="https://images.unsplash.com/photo-1542332213-9b5a5a3fad35?q=80&w=2000&auto=format&fit=crop&grayscale=1" 
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none" 
              alt="Before" 
              draggable={false}
              style={{ width: '100vw' }}
            />
          </div>
        </div>

        <div className="absolute top-0 bottom-0 z-20 w-1 bg-accent/60 group pointer-events-none" style={{ left: `${sliderPos}%` }}>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-14 h-14 bg-accent rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(124,255,78,0.6)] scale-90 group-hover:scale-100 transition-transform">
              <div className="flex gap-1.5"><div className="w-1 h-3 bg-black rounded-full"></div><div className="w-1 h-3 bg-black rounded-full"></div></div>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING ACTION UPLOAD BUTTON */}
      <div 
        ref={uploadButtonRef}
        className="fixed bottom-12 right-12 z-[100] transition-shadow duration-500"
      >
        <button 
          onClick={handleUploadClick}
          className="flex items-center gap-6 cursor-pointer bg-dark/40 backdrop-blur-3xl border border-white/5 p-4 rounded-3xl hover:border-accent/40 transition-all shadow-2xl active:scale-95 group"
        >
          <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center shadow-lg shadow-accent/20 transition-transform group-hover:scale-105">
            <UploadIcon className="w-8 h-8 text-black" />
          </div>
          <div className="pr-6 text-left">
            <h4 className="text-sm font-black uppercase tracking-widest text-white">
              {isAuthenticated ? 'Upload Image' : 'Login to Forge'}
            </h4>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">
              {isAuthenticated ? 'Start editing instantly' : 'Join the elite creators'}
            </p>
          </div>
        </button>
        <input 
          ref={fileInputRef}
          type="file" 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange} 
        />
      </div>

      {/* NEW SECTION: CAPABILITIES MATRIX */}
      <section id="capabilities" className="py-40 px-6 bg-[#050608] relative z-20">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-8">
            <div className="max-w-2xl">
              <span className="text-accent text-[11px] font-black tracking-[0.5em] uppercase mb-8 block">Neural Capabilities</span>
              <h2 className="text-6xl md:text-8xl font-bebas italic leading-none tracking-tighter uppercase">Infinite <span className="text-outline text-accent">Possibilities</span></h2>
            </div>
            <p className="text-zinc-500 font-bold text-xs uppercase tracking-[0.3em] max-w-sm">From apparel swap to environmental reimagining, PhotonForge redefines the boundaries of digital editorial work.</p>
          </div>

          <div ref={matrixRef} className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Card 1: Video - Apparel Synthesis */}
            <div className="capability-card group relative aspect-video bg-zinc-900 rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl">
              <video autoPlay muted loop playsInline className="w-full h-full object-cover grayscale brightness-50 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-1000">
                <source src="https://assets.mixkit.co/videos/preview/mixkit-fashion-model-showing-off-her-outfit-34531-large.mp4" type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none"></div>
              <div className="absolute bottom-8 left-8">
                <h4 className="text-3xl font-bebas italic text-white uppercase tracking-tight">Apparel Synthesis</h4>
                <p className="text-[10px] font-black text-accent uppercase tracking-widest mt-2">Swap and fit garments in real-time</p>
              </div>
            </div>

            {/* Card 2: Interactive Slider - Bokeh Induction */}
            <div className="capability-card group relative aspect-video bg-zinc-900 rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl">
              <MiniSlider 
                before="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1200&auto=format&fit=crop" 
                after="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1200&auto=format&fit=crop&blur=80"
                label="Neural Bokeh"
                sublabel="Intelligent Depth of Field Induction"
              />
            </div>

            {/* Card 3: Interactive Slider - Atmospheric Shift */}
            <div className="capability-card group relative aspect-video bg-zinc-900 rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl">
              <MiniSlider 
                before="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1200&auto=format&fit=crop" 
                after="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1200&auto=format&fit=crop&grayscale=1"
                label="Environmental Shift"
                sublabel="Global Atmospheric Remastering"
              />
            </div>

            {/* Card 4: Video - Neural Reimagine */}
            <div className="capability-card group relative aspect-video bg-zinc-900 rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl">
              <video autoPlay muted loop playsInline className="w-full h-full object-cover grayscale brightness-50 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-1000">
                <source src="https://assets.mixkit.co/videos/preview/mixkit-top-aerial-shot-of-a-person-editing-photos-34358-large.mp4" type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none"></div>
              <div className="absolute bottom-8 left-8">
                <h4 className="text-3xl font-bebas italic text-white uppercase tracking-tight">Neural Reconstruct</h4>
                <p className="text-[10px] font-black text-accent uppercase tracking-widest mt-2">Re-imagine scenes from raw text</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLOUD ASSETS SECTION */}
      {recentAssets.length > 0 && (
        <section className="py-24 px-8 bg-zinc-950/50 border-t border-white/5 relative z-30">
          <div className="max-w-[1440px] mx-auto">
            <div className="flex justify-between items-end mb-12">
              <div>
                <span className="text-accent text-[9px] font-black tracking-[0.4em] uppercase mb-3 block">Cloud Storage</span>
                <h2 className="text-4xl md:text-5xl font-bebas italic text-white uppercase tracking-tighter">Recent Forge Assets</h2>
              </div>
              <button onClick={() => navigate('/editor')} className="text-[10px] font-black text-zinc-500 uppercase tracking-widest hover:text-accent transition-colors">View All Archive</button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {recentAssets.slice(0, 6).map((asset) => (
                <div 
                  key={asset.id} 
                  onClick={() => onSelectAsset?.(asset)}
                  className="group relative aspect-[3/4] bg-zinc-900 rounded-2xl overflow-hidden border border-white/5 cursor-pointer hover:border-accent/40 transition-all"
                >
                  <img src={asset.originalUrl} alt={asset.fileName} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80"></div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-[8px] font-black text-accent uppercase tracking-widest mb-1">{asset.type}</p>
                    <p className="text-[10px] font-bold text-white truncate uppercase tracking-tighter">{asset.fileName}</p>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-accent/10 backdrop-blur-sm">
                    <span className="px-4 py-2 bg-accent text-black text-[9px] font-black uppercase tracking-widest rounded-full">Restore Work</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* HOW IT WORKS / WORKFLOW SECTION */}
      <section id="workflow" ref={workflowRef} className="bg-[#050608] py-40 px-6 overflow-hidden">
        <div className="max-w-[1440px] mx-auto flex flex-col items-center">
          <div className="workflow-content text-center mb-24 max-w-4xl">
            <span className="text-accent text-[11px] font-black tracking-[0.5em] uppercase mb-8 block">The Workflow</span>
            <h2 className="text-7xl md:text-[9rem] font-bebas italic leading-[0.85] tracking-tighter uppercase mb-12">
              NEURAL <br className="md:hidden" />
              <span className="text-outline text-accent">REVOLUTION</span>
            </h2>
            <p className="mx-auto text-zinc-400 font-bold text-xs md:text-sm uppercase tracking-[0.3em] leading-loose">
              Harness the power of Gemini 2.5 to transform raw pixels into professional editorial assets. <br className="hidden md:block"/>
              Upload your vision, command the light, and export excellence in seconds.
            </p>
          </div>

          <div className="workflow-video relative w-full aspect-video md:aspect-[21/9] bg-zinc-900 rounded-[3rem] md:rounded-[5rem] overflow-hidden shadow-[0_0_150px_rgba(0,0,0,0.7)] border border-white/5 group">
            <div className="absolute   pointer-events-none z-10 transition-opacity group-hover:opacity-0"></div>
            <video 
              autoPlay 
              muted 
              loop 
              playsInline 
              className="w-full h-full object-cover    hover:grayscale-0 hover:brightness-100 transition-all duration-1000"
            >
              <source src="../assets/website_video.mp4" type="video/mp4"  />
            </video>
            {/* <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
              <div className="w-24 h-24 bg-accent/20 backdrop-blur-xl rounded-full border border-accent/30 flex items-center justify-center scale-90 group-hover:scale-100 transition-transform duration-700">
                 <div className="w-0 h-0 border-t-[12px] border-t-transparent border-l-[18px] border-l-accent border-b-[12px] border-b-transparent ml-2"></div>
              </div>
            </div> */}
          </div>
        </div>
      </section>

      {/* SOCIAL SECTION */}
      <section id="presets" className="bg-black py-40 overflow-hidden min-h-[900px] flex flex-col items-center relative z-0">
        <div className="w-full max-w-[1440px] px-8 relative z-20">
          <div className="text-center relative z-0 mb-[-40px]">
            <h2 className="flex flex-col items-center select-none tracking-tighter">
              <span className="block text-[10vw] md:text-[7vw] font-black text-white leading-[0.7] uppercase">What's Up</span>
              <span className="block font-serif italic text-[11vw] md:text-[9vw] text-zinc-800 font-light lowercase mt-[-2.5vw]">on socials</span>
            </h2>
          </div>
          <div ref={socialCardsRef} className="relative flex items-end justify-center h-[750px] mt-24 perspective-[2000px]">
            {socialImages.map((img, i) => (
              <div key={i} className="absolute w-[300px] md:w-[380px] aspect-[3/4.4] rounded-[3.5rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.8)] cursor-pointer hover:z-[60] group bg-zinc-900"
                style={{ transform: `translateX(${(i - 2) * 190}px) translateY(${Math.abs(i - 2) * 65}px) rotate(${(i - 2) * 12}deg)`, zIndex: 20 - Math.abs(i - 2) }}>
                <div className="w-full h-full relative group-hover:scale-105 group-hover:rotate-0 transition-transform duration-700">
                  <img src={img} className={`w-full h-full object-cover transition-all duration-1000 ${i === 2 ? '' : 'grayscale group-hover:grayscale-0'}`} alt={`Social ${i}`} />
                  {i === 2 && <div className="absolute inset-0 ring-4 ring-inset ring-accent/30 rounded-[3.5rem] pointer-events-none"></div>}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60 group-hover:opacity-10 transition-opacity duration-700"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-accent/5 blur-[160px] rounded-full pointer-events-none z-10"></div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" ref={pricingRef} className="py-40 px-6 bg-[#050608] border-t border-white/5 relative z-20">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-center mb-32 flex flex-col items-center">
             <span className="text-accent text-[11px] font-black tracking-[0.5em] uppercase mb-8 block">Investment</span>
             <h2 className="text-7xl md:text-[8rem] font-bebas italic leading-[0.85] tracking-tighter uppercase">
               <span className="text-white">Choose Your</span> <br/>
               <span className="text-accent bg-black px-8 inline-block">Power Level</span>
             </h2>
             <p className="mt-8 text-zinc-500 font-medium text-sm md:text-lg max-w-xl mx-auto uppercase tracking-widest">Simplicity is the ultimate sophistication. <br/> Transparent pricing for every creator.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, i) => (
              <div 
                key={plan.name} 
                className={`pricing-card relative p-12 md:p-16 flex flex-col transition-all duration-700 hover:bg-black group border border-white/10 bg-zinc-950 shadow-2xl
                  rounded-l-[4rem] rounded-r-none hover:border-accent/30 opacity-0
                `}
              >
                {plan.highlighted && <div className="absolute top-8 right-8 bg-accent text-black text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-tighter shadow-lg shadow-accent/20">Most Popular</div>}
                <div className="mb-12">
                  <h4 className="text-accent text-xs font-black uppercase tracking-[0.4em] mb-4">{plan.name}</h4>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl md:text-6xl font-display font-black tracking-tighter">$</span>
                    <span className="text-7xl md:text-8xl font-display font-black tracking-tighter leading-none">{plan.price}</span>
                    <span className="text-zinc-600 font-bold uppercase tracking-widest text-xs">/mo</span>
                  </div>
                </div>
                <div className="flex-grow space-y-6 mb-16">
                  {plan.features.map(f => (
                    <div key={f} className="flex items-center gap-4 group/item">
                      <div className="w-1.5 h-1.5 bg-accent group-hover/item:scale-150 transition-transform rounded-full"></div>
                      <span className="text-zinc-400 group-hover/item:text-white transition-colors text-sm font-bold uppercase tracking-widest">{f}</span>
                    </div>
                  ))}
                </div>
                <button className={`w-full py-6 text-xs font-black uppercase tracking-[0.3em] transition-all rounded-2xl ${plan.highlighted ? 'bg-accent text-black hover:bg-white shadow-xl shadow-accent/10' : 'bg-zinc-900 text-zinc-400 border border-white/5 hover:bg-white hover:text-black hover:border-white'}`}>
                  Start with {plan.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="relative pt-32 pb-20 px-8 bg-dark overflow-hidden text-center border-t border-white/5">
        <h3 className="text-[12vw] font-bebas italic leading-[0.75] text-white uppercase tracking-tighter mb-12">Always<br/><span className="text-outline text-accent">Bringing</span><br/>The Edit.</h3>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600">© 2025 PHOTONFORGE // ALL RIGHTS RESERVED.</p>
      </footer>
    </div>
  );
};

export default StartScreen;