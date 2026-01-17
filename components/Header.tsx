
import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

interface HeaderProps {
  onHome?: () => void;
  onExport?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onHome, onExport }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (location.pathname === '/') {
      e.preventDefault();
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] w-auto">
      <div className="bg-dark/40 backdrop-blur-2xl border border-white/5 px-8 py-4 rounded-full flex items-center gap-12 shadow-2xl">
        <Link 
          to="/"
          className="flex items-center gap-3 cursor-pointer group" 
          onClick={onHome}
        >
          <div className="w-6 h-6 bg-accent rounded-sm rotate-45 group-hover:rotate-[225deg] transition-transform duration-700"></div>
          <span className="text-xs font-display font-black tracking-[0.4em] uppercase text-white">PhotonForge</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {['Product', 'Workflow', 'Presets', 'Pricing'].map(item => (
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

        {onExport ? (
          <button 
            onClick={onExport}
            className="px-6 py-2 bg-accent text-black text-[10px] font-black uppercase tracking-widest rounded-full hover:bg-white transition-all"
          >
            Export Render
          </button>
        ) : (
          <Link 
            to="/editor"
            className="px-6 py-2 bg-accent text-black text-[10px] font-black uppercase tracking-widest rounded-full hover:bg-white transition-all"
          >
            Open Studio
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Header;