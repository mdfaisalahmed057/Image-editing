import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { logout } from '../services/firebase/authService';
import { useToast } from './Toast';

interface HeaderProps {
  onHome?: () => void;
  onExport?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onHome, onExport }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (location.pathname === '/') {
      e.preventDefault();
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/#${id}`);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Session Terminated', 'info');
      navigate('/');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] w-auto">
      <div className="bg-dark/40 backdrop-blur-2xl border border-white/5 px-6 md:px-8 py-4 rounded-full flex items-center gap-6 md:gap-12 shadow-2xl">
        <Link 
          to="/"
          className="flex items-center gap-3 cursor-pointer group" 
          onClick={onHome}
        >
          <div className="w-6 h-6 bg-accent rounded-sm rotate-45 group-hover:rotate-[225deg] transition-transform duration-700"></div>
          <span className="hidden sm:inline text-xs font-display font-black tracking-[0.4em] uppercase text-white">DRIP</span>
        </Link>

        <div className="hidden lg:flex items-center gap-8">
          {['Product', 'Workflow', 'Capabilities', 'Pricing'].map(item => (
            <a 
              key={item} 
              href={`#${item.toLowerCase().replace(' ', '-')}`} 
              onClick={(e) => handleNavClick(e, item.toLowerCase().replace(' ', '-'))}
              className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 hover:text-accent transition-colors"
            >
              {item}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-4 border-l border-white/10 pl-4 md:pl-12">
          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="w-10 h-10 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center overflow-hidden cursor-pointer hover:border-accent transition-all ring-offset-2 ring-offset-black focus:ring-2 focus:ring-accent"
              >
                <img 
                  src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}&background=111&color=7CFF4E`} 
                  alt="Profile" 
                  className="w-full h-full object-cover" 
                />
              </button>

              {isMenuOpen && (
                <div className="absolute top-full mt-4 right-0 w-64 bg-zinc-950 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-2xl p-2 animate-fade-in origin-top-right backdrop-blur-xl">
                  <div className="px-4 py-3 border-b border-white/5 mb-2">
                    <p className="text-[10px] font-black text-white uppercase tracking-tighter truncate">{user?.displayName || 'Creator'}</p>
                    <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest truncate">{user?.email}</p>
                  </div>
                  <Link 
                    to="/profile" 
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-accent hover:bg-white/5 rounded-xl transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                    My Archive
                  </Link>
                  <Link 
                    to="/editor" 
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-accent hover:bg-white/5 rounded-xl transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                    Open Studio
                  </Link>
                  <div className="pt-2 mt-2 border-t border-white/5">
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                      Terminate Session
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link 
              to="/auth"
              className="px-6 py-2 bg-accent text-black text-[10px] font-black uppercase tracking-widest rounded-full hover:bg-white transition-all shadow-lg shadow-accent/10"
            >
              Enter Forge
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Header;