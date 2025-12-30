
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';

interface FilterPanelProps {
  onApplyFilter: (prompt: string) => void;
  isLoading: boolean;
}

const FilterPanel: React.FC<FilterPanelProps> = ({ onApplyFilter, isLoading }) => {
  const [selectedPresetPrompt, setSelectedPresetPrompt] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');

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
        <h3 className="text-lg font-bold text-white">Cinematic Filters</h3>
        <p className="text-xs text-zinc-500">Give your photo a completely new mood.</p>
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
        <label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest px-1">Describe a look</label>
        <input
          type="text"
          value={customPrompt}
          onChange={handleCustomChange}
          placeholder="e.g., '70s film style'"
          className="w-full bg-zinc-900 border border-zinc-800 text-sm text-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none transition disabled:opacity-50"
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
