
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';

interface StickerPanelProps {
  title: string;
  placeholder: string;
  isHotspotSet: boolean;
  onApply: (prompt: string) => void;
  isLoading: boolean;
}

const StickerPanel: React.FC<StickerPanelProps> = ({ title, placeholder, isHotspotSet, onApply, isLoading }) => {
  const [prompt, setPrompt] = useState('');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-2">
        <h3 className="text-xl font-bold text-white">{title}</h3>
        <p className="text-sm text-zinc-500">
          {!isHotspotSet 
            ? "1. Click a point on the image to set the target location." 
            : "2. Now describe what you want to change or add at that point."}
        </p>
      </div>

      <div className={`space-y-4 transition-opacity ${!isHotspotSet ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 h-24 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none outline-none"
          disabled={isLoading}
        />

        <button
          onClick={() => onApply(prompt)}
          disabled={isLoading || !prompt.trim()}
          className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          Apply Change
        </button>
      </div>
    </div>
  );
};

export default StickerPanel;
