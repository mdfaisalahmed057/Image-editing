
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useMemo } from 'react';

interface TypographyPanelProps {
  text: string;
  setText: (v: string) => void;
  fontFamily: string;
  setFontFamily: (v: string) => void;
  color: string;
  setColor: (v: string) => void;
  size: string;
  setSize: (v: string) => void;
  scaleX: number;
  setScaleX: (v: number) => void;
  scaleY: number;
  setScaleY: (v: number) => void;
  weight: string;
  setWeight: (v: string) => void;
  isStroke: boolean;
  setIsStroke: (v: boolean) => void;
  opacity: number;
  setOpacity: (v: number) => void;
  x: number;
  setX: (v: number) => void;
  y: number;
  setY: (v: number) => void;
  align: 'left' | 'center' | 'right';
  setAlign: (v: 'left' | 'center' | 'right') => void;
  behind: boolean;
  setBehind: (v: boolean) => void;
  letterSpacing: string;
  setLetterSpacing: (v: string) => void;
  lineHeight: string;
  setLineHeight: (v: string) => void;
  rotation: number;
  setRotation: (v: number) => void;
  glowAmount: number;
  setGlowAmount: (v: number) => void;
  onExtractSubject: () => void;
  hasSubjectCutout: boolean;
}

const ControlGroup: React.FC<{ label: string, children: React.ReactNode }> = ({ label, children }) => (
  <div className="space-y-1">
    <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em]">{label}</label>
    {children}
  </div>
);

const NumberInput: React.FC<{ value: number | string, onChange: (v: any) => void, min?: number, max?: number, step?: number, suffix?: string }> = ({ value, onChange, min, max, step = 1, suffix = "" }) => (
  <div className="flex items-center gap-2">
    <input 
      type="range" min={min} max={max} step={step} value={parseFloat(value.toString())} 
      onChange={(e) => onChange(e.target.value)}
      className="flex-grow accent-accent bg-zinc-900 h-1 rounded-full appearance-none cursor-pointer" 
    />
    <div className="relative w-16">
      <input 
        type="number" min={min} max={max} step={step} value={parseFloat(value.toString())} 
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-black border border-white/10 text-[10px] text-white p-1 text-center font-bold focus:border-accent outline-none"
      />
      {suffix && <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[8px] text-zinc-600 pointer-events-none">{suffix}</span>}
    </div>
  </div>
);

const TypographyPanel: React.FC<TypographyPanelProps> = ({ 
  text, setText, fontFamily, setFontFamily, color, setColor, size, setSize, scaleX, setScaleX, scaleY, setScaleY,
  weight, setWeight, isStroke, setIsStroke, opacity, setOpacity,
  x, setX, y, setY, align, setAlign, behind, setBehind,
  letterSpacing, setLetterSpacing, lineHeight, setLineHeight, rotation, setRotation, glowAmount, setGlowAmount,
  onExtractSubject, hasSubjectCutout
}) => {
  const [fontSearch, setFontSearch] = useState('');

  const fonts = [
    'Bebas Neue', 'Montserrat', 'Space Grotesque', 'Playfair Display', 
    'Inter', 'Oswald', 'Poppins', 'Raleway', 'Lora', 'Syncopate', 'Outfit'
  ];

  const filteredFonts = useMemo(() => {
    return fonts.filter(f => f.toLowerCase().includes(fontSearch.toLowerCase()));
  }, [fontSearch, fonts]);

  const proColors = [
    { name: 'Pure', hex: '#FFFFFF' },
    { name: 'Neon', hex: '#C8FF00' },
    { name: 'Pink', hex: '#FF007F' },
    { name: 'Sunset', hex: '#FF4D00' },
    { name: 'Ice', hex: '#00F0FF' }
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      <div className="space-y-2">
        <h3 className="text-xl font-black uppercase italic text-accent">Editorial Lab</h3>
        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Typography Behind Object Engine.</p>
      </div>

      {/* DEPTH ENGINE */}
      <div className="p-4 bg-zinc-900 border border-white/5 space-y-4">
        <div className="space-y-1">
          <p className="text-[9px] font-black uppercase tracking-[0.4em] text-accent">U²-Net Depth Engine</p>
          <p className="text-[10px] text-zinc-500 leading-tight">Create professional depth by placing text behind your subject.</p>
        </div>
        
        {!hasSubjectCutout ? (
          <button
            onClick={onExtractSubject}
            className="group relative w-full py-4 bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-accent transition-all overflow-hidden"
          >
            <span className="relative z-10">Isolate Subject</span>
            <div className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
          </button>
        ) : (
          <div className="space-y-2">
            <button
              onClick={() => setBehind(!behind)}
              className={`w-full py-4 border text-[11px] font-black uppercase tracking-widest transition-all ${behind ? 'bg-accent text-black border-accent shadow-[0_0_15px_rgba(200,255,0,0.4)]' : 'border-white/10 text-zinc-500'}`}
            >
              {behind ? 'DEPTH: ACTIVE' : 'DEPTH: INACTIVE'}
            </button>
            <p className="text-[8px] text-center text-zinc-600 uppercase font-bold tracking-widest">Local Neural Model Running</p>
          </div>
        )}
      </div>

      {/* CONTENT & TYPEFACE */}
      <div className="space-y-4 pt-4 border-t border-white/5">
        <ControlGroup label="Headline Content">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. PERFORMANCE"
            className="w-full bg-[#111] border border-white/10 rounded-none p-4 focus:border-accent outline-none text-sm font-black uppercase tracking-widest"
          />
        </ControlGroup>

        <ControlGroup label="Typeface Selector">
          <input
            type="text"
            placeholder="Search fonts..."
            value={fontSearch}
            onChange={(e) => setFontSearch(e.target.value)}
            className="w-full bg-black border border-white/10 p-2 text-[10px] font-bold uppercase tracking-widest outline-none focus:border-accent mb-1"
          />
          <div className="grid grid-cols-2 gap-1 max-h-[140px] overflow-y-auto custom-scrollbar bg-black border border-white/10 p-1">
              {filteredFonts.map(f => (
                  <button
                      key={f}
                      onClick={() => setFontFamily(f)}
                      className={`py-2 px-3 text-[10px] font-bold uppercase tracking-widest text-left transition-all hover:bg-zinc-900 ${fontFamily === f ? 'bg-accent text-black' : 'text-zinc-500'}`}
                      style={{ fontFamily: f }}
                  >
                      {f}
                  </button>
              ))}
          </div>
        </ControlGroup>

        <ControlGroup label="Color & Palette">
            <div className="flex gap-2">
                {proColors.map(c => (
                <button
                    key={c.hex}
                    onClick={() => setColor(c.hex)}
                    className={`w-10 h-10 rounded-full border transition-all ${color === c.hex ? 'border-accent scale-110 shadow-[0_0_15px_rgba(200,255,0,0.5)]' : 'border-white/10'}`}
                    style={{ backgroundColor: c.hex }}
                />
                ))}
            </div>
        </ControlGroup>
      </div>

      {/* GEOMETRY & LAYOUT */}
      <div className="space-y-6 pt-6 border-t border-white/5 bg-zinc-950/50 p-4">
        <p className="text-[10px] font-black text-accent uppercase tracking-[0.4em] mb-4">Geometry & Layout</p>
        
        <ControlGroup label="Vertical Position (Y)">
          <NumberInput value={y} onChange={setY} min={0} max={100} step={0.1} suffix="%" />
        </ControlGroup>

        <ControlGroup label="Horizontal Position (X)">
          <NumberInput value={x} onChange={setX} min={0} max={100} step={0.1} suffix="%" />
        </ControlGroup>

        <ControlGroup label="Global Font Size">
          <NumberInput 
            value={parseFloat(size)} 
            onChange={(v) => setSize(`${v}vw`)} 
            min={1} max={100} step={0.5} suffix="vw" 
          />
        </ControlGroup>

        <div className="grid grid-cols-2 gap-4">
          <ControlGroup label="Scale X (Width)">
            <NumberInput value={scaleX} onChange={setScaleX} min={0.1} max={5} step={0.01} />
          </ControlGroup>
          <ControlGroup label="Scale Y (Height)">
            <NumberInput value={scaleY} onChange={setScaleY} min={0.1} max={5} step={0.01} />
          </ControlGroup>
        </div>

        <ControlGroup label="Rotation Angle">
          <NumberInput value={rotation} onChange={setRotation} min={-180} max={180} step={1} suffix="deg" />
        </ControlGroup>

        <div className="grid grid-cols-2 gap-4">
          <ControlGroup label="Letter Spacing">
            <NumberInput value={letterSpacing} onChange={setLetterSpacing} min={-0.5} max={1} step={0.01} />
          </ControlGroup>
          <ControlGroup label="Line Height">
            <NumberInput value={lineHeight} onChange={setLineHeight} min={0.5} max={3} step={0.1} />
          </ControlGroup>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <ControlGroup label="Opacity">
            <NumberInput value={opacity} onChange={setOpacity} min={0} max={1} step={0.01} />
          </ControlGroup>
          <ControlGroup label="Glow (Softness)">
            <NumberInput value={glowAmount} onChange={setGlowAmount} min={0} max={100} step={1} />
          </ControlGroup>
        </div>
      </div>
    </div>
  );
};

export default TypographyPanel;