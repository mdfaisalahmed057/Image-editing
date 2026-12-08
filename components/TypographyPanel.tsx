
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useMemo } from 'react';
import type { TextLayer } from '../types/index';

interface TypographyPanelProps {
  layers: TextLayer[];
  setLayers: (layers: TextLayer[] | ((prev: TextLayer[]) => TextLayer[])) => void;
  activeLayerId: string;
  setActiveLayerId: (id: string) => void;
  onExtractSubject: () => void;
  hasSubjectCutout: boolean;
}

const ControlGroup: React.FC<{ label: string, children: React.ReactNode }> = ({ label, children }) => (
  <div className="space-y-1">
    <label className="text-[clamp(8px,1vw,9px)] font-black text-zinc-600 uppercase tracking-[0.2em] md:tracking-[0.3em]">{label}</label>
    {children}
  </div>
);

const NumberInput: React.FC<{ value: number | string, onChange: (v: any) => void, min?: number, max?: number, step?: number, suffix?: string }> = ({ value, onChange, min, max, step = 1, suffix = "" }) => (
  <div className="flex items-center gap-2">
    <input
      type="range" min={min} max={max} step={step} value={parseFloat(value.toString())}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="flex-grow accent-accent bg-zinc-900 h-1 rounded-full appearance-none cursor-pointer"
    />
    <div className="relative w-14 md:w-16">
      <input
        type="number" min={min} max={max} step={step} value={parseFloat(value.toString())}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full bg-black border border-white/10 text-[9px] md:text-[10px] text-white p-1 text-center font-bold focus:border-accent outline-none"
      />
      {suffix && <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[7px] md:text-[8px] text-zinc-600 pointer-events-none">{suffix}</span>}
    </div>
  </div>
);

const ColorPicker: React.FC<{ label: string, color: string, onChange: (v: string) => void }> = ({ label, color, onChange }) => {
  const presets = [
    { name: 'Pure', hex: '#FFFFFF' },
    { name: 'Black', hex: '#000000' },
    { name: 'Neon', hex: '#C8FF00' },
    { name: 'Pink', hex: '#FF007F' },
    { name: 'Sunset', hex: '#FF4D00' },
    { name: 'Ice', hex: '#00F0FF' }
  ];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5 md:gap-2">
        {presets.map(c => (
          <button
            key={c.hex}
            onClick={() => onChange(c.hex)}
            className={`w-5 h-5 md:w-6 md:h-6 rounded-full border transition-all ${color.toLowerCase() === c.hex.toLowerCase() ? 'border-accent scale-110' : 'border-white/10'}`}
            style={{ backgroundColor: c.hex }}
          />
        ))}
      </div>
      <div className="flex items-center gap-2 md:gap-3">
        <div className="relative w-8 h-8 md:w-10 md:h-10 rounded border border-white/10 overflow-hidden flex-shrink-0">
          <input
            type="color"
            value={color.startsWith('#') ? color : '#FFFFFF'}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-[-5px] w-[200%] h-[200%] cursor-pointer bg-transparent border-none p-0"
          />
        </div>
        <div className="flex-grow">
          <div className="flex items-center bg-black border border-white/10 px-2 py-1 md:py-1.5 focus-within:border-accent transition-colors">
            <span className="text-accent font-black text-[9px] md:text-[10px] mr-1">#</span>
            <input
              type="text"
              maxLength={6}
              value={color.replace('#', '')}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9A-Fa-f]/g, '');
                onChange(`#${val.toUpperCase()}`);
              }}
              placeholder="FFFFFF"
              className="w-full bg-transparent text-[9px] md:text-[10px] font-black uppercase tracking-widest text-white outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const TypographyPanel: React.FC<TypographyPanelProps> = ({
  layers, setLayers, activeLayerId, setActiveLayerId,
  onExtractSubject, hasSubjectCutout
}) => {
  const [fontSearch, setFontSearch] = useState('');

  const fonts = [
    'Bebas Neue', 'Montserrat', 'Space Grotesque', 'Playfair Display',
    'Inter', 'Oswald', 'Poppins', 'Raleway', 'Lora', 'Syncopate', 'Outfit',
    'Abel', 'Anton', 'Arvo', 'Caveat', 'Cinzel', 'Comfortaa', 'Crimson Text',
    'Fira Sans', 'Inconsolata', 'Josefin Sans', 'Kanit', 'Lato', 'Lobster',
    'Merriweather', 'Notable', 'Nunito', 'Pacifico', 'Quicksand', 'Roboto',
    'Rubik', 'Spectral', 'Titillium Web', 'Ubuntu'
  ];

  const filteredFonts = useMemo(() => {
    return fonts.filter(f => f.toLowerCase().includes(fontSearch.toLowerCase()));
  }, [fontSearch, fonts]);

  const activeLayer = layers.find(l => l.id === activeLayerId) || layers[0];

  const updateActiveLayer = (updates: Partial<TextLayer>) => {
    setLayers(prev => prev.map(l => l.id === activeLayerId ? { ...l, ...updates } : l));
  };

  const handleAddLayer = () => {
    const newId = `layer-${Date.now()}`;
    setLayers(prev => [...prev, {
      id: newId, text: 'NEW TEXT', fontFamily: 'Bebas Neue', color: '#FFFFFF', size: '10vw',
      scaleX: 1, scaleY: 1, weight: '900', isStroke: false, opacity: 1, x: 50, y: 50,
      align: 'center', behind: false, letterSpacing: '0', lineHeight: '1', rotation: 0,
      shadowColor: '#000000', shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
      strokeColor: '#FFFFFF', strokeWidth: 0
    }]);
    setActiveLayerId(newId);
  };

  const handleDeleteLayer = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (layers.length <= 1) return;
    const newLayers = layers.filter(l => l.id !== id);
    setLayers(newLayers);
    if (activeLayerId === id) setActiveLayerId(newLayers[0].id);
  };

  const text = activeLayer.text;
  const setText = (v: string) => updateActiveLayer({ text: v });
  const fontFamily = activeLayer.fontFamily;
  const setFontFamily = (v: string) => updateActiveLayer({ fontFamily: v });
  const color = activeLayer.color;
  const setColor = (v: string) => updateActiveLayer({ color: v });
  const size = activeLayer.size;
  const setSize = (v: string) => updateActiveLayer({ size: v });
  const scaleX = activeLayer.scaleX;
  const setScaleX = (v: number) => updateActiveLayer({ scaleX: v });
  const scaleY = activeLayer.scaleY;
  const setScaleY = (v: number) => updateActiveLayer({ scaleY: v });
  const weight = activeLayer.weight;
  const setWeight = (v: string) => updateActiveLayer({ weight: v });
  const isStroke = activeLayer.isStroke;
  const setIsStroke = (v: boolean) => updateActiveLayer({ isStroke: v });
  const opacity = activeLayer.opacity;
  const setOpacity = (v: number) => updateActiveLayer({ opacity: v });
  const x = activeLayer.x;
  const setX = (v: number) => updateActiveLayer({ x: v });
  const y = activeLayer.y;
  const setY = (v: number) => updateActiveLayer({ y: v });
  const align = activeLayer.align;
  const setAlign = (v: 'left' | 'center' | 'right') => updateActiveLayer({ align: v });
  const behind = activeLayer.behind;
  const setBehind = (v: boolean) => updateActiveLayer({ behind: v });
  const letterSpacing = activeLayer.letterSpacing;
  const setLetterSpacing = (v: string | number) => updateActiveLayer({ letterSpacing: String(v) });
  const lineHeight = activeLayer.lineHeight;
  const setLineHeight = (v: string | number) => updateActiveLayer({ lineHeight: String(v) });
  const rotation = activeLayer.rotation;
  const setRotation = (v: number) => updateActiveLayer({ rotation: v });
  const shadowColor = activeLayer.shadowColor;
  const setShadowColor = (v: string) => updateActiveLayer({ shadowColor: v });
  const shadowBlur = activeLayer.shadowBlur;
  const setShadowBlur = (v: number) => updateActiveLayer({ shadowBlur: v });
  const shadowOffsetX = activeLayer.shadowOffsetX;
  const setShadowOffsetX = (v: number) => updateActiveLayer({ shadowOffsetX: v });
  const shadowOffsetY = activeLayer.shadowOffsetY;
  const setShadowOffsetY = (v: number) => updateActiveLayer({ shadowOffsetY: v });
  const strokeColor = activeLayer.strokeColor;
  const setStrokeColor = (v: string) => updateActiveLayer({ strokeColor: v });
  const strokeWidth = activeLayer.strokeWidth;
  const setStrokeWidth = (v: number) => updateActiveLayer({ strokeWidth: v });

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in pb-16 md:pb-20">
      <div className="space-y-1 md:space-y-2">
        <h3 className="text-lg md:text-xl font-black uppercase italic text-accent">Editorial Lab</h3>
        <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-zinc-500">Typography Behind Object Engine.</p>
      </div>

      {/* LAYER MANAGER */}
      <div className="p-3 bg-zinc-900 border border-white/5 space-y-3">
        <div className="flex justify-between items-center">
          <p className="text-[9px] font-black text-accent uppercase tracking-widest">Text Layers</p>
          <button onClick={handleAddLayer} className="text-[9px] font-black uppercase text-black bg-accent px-2 py-1 rounded">+ Add Layer</button>
        </div>
        <div className="flex flex-col gap-1">
          {layers.map((layer, index) => (
            <div
              key={layer.id}
              onClick={() => setActiveLayerId(layer.id)}
              className={`flex items-center justify-between p-2 cursor-pointer border ${activeLayerId === layer.id ? 'border-accent bg-accent/10' : 'border-white/10 hover:border-white/30'}`}
            >
              <div className="flex-1 min-w-0 mr-2">
                <p className={`text-[10px] font-black uppercase truncate ${activeLayerId === layer.id ? 'text-accent' : 'text-zinc-400'}`}>
                  {layer.text || `Layer ${index + 1}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[8px] text-zinc-500 uppercase">{layer.behind ? 'Behind' : 'Front'}</span>
                {layers.length > 1 && (
                  <button onClick={(e) => handleDeleteLayer(layer.id, e)} className="text-red-500 hover:text-red-400 p-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DEPTH ENGINE */}
      <div className="p-3 md:p-4 bg-zinc-900 border border-white/5 space-y-3 md:space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <p className="text-[8px] md:text-[9px] font-black uppercase tracking-[0.3em] md:tracking-[0.4em] text-accent">Text Behind Image</p>
            <span className="bg-accent text-black text-[7px] px-1.5 py-0.5 rounded-sm font-black animate-pulse shadow-[0_0_8px_rgba(124,255,78,0.5)]">FREE</span>
          </div>
          <p className="text-[9px] md:text-[10px] text-zinc-500 leading-tight">Create professional depth by placing text behind your subject.</p>
        </div>

        {!hasSubjectCutout ? (
          <button
            onClick={onExtractSubject}
            className="group relative w-full py-3 md:py-4 bg-white text-black text-[10px] md:text-xs font-black uppercase tracking-widest hover:bg-accent transition-all overflow-hidden"
          >
            <span className="relative z-10">Isolate Subject</span>
            <div className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
          </button>
        ) : (
          <div className="space-y-2">
            <button
              onClick={() => setBehind(!behind)}
              className={`w-full py-3 md:py-4 border text-[10px] md:text-[11px] font-black uppercase tracking-widest transition-all ${behind ? 'bg-accent text-black border-accent shadow-[0_0_15px_rgba(200,255,0,0.4)]' : 'border-white/10 text-zinc-500'}`}
            >
              {behind ? 'DEPTH: ACTIVE' : 'DEPTH: INACTIVE'}
            </button>
            <p className="text-[7px] md:text-[8px] text-center text-zinc-600 uppercase font-bold tracking-widest">Local Neural Model Running</p>
          </div>
        )}
      </div>

      {/* CONTENT & TYPEFACE */}
      <div className="space-y-3 md:space-y-4 pt-4 border-t border-white/5">
        <ControlGroup label="Headline Content">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. PERFORMANCE"
            className="w-full bg-[#111] border border-white/10 rounded-none p-3 md:p-4 focus:border-accent outline-none text-[12px] md:text-sm font-black uppercase tracking-widest"
          />
        </ControlGroup>

        <ControlGroup label="Typeface Selector">
          <div className="relative mb-1">
            <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
              <svg className="h-2.5 w-2.5 md:h-3 md:w-3 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search library..."
              value={fontSearch}
              onChange={(e) => setFontSearch(e.target.value)}
              className="w-full bg-black border border-white/10 pl-7 pr-7 py-2 text-[9px] md:text-[10px] font-bold uppercase tracking-widest outline-none focus:border-accent"
            />
            {fontSearch && (
              <button
                onClick={() => setFontSearch('')}
                className="absolute inset-y-0 right-0 pr-2 flex items-center text-zinc-600 hover:text-white transition-colors"
              >
                <svg className="h-2.5 w-2.5 md:h-3 md:w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1 max-h-[120px] md:max-h-[140px] overflow-y-auto custom-scrollbar bg-black border border-white/10 p-1">
            {filteredFonts.map(f => (
              <button
                key={f}
                onClick={() => setFontFamily(f)}
                className={`py-1.5 md:py-2 px-2 md:px-3 text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-left transition-all hover:bg-zinc-900 ${fontFamily === f ? 'bg-accent text-black' : 'text-zinc-500'}`}
                style={{ fontFamily: f }}
              >
                {f}
              </button>
            ))}
          </div>
        </ControlGroup>

        <ControlGroup label="Text Color">
          <ColorPicker label="Fill" color={color} onChange={setColor} />
        </ControlGroup>
      </div>

      {/* ADVANCED EFFECTS */}
      <div className="space-y-4 md:space-y-6 pt-4 md:pt-6 border-t border-white/5 bg-zinc-950/50 p-3 md:p-4">
        <p className="text-[9px] md:text-[10px] font-black text-accent uppercase tracking-[0.3em] md:tracking-[0.4em] mb-2 md:mb-4">Stylization Engine</p>

        <div className="space-y-4 md:space-y-6">
          <div className="space-y-3 md:space-y-4">
            <ControlGroup label="Shadow Color">
              <ColorPicker label="Shadow" color={shadowColor} onChange={setShadowColor} />
            </ControlGroup>
            <ControlGroup label="Shadow Blur">
              <NumberInput value={shadowBlur} onChange={setShadowBlur} min={0} max={100} step={1} />
            </ControlGroup>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              <ControlGroup label="Offset X">
                <NumberInput value={shadowOffsetX} onChange={setShadowOffsetX} min={-50} max={50} step={1} />
              </ControlGroup>
              <ControlGroup label="Offset Y">
                <NumberInput value={shadowOffsetY} onChange={setShadowOffsetY} min={-50} max={50} step={1} />
              </ControlGroup>
            </div>
          </div>

          <div className="space-y-3 md:space-y-4 pt-4 border-t border-white/5">
            <ControlGroup label="Outline Color">
              <ColorPicker label="Outline" color={strokeColor} onChange={setStrokeColor} />
            </ControlGroup>
            <ControlGroup label="Outline Width">
              <NumberInput value={strokeWidth} onChange={setStrokeWidth} min={0} max={20} step={0.5} />
            </ControlGroup>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="strokeOnly"
                checked={isStroke}
                onChange={(e) => setIsStroke(e.target.checked)}
                className="accent-accent"
              />
              <label htmlFor="strokeOnly" className="text-[8px] md:text-[9px] font-black text-zinc-600 uppercase tracking-[0.2em] cursor-pointer">Stroke Only Mode</label>
            </div>
          </div>
        </div>
      </div>

      {/* GEOMETRY & LAYOUT */}
      <div className="space-y-4 md:space-y-6 pt-4 md:pt-6 border-t border-white/5 bg-zinc-950/50 p-3 md:p-4">
        <p className="text-[9px] md:text-[10px] font-black text-accent uppercase tracking-[0.3em] md:tracking-[0.4em] mb-2 md:mb-4">Geometry & Layout</p>

        <ControlGroup label="Vertical Position (Y)">
          <NumberInput value={y} onChange={setY} min={0} max={100} step={0.1} suffix="%" />
        </ControlGroup>

        <ControlGroup label="Horizontal Position (X)">
          <NumberInput value={x} onChange={setX} min={0} max={100} step={0.1} suffix="%" />
        </ControlGroup>

        <ControlGroup label="Global Font Size">
          <NumberInput
            value={parseFloat(size.replace(/[^0-9.]/g, ''))}
            onChange={(v) => setSize(`${v}vw`)}
            min={1} max={100} step={0.5} suffix="vw"
          />
        </ControlGroup>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
          <ControlGroup label="Scale X">
            <NumberInput value={scaleX} onChange={setScaleX} min={0.1} max={5} step={0.01} />
          </ControlGroup>
          <ControlGroup label="Scale Y">
            <NumberInput value={scaleY} onChange={setScaleY} min={0.1} max={5} step={0.01} />
          </ControlGroup>
        </div>

        <ControlGroup label="Rotation Angle">
          <NumberInput value={rotation} onChange={setRotation} min={-180} max={180} step={1} suffix="deg" />
        </ControlGroup>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
          <ControlGroup label="Letter Spacing">
            <NumberInput value={letterSpacing} onChange={setLetterSpacing} min={-0.5} max={1} step={0.01} />
          </ControlGroup>
          <ControlGroup label="Line Height">
            <NumberInput value={lineHeight} onChange={setLineHeight} min={0.5} max={3} step={0.1} />
          </ControlGroup>
        </div>

        <ControlGroup label="Opacity">
          <NumberInput value={opacity} onChange={setOpacity} min={0} max={1} step={0.01} />
        </ControlGroup>
      </div>
    </div>
  );
};

export default TypographyPanel;
