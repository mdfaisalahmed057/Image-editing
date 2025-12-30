
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import { UploadIcon } from './icons';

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

type Category = 'Outfits' | 'Footwear' | 'Headwear';
type LabMode = 'fitting' | 'retouch';

// Define an interface for selected assets to ensure type safety and avoid 'unknown' errors
interface SelectedAsset {
  id: string;
  data: File | string;
  name: string;
}

const ApparelPanel: React.FC<ApparelPanelProps> = ({ onApply, onRetouch, isHotspotSet, isLoading }) => {
  const [labMode, setLabMode] = useState<LabMode>('fitting');
  const [activeCategory, setActiveCategory] = useState<Category>('Outfits');
  const [selectedAssets, setSelectedAssets] = useState<Partial<Record<Category, SelectedAsset>>>({});
  const [prompt, setPrompt] = useState('');

  const defaultAssets: Record<Category, DefaultAsset[]> = {
    'Outfits': [
      { id: 'suit-1', name: 'Racing Suit', url: 'https://images.unsplash.com/photo-1582234033215-690227187c34?q=80&w=400&auto=format&fit=crop' },
      { id: 'hoodie-1', name: 'Street Hoodie', url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=400&auto=format&fit=crop' },
      { id: 'jacket-1', name: 'Tech Jacket', url: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=400&auto=format&fit=crop' },
    ],
    'Footwear': [
      { id: 'shoe-1', name: 'High-tops', url: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?q=80&w=400&auto=format&fit=crop' },
      { id: 'boot-1', name: 'Heavy Boots', url: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?q=80&w=400&auto=format&fit=crop' },
      { id: 'sneaker-1', name: 'Designers', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=400&auto=format&fit=crop' },
    ],
    'Headwear': [
      { id: 'cap-1', name: 'Team Cap', url: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=400&auto=format&fit=crop' },
      { id: 'helmet-1', name: 'Pro Helmet', url: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=400&auto=format&fit=crop' },
      { id: 'beanie-1', name: 'Winter Beanie', url: 'https://images.unsplash.com/photo-1576871337622-98d48d3ca53e?q=80&w=400&auto=format&fit=crop' },
    ]
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setSelectedAssets(prev => ({
        ...prev,
        [activeCategory]: { id: `upload-${activeCategory}`, data: f, name: `Custom ${activeCategory}` }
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
      // Fixed: Cast Object.values to SelectedAsset[] to avoid 'unknown' type error
      const garments = (Object.values(selectedAssets).filter(Boolean) as SelectedAsset[]).map(a => a.data);
      const categories = Object.keys(selectedAssets);
      onApply(garments, categories, prompt);
    } else {
      if (!prompt.trim()) return;
      onRetouch(prompt);
    }
  };

  return (
    <div className="animate-fade-in flex flex-col gap-6">
      <div className="space-y-2 shrink-0">
        <h3 className="text-xl font-black uppercase italic text-accent">AI Laboratory</h3>
        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Synthetic Assets & Neural Fitting.</p>
      </div>

      {/* Mode Toggle */}
      <div className="flex bg-[#111] border border-white/10 p-1">
        <button
          onClick={() => setLabMode('fitting')}
          className={`flex-1 py-2 text-[9px] font-black uppercase tracking-widest transition-all ${labMode === 'fitting' ? 'bg-accent text-black' : 'text-zinc-500'}`}
        >
          Ensemble Fitting
        </button>
        <button
          onClick={() => setLabMode('retouch')}
          className={`flex-1 py-2 text-[9px] font-black uppercase tracking-widest transition-all ${labMode === 'retouch' ? 'bg-accent text-black' : 'text-zinc-500'}`}
        >
          Neural Retouch
        </button>
      </div>

      {/* Target Step */}
      <div className={`p-4 border rounded-none transition-all shrink-0 ${isHotspotSet ? 'border-accent bg-accent/5' : 'border-white/5 bg-zinc-950'}`}>
        <p className="text-[10px] font-black uppercase tracking-widest mb-1">Set Neural Anchor</p>
        <p className="text-xs text-zinc-400">{isHotspotSet ? "Location Locked." : "Click on the subject to set the AI focus point."}</p>
      </div>

      <div className={`flex flex-col gap-6 transition-opacity ${!isHotspotSet ? 'opacity-30 pointer-events-none' : ''}`}>
        
        {labMode === 'fitting' ? (
          <>
            {/* Selection Status */}
            {hasSelection && (
              <div className="bg-[#111] p-3 border border-white/5 space-y-2">
                <p className="text-[8px] font-black uppercase tracking-widest text-zinc-600">Current Combo</p>
                <div className="flex flex-wrap gap-2">
                  {/* Fixed: Cast Object.entries to provide explicit typing for the mapping function to avoid 'unknown' errors */}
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

            {/* Category Tabs */}
            <div className="space-y-1">
              <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em]">Garment Group</label>
              <div className="flex bg-[#111] border border-white/10 p-1">
                {Object.keys(defaultAssets).map(c => (
                  <button
                    key={c}
                    onClick={() => setActiveCategory(c as Category)}
                    className={`flex-1 py-1.5 text-[9px] font-bold rounded transition-colors ${activeCategory === c ? 'bg-zinc-800 text-white' : 'text-zinc-600 hover:text-white'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Library */}
            <div className="space-y-3">
              <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em]">Choose Asset</label>
              <div className="grid grid-cols-2 gap-2 max-h-[25vh] overflow-y-auto custom-scrollbar pr-1">
                <label className={`relative aspect-square bg-[#111] border cursor-pointer flex flex-col items-center justify-center overflow-hidden transition-all group ${currentSelection?.id?.startsWith('upload') ? 'border-accent shadow-[0_0_10px_rgba(200,255,0,0.2)]' : 'border-white/10 hover:border-white/30'}`}>
                  {currentSelection?.id?.startsWith('upload') ? (
                    <img src={currentSelection.data instanceof File ? URL.createObjectURL(currentSelection.data) : (currentSelection.data as string)} className="w-full h-full object-cover" alt="Upload" />
                  ) : (
                    <>
                      <UploadIcon className="w-5 h-5 text-zinc-700 group-hover:text-accent transition-colors" />
                      <span className="text-[8px] font-black text-zinc-700 mt-2 uppercase tracking-widest">Upload</span>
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
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em]">Retouch Command</label>
            <textarea
               value={prompt}
               onChange={(e) => setPrompt(e.target.value)}
               placeholder="e.g. Add a neon visor, change eyes to blue, inject racing stripes..."
               className="w-full bg-[#111] border border-white/10 rounded-none p-4 h-32 focus:border-accent transition-all resize-none outline-none text-sm placeholder:text-zinc-700 font-medium"
            />
          </div>
        )}

        {/* Global Prompt/Refinement */}
        {labMode === 'fitting' && (
          <div className="space-y-1">
            <label className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em]">Neural Refinement</label>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Fit naturally with shadows"
              className="w-full bg-[#111] border border-white/10 rounded-none p-3 focus:border-accent outline-none text-xs font-bold uppercase"
            />
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={isLoading || (labMode === 'fitting' ? !hasSelection : !prompt.trim())}
          className="w-full py-5 bg-accent text-black font-black uppercase tracking-widest rounded-none transition-all hover:bg-white active:scale-[0.98] disabled:opacity-30 mb-12 shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
        >
          {isLoading ? 'Neural Calibration...' : labMode === 'fitting' ? 'Initiate Ensemble' : 'Execute Injection'}
        </button>
      </div>
    </div>
  );
};

export default ApparelPanel;
