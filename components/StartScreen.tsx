import React, { useState, useRef, useEffect } from 'react';
import Header from './Header';
import { UploadIcon } from './icons';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register ScrollTrigger plugin
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface StartScreenProps {
  onFileSelect: (files: FileList | null) => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onFileSelect }) => {
  const [sliderPos, setSliderPos] = useState(50);
  const isDragging = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const socialCardsRef = useRef<HTMLDivElement>(null);
  const pricingRef = useRef<HTMLDivElement>(null);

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

  // Animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Social Cards Animation
      const cards = Array.from(socialCardsRef.current?.children || []);
      if (cards.length > 0) {
        gsap.fromTo(cards, 
          { y: 350, opacity: 0, scale: 0.85 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            stagger: 0.1,
            duration: 1.5,
            ease: "expo.out",
            scrollTrigger: {
              trigger: socialCardsRef.current,
              start: "top 95%",
              toggleActions: "play none none reverse",
            }
          }
        );
      }

      // Pricing Section Animation
      if (pricingRef.current) {
        gsap.from(pricingRef.current.querySelectorAll('.pricing-card'), {
          y: 100,
          opacity: 0,
          stagger: 0.15,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: pricingRef.current,
            start: "top 80%",
          }
        });
      }
    });

    return () => ctx.revert();
  }, []);

  const socialImages = [
    "https://cdn.prod.website-files.com/67b5a02dc5d338960b17a7e9/6830302dadd0727e6ac034dd_ln-social-img-6.webp",
    "https://images.unsplash.com/photo-1550147760-44c9f285473f?w=800&q=80",
    "https://cdn.prod.website-files.com/67b5a02dc5d338960b17a7e9/68d3ba8449f0506fbaad037b_Lano-5-on-track-p-800.webp",
    "https://images.unsplash.com/photo-1582234033215-690227187c34?w=800&q=80",
    "https://images.unsplash.com/photo-1547996160-81dfa63595dd?w=800&q=80"
  ];

  const pricingPlans = [
    { name: "Starter", price: "0", features: ["10 AI Renders / mo", "Basic Editing Tools", "Community Presets", "Standard Export"] },
    { name: "Creator", price: "29", features: ["Unlimited AI Renders", "Advanced Neural Lab", "Custom Preset Engine", "4K High-Res Export", "Priority Support"], highlighted: true },
    { name: "Studio", price: "99", features: ["Team Collaboration", "API Integration", "Dedicated Support", "Commercial Licensing", "White-label Sharing"] }
  ];

  return (
    <div className="scroll-container bg-dark text-white font-sans selection:bg-accent selection:text-black">
      <Header onHome={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

      {/* HERO COMPARISON SLIDER */}
      <section 
        ref={containerRef}
        className="relative h-screen w-full comparison-slider"
        onMouseDown={() => (isDragging.current = true)}
        onTouchStart={() => (isDragging.current = true)}
        onMouseMove={handleMove}
        onTouchMove={handleMove}
      >
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1542332213-9b5a5a3fad35?q=80&w=2000&auto=format&fit=crop" 
            className="comparison-image"
            alt="After"
          />
          <div className="absolute inset-0 bg-dark/20 flex items-center justify-end pr-20 pointer-events-none">
            <div className="flex flex-col items-end gap-4">
              <span className="text-accent text-[11px] font-black tracking-[0.4em] uppercase">Edited with PhotonForge</span>
              <h1 className="text-7xl md:text-9xl font-bebas italic text-white leading-none text-right">
                BEYOND<br/>THE SHOT
              </h1>
            </div>
          </div>
        </div>

        <div 
          className="absolute inset-0 z-10 border-r border-accent/30 overflow-hidden" 
          style={{ width: `${sliderPos}%` }}
        >
          <img 
            src="https://images.unsplash.com/photo-1542332213-9b5a5a3fad35?q=80&w=2000&auto=format&fit=crop&grayscale=1" 
            className="comparison-image h-full w-[100vw]"
            style={{ width: `calc(100vw)` }}
            alt="Before"
          />
          <div className="absolute inset-0 bg-dark/40 flex items-center pl-20 pointer-events-none">
            <div className="flex flex-col items-start gap-4">
              <span className="text-zinc-500 text-[11px] font-black tracking-[0.4em] uppercase">Original Raw File</span>
              <h1 className="text-7xl md:text-9xl font-bebas italic text-outline text-zinc-600 leading-none">
                THE RAW<br/>REALITY
              </h1>
            </div>
          </div>
        </div>

        <div 
          className="absolute top-0 bottom-0 z-20 w-1 bg-accent/50 group"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-14 h-14 bg-accent rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(124,255,78,0.5)] group-hover:scale-110 transition-transform">
              <div className="flex gap-1.5">
                <div className="w-1 h-3 bg-black rounded-full"></div>
                <div className="w-1 h-3 bg-black rounded-full"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-12 right-12 z-50">
          <label className="flex items-center gap-6 cursor-pointer bg-dark/40 backdrop-blur-xl border border-white/5 p-4 rounded-3xl hover:border-accent/30 transition-all shadow-2xl">
            <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center">
              <UploadIcon className="w-8 h-8 text-black" />
            </div>
            <div className="pr-6">
              <h4 className="text-sm font-black uppercase tracking-widest text-white">Upload yours</h4>
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">Start editing instantly</p>
            </div>
            <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
          </label>
        </div>
      </section>

      {/* PRODUCT FEATURES */}
      <section id="product" className="py-40 px-12 bg-dark">
        <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-32">
          <div className="flex flex-col gap-10">
            <span className="text-accent text-[11px] font-black tracking-[0.4em] uppercase">Work the way you think</span>
            <h2 className="text-6xl md:text-8xl font-display font-black tracking-tighter uppercase leading-[0.9]">Always<br/>Bringing<br/><span className="text-outline">The Edit.</span></h2>
          </div>
          <div className="grid grid-cols-1 gap-12">
            {[
              { title: "Background Removal", desc: "U²-Net AI isolation with pixel-perfect edges in seconds." },
              { title: "Neural Fitting", desc: "Place text and assets behind subjects with intelligent layering." },
              { title: "Signature Presets", desc: "A curated set of cinematic looks designed by creative directors." }
            ].map((feature, i) => (
              <div key={i} className="group border-b border-white/5 pb-10 hover:border-accent transition-colors">
                <span className="text-accent font-bebas italic text-2xl">0{i + 1}</span>
                <h3 className="text-3xl font-display font-black uppercase mt-2 mb-4">{feature.title}</h3>
                <p className="text-zinc-500 text-sm font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOCIAL SECTION */}
      <section className="bg-black py-40 overflow-hidden min-h-[1100px] flex flex-col items-center relative z-0">
        <div className="w-full max-w-[1440px] px-8 relative z-20">
          
          <div className="text-center relative z-0 mb-[-40px]">
            <h2 className="flex flex-col items-center select-none tracking-tighter">
              <span className="block text-[10vw] md:text-[7vw] font-black text-white leading-[0.7] uppercase">What's Up</span>
              <span className="block font-serif italic text-[11vw] md:text-[9vw] text-zinc-800 font-light lowercase mt-[-2.5vw]">on socials</span>
            </h2>
          </div>

          <div 
            ref={socialCardsRef} 
            className="relative flex items-end justify-center h-[750px] mt-24 perspective-[2000px]"
          >
            {socialImages.map((img, i) => {
              const rotate = (i - 2) * 12;
              const translateX = (i - 2) * 190;
              const translateY = Math.abs(i - 2) * 65;
              const isCenter = i === 2;
              
              return (
                <div 
                  key={i} 
                  className="absolute w-[300px] md:w-[380px] aspect-[3/4.4] rounded-[3.5rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.8)] cursor-pointer hover:z-[60] group bg-zinc-900"
                  style={{ 
                    transform: `translateX(${translateX}px) translateY(${translateY}px) rotate(${rotate}deg)`,
                    zIndex: 20 - Math.abs(i - 2)
                  }}
                >
                  <div className="w-full h-full relative group-hover:scale-105 group-hover:rotate-0 transition-transform duration-700">
                    <img 
                      src={img} 
                      className={`w-full h-full object-cover transition-all duration-1000 ${isCenter ? '' : 'grayscale group-hover:grayscale-0'}`} 
                      alt={`Social ${i}`} 
                      onLoad={() => ScrollTrigger.refresh()}
                    />
                    {isCenter && (
                        <div className="absolute inset-0 ring-4 ring-inset ring-accent/30 rounded-[3.5rem] pointer-events-none"></div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60 group-hover:opacity-10 transition-opacity duration-700"></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-accent/5 blur-[160px] rounded-full pointer-events-none z-10"></div>
      </section>

      {/* PRICING SECTION - STEVE JOBS AESTHETIC */}
      <section id="pricing" ref={pricingRef} className="py-40 px-6 bg-[#050608] border-t border-white/5">
        <div className="max-w-[1240px] mx-auto">
          <div className="text-center mb-32 flex flex-col items-center">
             <span className="text-accent text-[11px] font-black tracking-[0.5em] uppercase mb-8 block">Investment</span>
             <h2 className="text-7xl md:text-[8rem] font-bebas italic leading-[0.85] tracking-tighter uppercase">
               Choose Your <br/>
               <span className="text-outline text-accent">Power Level</span>
             </h2>
             <p className="mt-8 text-zinc-500 font-medium text-sm md:text-lg max-w-xl mx-auto uppercase tracking-widest">
               Simplicity is the ultimate sophistication. <br/> Transparent pricing for every creator.
             </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-white/5 rounded-[4rem] overflow-hidden">
            {pricingPlans.map((plan, i) => (
              <div 
                key={plan.name}
                className={`pricing-card relative p-12 md:p-16 flex flex-col bg-zinc-950 transition-all duration-700 hover:bg-black group
                  ${i !== 2 ? 'border-b md:border-b-0 md:border-r border-white/10' : ''}
                  ${i === 0 ? 'rounded-tl-[3.5rem] rounded-bl-[3.5rem]' : ''}
                  ${i === 2 ? 'rounded-tr-none rounded-br-none' : ''} 
                `}
                /* Asymmetric edges: left is rounded, right is sharp */
              >
                {plan.highlighted && (
                  <div className="absolute top-8 right-8 bg-accent text-black text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-tighter">
                    Most Popular
                  </div>
                )}
                
                <div className="mb-12">
                  <h4 className="text-accent text-xs font-black uppercase tracking-[0.4em] mb-4">{plan.name}</h4>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl md:text-6xl font-display font-black tracking-tighter">$</span>
                    <span className="text-7xl md:text-8xl font-display font-black tracking-tighter leading-none">{plan.price}</span>
                    <span className="text-zinc-600 font-bold uppercase tracking-widest text-xs">/mo</span>
                  </div>
                </div>

                <div className="flex-grow space-y-6 mb-16">
                  {plan.features.map(feature => (
                    <div key={feature} className="flex items-center gap-4 group/item">
                      <div className="w-1.5 h-1.5 bg-accent group-hover/item:scale-150 transition-transform rounded-full"></div>
                      <span className="text-zinc-400 group-hover/item:text-white transition-colors text-sm font-bold uppercase tracking-widest">{feature}</span>
                    </div>
                  ))}
                </div>

                <button className={`w-full py-6 text-xs font-black uppercase tracking-[0.3em] transition-all rounded-2xl
                  ${plan.highlighted 
                    ? 'bg-accent text-black hover:bg-white' 
                    : 'bg-zinc-900 text-zinc-400 border border-white/5 hover:bg-white hover:text-black hover:border-white'}
                `}>
                  Start with {plan.name}
                </button>
              </div>
            ))}
          </div>
          
          <div className="mt-20 text-center">
            <p className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.4em]">
              All plans include high-speed neural processing. No credit card required to start.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL BRANDING FOOTER */}
      <footer className="relative pt-32 pb-20 px-8 bg-dark overflow-hidden">
        <div className="max-w-[1240px] mx-auto flex flex-col items-center gap-16">
          <div className="w-20 h-20 bg-accent rounded-2xl flex items-center justify-center rotate-12 hover:rotate-45 transition-transform duration-700 cursor-pointer">
            <div className="w-10 h-10 bg-black rotate-45"></div>
          </div>
          
          <div className="text-center">
            <h3 className="text-[12vw] font-bebas italic leading-[0.75] text-white uppercase tracking-tighter">
              Always<br/>
              <span className="text-outline text-accent">Bringing</span><br/>
              The Edit.
            </h3>
          </div>

          <div className="flex flex-col md:flex-row justify-between w-full items-center gap-12 mt-20 text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600">
            <div className="flex gap-12">
              <span className="hover:text-accent cursor-pointer transition-colors">Instagram</span>
              <span className="hover:text-accent cursor-pointer transition-colors">TikTok</span>
              <span className="hover:text-accent cursor-pointer transition-colors">YouTube</span>
            </div>
            <span>© 2025 PHOTONFORGE // ALL RIGHTS RESERVED.</span>
            <div className="flex gap-12">
              <span className="hover:text-white cursor-pointer transition-colors">Privacy</span>
              <span className="hover:text-white cursor-pointer transition-colors">Terms</span>
              <span className="hover:text-white cursor-pointer transition-colors">Legal</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default StartScreen;