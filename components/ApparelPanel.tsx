
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import { UploadIcon } from './icons';
import { enhancePromptWithGroq } from '../services/geminiService';

interface ApparelPanelProps {
  onApply: (garments: (File | string)[], categories: string[], prompt: string) => void;
  onRetouch: (prompt: string) => void;
  isHotspotSet: boolean;
  isLoading: boolean;
}

interface DefaultAsset {
  id: string;
  name: string;
  url: string;
}

type Category = 'Performance' | 'Lifestyle' | 'Headwear' | 'Accessories';
type LabMode = 'fitting' | 'retouch';

interface SelectedAsset {
  id: string;
  data: File | string;
  name: string;
}

const ApparelPanel: React.FC<ApparelPanelProps> = ({ onApply, onRetouch, isHotspotSet, isLoading }) => {
  const [labMode, setLabMode] = useState<LabMode>('fitting');
  const [activeCategory, setActiveCategory] = useState<Category>('Performance');
  const [selectedAssets, setSelectedAssets] = useState<Partial<Record<Category, SelectedAsset>>>({});
  const [prompt, setPrompt] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);

  const defaultAssets: Record<Category, DefaultAsset[]> = {
    'Performance': [
      { id: 'suit-1', name: 'Nomex Pro Suit', url: 'https://images.unsplash.com/photo-1582234033215-690227187c34?q=80&w=400&auto=format&fit=crop' },
      { id: 'suit-2', name: 'Carbon Stealth', url: 'https://images.unsplash.com/photo-1550147760-44c9f285473f?q=80&w=400&auto=format&fit=crop' },
      { id: 'gloves-1', name: 'Race Gloves', url: 'https://images.unsplash.com/photo-1516478177764-9fe5bd7e9717?q=80&w=400&auto=format&fit=crop' },
      { id: 'suit-3', name: 'Vintage Driver', url: 'https://images.unsplash.com/photo-1634641659972-e19036712395?q=80&w=400&auto=format&fit=crop' },
    ],
    'Lifestyle': [
      { id: 'jacket-1', name: 'Tech Windbreaker', url: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=400&auto=format&fit=crop' },
      { id: 'hoodie-1', name: 'Overcast Hoodie', url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=400&auto=format&fit=crop' },
      { id: 'jacket-2', name: 'Leather Biker', url: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?q=80&w=400&auto=format&fit=crop' },
      { id: 't-1', name: 'Graphic Tee', url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=400&auto=format&fit=crop' },
    ],
    'Headwear': [
      { id: 'helmet-1', name: 'Carbon Lid', url: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=400&auto=format&fit=crop' },
      { id: 'cap-1', name: 'Team Dad Hat', url: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=400&auto=format&fit=crop' },
      { id: 'helmet-2', name: 'Custom Painted', url: 'https://images.unsplash.com/photo-1610488219463-b8830113c242?q=80&w=400&auto=format&fit=crop' },
      { id: 'beanie-1', name: 'Fisherman Knit', url: 'https://images.unsplash.com/photo-1576871337622-98d48d3ca53e?q=80&w=400&auto=format&fit=crop' },
    ],
    'Accessories': [
      { id: 'watch-1', name: 'F1 Chronograph', url: 'https://images.unsplash.com/photo-1547996160-81dfa63595dd?q=80&w=400&auto=format&fit=crop' },
      { id: 'glass-1', name: 'Aero Shades', url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=400&auto=format&fit=crop' },
      { id: 'watch-2', name: 'Luxury Sport', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=400&auto=format&fit=crop' },
      { id: 'glasses-2', name: 'Modern Spec', url: 'https://images.unsplash.com/photo-1511499767390-a73359580bc4?q=80&w=400&auto=format&fit=crop' },
    ]
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setSelectedAssets(prev => ({
        ...prev,
        [activeCategory]: { id: `upload-${Date.now()}`, data: f, name: `Custom Upload` }
      }));
    }
  };

  const handleAssetSelect = (asset: DefaultAsset) => {
    setSelectedAssets(prev => {
      const newSelection = { ...prev };
      if (newSelection[activeCategory]?.id === asset.id) {
        delete newSelection[activeCategory];
      } else {
        newSelection[activeCategory] = { id: asset.id, data: asset.url, name: asset.name };
      }
      return newSelection;
    });
  };

  const hasSelection = Object.keys(selectedAssets).length > 0;
  const currentSelection = selectedAssets[activeCategory];

  const handleGenerate = () => {
    if (labMode === 'fitting') {
      if (!hasSelection) return;
      const garments = (Object.values(selectedAssets).filter(Boolean) as SelectedAsset[]).map(a => a.data);
      const categories = Object.keys(selectedAssets);
      onApply(garments, categories, prompt);
    } else {
      if (!prompt.trim()) return;
      onRetouch(prompt);
    }
  };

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

  return (
    <div className="animate-fade-in flex flex-col gap-6">
      <div className="space-y-2 shrink-0">
        <h3 className="text-xl font-black uppercase italic text-accent">AI Laboratory</h3>
        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Synthetic Assets & Neural Fitting.</p>
      </div>

      <div className="flex gap-1 p-1 bg-black/50 border border-white/10 rounded-xl mb-4">
        <button onClick={() => setLabMode('fitting')} className={`flex-1 py-2 text-[9px] font-black uppercase tracking-widest transition-all rounded-lg ${labMode === 'fitting' ? 'bg-[#C8FF00] text-black shadow-[0_0_20px_rgba(200,255,0,0.3)]' : 'text-zinc-500 hover:text-white'}`}>Clothing Swap</button>
        <button onClick={() => setLabMode('retouch')} className={`flex-1 py-1 text-[9px] font-black uppercase tracking-widest transition-all rounded-lg ${labMode === 'retouch' ? 'bg-[#C8FF00] text-black shadow-[0_0_20px_rgba(200,255,0,0.3)]' : 'text-zinc-500 hover:text-white'}`}>Quick Edit</button>
      </div>

      <div className="flex flex-col gap-6">
        
        {labMode === 'fitting' ? (
          <>
            {hasSelection && (
              <div className="bg-[#111] p-3 border border-white/5 space-y-2">
                <p className="text-[8px] font-black uppercase tracking-widest text-zinc-600">Current Combo</p>
                <div className="flex flex-wrap gap-2">
                  {(Object.entries(selectedAssets) as [string, SelectedAsset | undefined][]).map(([cat, asset]) => asset && (
                    <div key={cat} className="flex items-center gap-2 bg-accent/10 border border-accent/20 px-2 py-1 rounded">
                      <span className="text-[7px] font-black text-accent uppercase">{cat}:</span>
                      <span className="text-[7px] font-bold text-white uppercase truncate max-w-[80px]">{asset.name}</span>
                      <button onClick={() => setSelectedAssets(prev => { const n = {...prev}; delete n[cat as Category]; return n; })} className="text-accent hover:text-white ml-1">×</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em]">Garment Group</label>
              <div className="flex bg-[#111] border border-white/10 p-1 overflow-x-auto no-scrollbar">
                {Object.keys(defaultAssets).map(c => (
                  <button
                    key={c}
                    onClick={() => setActiveCategory(c as Category)}
                    className={`flex-1 min-w-[80px] py-1.5 text-[8px] font-bold rounded transition-colors whitespace-nowrap ${activeCategory === c ? 'bg-zinc-800 text-white' : 'text-zinc-600 hover:text-white'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em]">Choose Asset</label>
              <div className="grid grid-cols-2 gap-2 max-h-[30vh] overflow-y-auto custom-scrollbar pr-1">
                <label className={`relative aspect-square bg-[#111] border cursor-pointer flex flex-col items-center justify-center overflow-hidden transition-all group ${currentSelection?.id?.startsWith('upload') ? 'border-accent shadow-[0_0_10px_rgba(200,255,0,0.2)]' : 'border-white/10 hover:border-white/30'}`}>
                  {currentSelection?.id?.startsWith('upload') ? (
                    <img src={currentSelection.data instanceof File ? URL.createObjectURL(currentSelection.data) : (currentSelection.data as string)} className="w-full h-full object-cover" alt="Upload" />
                  ) : (
                    <>
                      <UploadIcon className="w-5 h-5 text-zinc-700 group-hover:text-accent transition-colors" />
                      <span className="text-[8px] font-black text-zinc-700 mt-2 uppercase tracking-widest text-center px-1">Upload Own</span>
                    </>
                  )}
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>

                {(defaultAssets[activeCategory] || []).map(asset => (
                  <button
                    key={asset.id}
                    onClick={() => handleAssetSelect(asset)}
                    className={`relative aspect-square bg-[#111] border overflow-hidden transition-all group ${currentSelection?.id === asset.id ? 'border-accent shadow-[0_0_10px_rgba(200,255,0,0.2)]' : 'border-white/10 hover:border-white/30'}`}
                  >
                    <img src={asset.url} className={`w-full h-full object-cover transition-all duration-500 ${currentSelection?.id === asset.id ? 'grayscale-0' : 'grayscale group-hover:grayscale-0'}`} alt={asset.name} />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-[8px] font-black uppercase text-white tracking-widest">{asset.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em]">Retouch Command</label>
              <button 
                onClick={handleEnhancePrompt} 
                disabled={!prompt.trim() || isEnhancing} 
                className="text-[9px] font-black text-accent uppercase flex items-center gap-1 hover:text-white transition-colors disabled:opacity-50"
              >
                {isEnhancing ? 'Enhancing...' : 'AI Enhance ✨'}
              </button>
            </div>
            <textarea
               value={prompt}
               onChange={(e) => setPrompt(e.target.value)}
               placeholder="e.g. Add a neon visor, change eyes to blue, inject racing stripes..."
               className="w-full bg-[#111] border border-white/10 rounded-none p-4 h-32 focus:border-accent transition-all resize-none outline-none text-sm placeholder:text-zinc-700 font-medium"
            />
          </div>
        )}

        {labMode === 'fitting' && (
          <div className="space-y-4">
        <div className="flex justify-between items-center">
          <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.4em]">Describe changes</label>
          <button 
            onClick={handleEnhancePrompt} 
            disabled={!prompt.trim() || isEnhancing || isLoading} 
            className="text-[9px] font-black text-accent uppercase flex items-center gap-1 hover:text-white transition-colors disabled:opacity-50"
          >
            {isEnhancing ? 'Improving...' : 'AI Enhance ✨'}
          </button>
        </div>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={labMode === 'fitting' ? "e.g. 'Make the jacket look slightly more oversized and vintage'" : "e.g. 'Change the hair color to platinum blonde'"}
          className="w-full bg-black border border-white/10 text-[11px] font-black uppercase tracking-widest text-white p-4 h-24 resize-none focus:border-accent outline-none transition disabled:opacity-50"
          disabled={isLoading}
        />
      </div>
        )}

        <button 
        onClick={handleGenerate}
        disabled={isLoading || (labMode === 'fitting' && !hasSelection) || (labMode === 'retouch' && !prompt.trim())}
        className="w-full bg-[#C8FF00] text-black font-black py-4 uppercase tracking-[0.2em] text-[10px] hover:bg-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Creating...' : (labMode === 'fitting' ? 'Swap Clothing' : 'Apply Edit')}
      </button>
      </div>
    </div>
  );
};

export default ApparelPanel;
