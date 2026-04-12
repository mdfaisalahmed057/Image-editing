
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import { enhancePromptWithGroq } from '../services/geminiService';

interface ImaginePanelProps {
  onImagine: (prompt: string) => void;
  isLoading: boolean;
}

const ImaginePanel: React.FC<ImaginePanelProps> = ({ onImagine, isLoading }) => {
  const [prompt, setPrompt] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) return;
    setIsEnhancing(true);
    try {
      const enhanced = await enhancePromptWithGroq(prompt);
      setPrompt(enhanced);
    } catch (err: any) {
      alert("Enhancement failed: " + err.message);
    } finally {
      setIsEnhancing(false);
    }
  };

  const suggestions = [
    'Cyberpunk Racing Garage',
    'Minimalist Sport Car Interior',
    'Futuristic Stadium Night',
    'Abstract Speed Lines'
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-2">
        <h3 className="text-xl font-black uppercase italic text-accent">AI Image Generator</h3>
        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Create new photos using AI.</p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em]">AI Scene Prompt</label>
          <button 
            onClick={handleEnhancePrompt} 
            disabled={!prompt.trim() || isEnhancing || isLoading} 
            className="text-[9px] font-black text-accent uppercase flex items-center gap-1 hover:text-white transition-colors disabled:opacity-50"
          >
            {isEnhancing ? 'Enhancing...' : 'AI Enhance ✨'}
          </button>
        </div>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="What should I visualize?"
          className="w-full bg-[#111] border border-white/10 rounded-none p-4 h-32 focus:border-accent transition-all resize-none outline-none text-sm placeholder:text-zinc-700 font-medium"
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <p className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em]">Presets</p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map(s => (
            <button
              key={s}
              onClick={() => setPrompt(s)}
              className="text-[10px] font-bold py-1.5 px-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-500 rounded transition-colors border border-white/5"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => onImagine(prompt)}
        disabled={isLoading || !prompt.trim()}
        className="w-full py-4 bg-accent text-black font-black uppercase tracking-widest rounded transition-all hover:bg-white active:scale-[0.98] disabled:opacity-50"
      >
        Generate Asset
      </button>
    </div>
  );
};

export default ImaginePanel;
