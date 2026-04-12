
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { enhancePromptWithGroq } from '../services/geminiService';

interface FilterPanelProps {
  onApplyFilter: (prompt: string) => void;
  isLoading: boolean;
}

const FilterPanel: React.FC<FilterPanelProps> = ({ onApplyFilter, isLoading }) => {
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
    { name: 'Synthwave', prompt: 'Apply a vibrant 80s synthwave aesthetic with neon magenta and cyan glows, and subtle scan lines.' },
    { name: 'Anime', prompt: 'Give the image a vibrant Japanese anime style, with bold outlines, cel-shading, and saturated colors.' },
    { name: 'Lomo', prompt: 'Apply a Lomography-style cross-processing film effect with high-contrast, oversaturated colors, and dark vignetting.' },
    { name: 'Hologram', prompt: 'Transform the image into a futuristic holographic projection with digital glitch effects and chromatic aberration.' },
  ];
  
  const activePrompt = selectedPresetPrompt || customPrompt;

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
      onApplyFilter(activePrompt);
    }
  };

  return (
    <div className="w-full flex flex-col gap-4 animate-fade-in">
      <div className="space-y-1">
        <h3 className="text-xl font-black uppercase italic text-accent">AI Styles</h3>
        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Apply unique styles to your photos.</p>
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        {presets.map(preset => (
          <button
            key={preset.name}
            onClick={() => handlePresetClick(preset.prompt)}
            disabled={isLoading}
            className={`
              w-full text-center bg-zinc-800/50 border border-zinc-700/50 text-zinc-200 font-medium py-3 px-2 rounded-xl transition-all
              hover:bg-zinc-700 hover:border-zinc-600 active:scale-95 text-xs
              ${selectedPresetPrompt === preset.prompt ? 'ring-2 ring-blue-500 bg-blue-500/10 border-blue-500/50 text-white' : ''}
            `}
          >
            {preset.name}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center px-1">
          <label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Describe a look</label>
          <button 
            onClick={handleEnhancePrompt} 
            disabled={!customPrompt.trim() || isEnhancing || isLoading} 
            className="text-[9px] font-black text-accent uppercase flex items-center gap-1 hover:text-white transition-colors disabled:opacity-50"
          >
            {isEnhancing ? 'Enhancing...' : 'AI Enhance ✨'}
          </button>
        </div>
        <textarea
          value={customPrompt}
          onChange={handleCustomChange}
          placeholder="e.g., '70s film style'"
          className="w-full bg-zinc-900 border border-zinc-800 text-sm text-gray-200 rounded-xl p-3 h-24 focus:ring-2 focus:ring-blue-500 focus:outline-none transition disabled:opacity-50 resize-none"
          disabled={isLoading}
        />
      </div>
      
      {activePrompt && (
        <button
          onClick={handleApply}
          className="w-full bg-white text-black font-bold py-3 px-6 rounded-xl transition-all shadow-lg hover:bg-zinc-200 active:scale-95 text-sm disabled:opacity-50"
          disabled={isLoading || !activePrompt.trim()}
        >
          Apply Filter
        </button>
      )}
    </div>
  );
};

export default FilterPanel;
