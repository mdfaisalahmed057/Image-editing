
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { enhancePromptWithGroq } from '../services/geminiService';

interface NativeFilters {
  brightness: number;
  contrast: number;
  saturate: number;
  exposure: number;
}

interface AdjustmentPanelProps {
  onApplyAdjustment: (prompt: string) => void;
  isLoading: boolean;
  nativeFilters: NativeFilters;
  setNativeFilters: (filters: NativeFilters) => void;
  onCommitNativeFilters: () => void;
}

const Slider: React.FC<{ label: string, value: number, min: number, max: number, onChange: (v: number) => void }> = ({ label, value, min, max, onChange }) => (
  <div className="space-y-1">
    <div className="flex justify-between items-center">
      <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em]">{label}</label>
      <span className="text-[10px] font-bold text-accent">{value}%</span>
    </div>
    <input 
      type="range" min={min} max={max} value={value} 
      onChange={(e) => onChange(parseInt(e.target.value))}
      className="w-full h-1 bg-zinc-800 rounded-full appearance-none accent-accent cursor-pointer"
    />
  </div>
);

const AdjustmentPanel: React.FC<AdjustmentPanelProps> = ({ 
  onApplyAdjustment, 
  isLoading, 
  nativeFilters, 
  setNativeFilters, 
  onCommitNativeFilters 
}) => {
  const [selectedPresetPrompt, setSelectedPresetPrompt] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);

  const handleEnhancePrompt = async () => {
    if (!customPrompt.trim()) return;
    setIsEnhancing(true);
    try {
      const enhanced = await enhancePromptWithGroq(customPrompt);
      setCustomPrompt(enhanced);
      setSelectedPresetPrompt(null);
    } catch (err: any) {
      alert("Enhancement failed: " + err.message);
    } finally {
      setIsEnhancing(false);
    }
  };

  const presets = [
    { name: 'Blur BG', prompt: 'Apply a realistic depth-of-field effect, making the background blurry while keeping the main subject in sharp focus.' },
    { name: 'Studio', prompt: 'Add dramatic, professional studio lighting to the main subject.' },
    { name: 'HDR', prompt: 'Apply a high dynamic range effect, pulling detail from shadows and highlights.' },
    { name: 'Film Grain', prompt: 'Add a professional 35mm film grain and subtle texture.' },
  ];

  const activePrompt = selectedPresetPrompt || customPrompt;

  const isNativeModified = nativeFilters.brightness !== 100 || 
                           nativeFilters.contrast !== 100 || 
                           nativeFilters.saturate !== 100 || 
                           nativeFilters.exposure !== 100;

  const handlePresetClick = (prompt: string) => {
    setSelectedPresetPrompt(prompt);
    setCustomPrompt('');
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomPrompt(e.target.value);
    setSelectedPresetPrompt(null);
  };

  const handleApply = () => {
    if (activePrompt) {
      onApplyAdjustment(activePrompt);
    }
  };

  const updateNative = (key: keyof NativeFilters, val: number) => {
    setNativeFilters({ ...nativeFilters, [key]: val });
  };

  return (
    <div className="w-full flex flex-col gap-8 animate-fade-in pb-12">
      <div className="space-y-2">
        <h3 className="text-xl font-black uppercase italic text-accent">Adjustments</h3>
        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Manual controls and AI effects.</p>
      </div>

      {/* NATIVE REAL-TIME CONTROLS */}
      <div className="space-y-6 p-4 bg-zinc-950/50 border border-white/5">
        <p className="text-[9px] font-black text-accent uppercase tracking-[0.4em]">Manual Controls</p>
        
        <Slider label="Exposure" value={nativeFilters.exposure} min={0} max={200} onChange={(v) => updateNative('exposure', v)} />
        <Slider label="Contrast" value={nativeFilters.contrast} min={0} max={200} onChange={(v) => updateNative('contrast', v)} />
        <Slider label="Saturation" value={nativeFilters.saturate} min={0} max={200} onChange={(v) => updateNative('saturate', v)} />
        <Slider label="Brightness" value={nativeFilters.brightness} min={0} max={200} onChange={(v) => updateNative('brightness', v)} />

        {isNativeModified && (
          <button
            onClick={onCommitNativeFilters}
            className="w-full py-3 bg-white text-black font-black uppercase tracking-widest text-[10px] hover:bg-accent transition-all mt-4"
          >
            Commit Adjustments
          </button>
        )}
      </div>
      
      {/* NEURAL PRESETS */}
      <div className="space-y-4">
        <p className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.4em]">AI Presets</p>
        <div className="grid grid-cols-2 gap-2">
          {presets.map(preset => (
            <button
              key={preset.name}
              onClick={() => handlePresetClick(preset.prompt)}
              disabled={isLoading}
              className={`
                w-full text-center bg-[#111] border border-white/10 text-zinc-500 font-black py-4 px-2 transition-all uppercase tracking-widest
                hover:bg-zinc-800 hover:text-white active:scale-95 text-[9px]
                ${selectedPresetPrompt === preset.prompt ? 'border-accent bg-accent/5 text-accent' : ''}
              `}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* CUSTOM NEURAL COMMAND */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.4em]">Custom Edit</label>
          <button 
            onClick={handleEnhancePrompt} 
            disabled={!customPrompt.trim() || isEnhancing || isLoading} 
            className="text-[9px] font-black text-accent uppercase flex items-center gap-1 hover:text-white transition-colors disabled:opacity-50"
          >
            {isEnhancing ? 'Improving...' : 'AI Enhance ✨'}
          </button>
        </div>
        <textarea
          value={customPrompt}
          onChange={handleCustomChange}
          placeholder="e.g. 'ADD VOLUMETRIC FOG'"
          className="w-full bg-black border border-white/10 text-[11px] font-black uppercase tracking-widest text-white p-4 h-24 resize-none focus:border-accent outline-none transition disabled:opacity-50"
          disabled={isLoading}
        />
      </div>

      {activePrompt && (
        <button
          onClick={handleApply}
          className="w-full bg-accent text-black font-black py-4 px-6 transition-all hover:bg-white active:scale-95 text-xs uppercase tracking-[0.3em] shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
          disabled={isLoading || !activePrompt.trim()}
        >
          {isLoading ? 'Processing...' : 'Apply AI Edit'}
        </button>
      )}
    </div>
  );
};

export default AdjustmentPanel;
