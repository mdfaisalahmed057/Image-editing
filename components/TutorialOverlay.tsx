import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

interface Step {
  targetId: string;
  title: string;
  content: string;
  position: 'right' | 'left' | 'top' | 'bottom' | 'center';
}

interface TutorialOverlayProps {
  onClose: () => void;
  isOpen: boolean;
}

const steps: Step[] = [
  {
    targetId: 'canvas-area',
    title: 'The Neural Canvas',
    content: 'This is your creative sandbox. Click anywhere on your subject to set a Neural Anchor Point for localized AI retouching.',
    position: 'center'
  },
  {
    targetId: 'imagine-tab',
    title: 'Imagine Engine',
    content: 'Generate high-fidelity assets or new environments from scratch using advanced generative prompts.',
    position: 'right'
  },
  {
    targetId: 'laboratory-tab',
    title: 'AI Research Lab',
    content: 'Our most powerful tool. Perform seamless apparel fitting or give complex neural retouching commands.',
    position: 'right'
  },
  {
    targetId: 'text-tab',
    title: 'Editorial Typography',
    content: 'Add professional headlines and use the U²-Net Depth Engine to automatically place text behind subjects.',
    position: 'right'
  },
  {
    targetId: 'history-controls',
    title: 'Chronos History',
    content: 'Every neural state is preserved. Use Undo and Redo to navigate through your creative timeline without fear.',
    position: 'bottom'
  },
  {
    targetId: 'export-button',
    title: 'Final Master Render',
    content: 'Ready for the world? Export your creation in ultra-high resolution with all adjustments baked in.',
    position: 'bottom'
  }
];

const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onClose, isOpen }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [coords, setCoords] = useState<{ top: number; left: number; width: number; height: number } | null>(null);

  const updateSpotlight = useCallback(() => {
    const step = steps[currentStep];
    const element = document.getElementById(step.targetId);
    if (element) {
      const rect = element.getBoundingClientRect();
      setCoords({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height
      });
      // Ensure the tab is active if it's a menu item
      if (step.targetId.includes('-tab')) {
        element.click();
      }
    } else {
      setCoords(null);
    }
  }, [currentStep]);

  useEffect(() => {
    if (isOpen) {
      updateSpotlight();
      window.addEventListener('resize', updateSpotlight);
      // Small delay to ensure tabs have transitioned before measuring
      const timer = setTimeout(updateSpotlight, 100);
      return () => {
        window.removeEventListener('resize', updateSpotlight);
        clearTimeout(timer);
      };
    }
  }, [isOpen, updateSpotlight]);

  if (!isOpen) return null;

  const step = steps[currentStep];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      localStorage.setItem('pf_tutorial_completed', 'true');
      onClose();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const tooltipStyles = (): React.CSSProperties => {
    if (!coords) return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    
    const offset = 24;
    switch (step.position) {
      case 'right':
        return { top: coords.top + coords.height / 2, left: coords.left + coords.width + offset, transform: 'translateY(-50%)' };
      case 'left':
        return { top: coords.top + coords.height / 2, left: coords.left - offset, transform: 'translate(-100%, -50%)' };
      case 'top':
        return { top: coords.top - offset, left: coords.left + coords.width / 2, transform: 'translate(-50%, -100%)' };
      case 'bottom':
        return { top: coords.top + coords.height + offset, left: coords.left + coords.width / 2, transform: 'translate(-50%, 0)' };
      default:
        return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[2000] overflow-hidden pointer-events-none font-sans">
      {/* Dimmed Backdrop with SVG Mask */}
      <div className="absolute inset-0 bg-black/85 backdrop-blur-[2px] pointer-events-auto">
        <svg className="w-full h-full">
          <defs>
            <mask id="spotlight-mask">
              <rect width="100%" height="100%" fill="white" />
              {coords && (
                <rect 
                  x={coords.left - 8} 
                  y={coords.top - 8} 
                  width={coords.width + 16} 
                  height={coords.height + 16} 
                  rx="16" 
                  fill="black" 
                  className="transition-all duration-500 ease-in-out"
                />
              )}
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="currentColor" mask="url(#spotlight-mask)" />
        </svg>
      </div>

      {/* Pulsing Spotlight Border */}
      {coords && (
        <div 
          className="absolute border-2 border-accent rounded-2xl pointer-events-none transition-all duration-500 ease-in-out animate-pulse"
          style={{
            top: coords.top - 8,
            left: coords.left - 8,
            width: coords.width + 16,
            height: coords.height + 16,
            boxShadow: '0 0 30px rgba(124, 255, 78, 0.4)'
          }}
        />
      )}

      {/* Tooltip Content */}
      <div 
        className="absolute w-80 bg-[#0A0A0A] border border-white/10 p-8 rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.9)] pointer-events-auto transition-all duration-500 ease-in-out"
        style={tooltipStyles()}
      >
        <div className="flex justify-between items-center mb-6">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`h-1 rounded-full transition-all duration-300 ${i === currentStep ? 'w-6 bg-accent' : 'w-2 bg-zinc-800'}`}
              />
            ))}
          </div>
          <button onClick={onClose} className="text-zinc-600 hover:text-white transition-colors p-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        
        <h4 className="text-2xl font-bebas italic text-white uppercase tracking-tight mb-4">{step.title}</h4>
        <p className="text-[12px] text-zinc-400 font-bold leading-relaxed uppercase tracking-widest mb-8">
          {step.content}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-white/5">
          <button 
            onClick={handleBack}
            disabled={currentStep === 0}
            className={`text-[10px] font-black uppercase tracking-widest transition-colors ${currentStep === 0 ? 'text-zinc-900 cursor-not-allowed' : 'text-zinc-500 hover:text-white'}`}
          >
            Back
          </button>
          
          <div className="flex items-center gap-4">
            {currentStep === 0 && (
              <button 
                onClick={onClose}
                className="text-[10px] font-black text-zinc-600 uppercase tracking-widest hover:text-zinc-400 transition-colors"
              >
                Skip
              </button>
            )}
            <button 
              onClick={handleNext}
              className="px-8 py-3 bg-accent text-black text-[10px] font-black uppercase tracking-widest rounded-full hover:bg-white hover:scale-105 active:scale-95 transition-all shadow-[0_10px_30px_rgba(124, 255, 78, 0.2)]"
            >
              {currentStep === steps.length - 1 ? 'Get Started' : 'Next Step'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default TutorialOverlay;