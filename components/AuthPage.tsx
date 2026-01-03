import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from './Toast';

type AuthView = 'login' | 'signup' | 'forgot';

const ParticleBackground = () => {
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    const p = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: `${Math.random() * 3 + 2}px`,
      duration: `${Math.random() * 10 + 10}s`,
      delay: `${Math.random() * 5}s`,
      opacity: Math.random() * 0.5 + 0.2,
      color: Math.random() > 0.8 ? '#7CFF4E' : '#FFFFFF',
    }));
    setParticles(p);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDuration: p.duration,
            animationDelay: p.delay,
            opacity: p.opacity,
            bottom: '-20px',
            boxShadow: p.color === '#7CFF4E' ? '0 0 10px #7CFF4E' : 'none'
          }}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-dark/40"></div>
    </div>
  );
};

const AuthPage: React.FC = () => {
  const [view, setView] = useState<AuthView>('login');
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = (data: any) => {
    console.log('Auth data:', data);
    
    if (view === 'login') {
      showToast('Session Initialized Successfully');
    } else if (view === 'signup') {
      showToast('Workstation Created. Welcome to the Forge.');
    } else {
      showToast('Reset sequence sent to ' + data.email, 'info');
      setView('login');
      return;
    }
    
    navigate('/editor');
  };

  return (
    <div className="relative min-h-screen bg-[#050608] flex items-center justify-center p-0 md:p-6 lg:p-12 overflow-x-hidden">
      <ParticleBackground />

      {/* Back Button - Top Left Floating */}
      <button 
        onClick={() => navigate('/')}
        className="fixed top-8 left-8 z-[100] flex items-center gap-3 text-zinc-500 hover:text-accent transition-all group px-4 py-2 bg-black/20 backdrop-blur-md rounded-full border border-white/5"
      >
        <svg className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Back to site</span>
      </button>

      <div className="relative z-10 w-full max-w-[1240px] min-h-[600px] h-screen md:h-auto md:max-h-[90vh] bg-dark md:rounded-[4rem] overflow-hidden border-0 md:border md:border-white/5 shadow-[0_0_120px_rgba(0,0,0,0.9)] flex flex-col md:flex-row">
        
        {/* Left Side: Form Container */}
        <div className="w-full md:w-1/2 flex flex-col bg-[#050608] border-r border-white/5 relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-accent/5 blur-[120px] rounded-full"></div>
          
          {/* Scrollable Inner Area */}
          <div className="flex-grow overflow-y-auto custom-scrollbar p-10 md:p-16 lg:p-20 flex flex-col justify-center">
            <div className="relative z-10 mb-12">
              <Link to="/" className="inline-flex items-center gap-4 group mb-10">
                 <div className="w-6 h-6 bg-accent rounded-sm rotate-45 group-hover:rotate-[225deg] transition-transform duration-700"></div>
                 <span className="text-[10px] font-display font-black tracking-[0.5em] uppercase text-white">PhotonForge</span>
              </Link>

              <h1 className="text-5xl md:text-7xl font-bebas italic tracking-tighter text-white uppercase leading-[0.85]">
                {view === 'login' && <>Secure <br/> <span className="text-accent">Access</span></>}
                {view === 'signup' && <>Join The <br/> <span className="text-accent">Elite</span></>}
                {view === 'forgot' && <>Reset <br/> <span className="text-accent">Protocol</span></>}
              </h1>
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.4em] mt-6 max-w-sm leading-loose">
                {view === 'login' && 'The industry standard for neural image synthesis and editorial retouching.'}
                {view === 'signup' && 'Unlock Gemini 2.5 workflows and start rendering your vision today.'}
                {view === 'forgot' && 'Verification required. Enter credentials to recover access.'}
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 relative z-10">
              {view === 'signup' && (
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.4em]">Identity</label>
                  <input
                    {...register('name', { required: view === 'signup' })}
                    className="w-full bg-[#0A0A0A] border border-white/10 p-4 text-sm font-bold uppercase tracking-widest focus:border-accent outline-none transition-all placeholder:text-zinc-800"
                    placeholder="FULL NAME"
                  />
                  {errors.name && <span className="text-[8px] text-red-500 font-bold uppercase tracking-widest">Required</span>}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.4em]">Work Email</label>
                <input
                  {...register('email', { required: true, pattern: /^\S+@\S+$/i })}
                  className="w-full bg-[#0A0A0A] border border-white/10 p-4 text-sm font-bold uppercase tracking-widest focus:border-accent outline-none transition-all placeholder:text-zinc-800"
                  placeholder="PRO@PHOTON.AI"
                />
                {errors.email && <span className="text-[8px] text-red-500 font-bold uppercase tracking-widest">Invalid Email</span>}
              </div>

              {view !== 'forgot' && (
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.4em]">Passphrase</label>
                    {view === 'login' && (
                      <button type="button" onClick={() => setView('forgot')} className="text-[8px] font-black text-accent uppercase tracking-[0.3em] hover:text-white transition-colors">Forgot Access?</button>
                    )}
                  </div>
                  <input
                    {...register('password', { required: true, minLength: 6 })}
                    type="password"
                    className="w-full bg-[#0A0A0A] border border-white/10 p-4 text-sm font-bold uppercase tracking-widest focus:border-accent outline-none transition-all placeholder:text-zinc-800"
                    placeholder="••••••••"
                  />
                  {errors.password && <span className="text-[8px] text-red-500 font-bold uppercase tracking-widest">Min 6 characters</span>}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-5 bg-accent text-black font-black uppercase tracking-[0.3em] hover:bg-white transition-all shadow-2xl shadow-accent/10 mt-2 active:scale-95"
              >
                {view === 'login' && 'Initiate Session'}
                {view === 'signup' && 'Create Workstation'}
                {view === 'forgot' && 'Verify Identity'}
              </button>
            </form>

            <div className="mt-10 text-left relative z-10">
              {view === 'login' ? (
                <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.3em]">
                  New Creator? <button onClick={() => setView('signup')} className="text-accent hover:text-white ml-2 transition-colors">Join the forge</button>
                </p>
              ) : (
                <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.3em]">
                  Already Registered? <button onClick={() => setView('login')} className="text-accent hover:text-white ml-2 transition-colors">Login</button>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Showcase */}
        <div className="hidden md:block w-1/2 relative bg-[#080808]">
          <img 
            src="https://images.unsplash.com/photo-1542332213-9b5a5a3fad35?q=80&w=1400&auto=format&fit=crop" 
            className="w-full h-full object-cover grayscale brightness-[0.4] hover:brightness-[0.6] transition-all duration-1000"
            alt="Showcase"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050608] via-transparent to-transparent"></div>
          
          <div className="absolute bottom-20 left-16 lg:left-20 right-16 lg:right-20">
             <div className="flex gap-4 mb-8">
               {[1,2,3].map(i => <div key={i} className="w-12 h-1 bg-accent/30 rounded-full"></div>)}
             </div>
             <h3 className="text-5xl lg:text-6xl font-bebas italic text-white leading-none uppercase tracking-tighter mb-8">
               Beyond <br/> <span className="text-outline text-accent">Conventional</span> <br/> Edits.
             </h3>
             <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.5em] leading-relaxed max-w-xs">
               Integrated with Gemini 3 Pro Vision for pixel-perfect scene reconstruction and localized neural retouching.
             </p>
          </div>

          <div className="absolute top-20 right-16 lg:right-20 border border-white/10 bg-black/40 backdrop-blur-xl p-5 rounded-3xl">
            <div className="flex items-center gap-4">
              <div className="w-2 h-2 bg-accent rounded-full animate-pulse shadow-[0_0_10px_#7CFF4E]"></div>
              <span className="text-[9px] font-black uppercase tracking-widest text-white">Neural Cluster Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;