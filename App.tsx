
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactCrop, { type Crop, type PixelCrop } from 'react-image-crop';
import { removeBackground } from '@imgly/background-removal';
import { 
  generateEditedImage, 
  generateFilteredImage, 
  generateAdjustedImage, 
  generateNewImage,
  generateApparelEdit
} from './services/geminiService';
import Header from './components/Header';
import MagicLoader from './components/MagicLoader';
import FilterPanel from './components/FilterPanel';
import AdjustmentPanel from './components/AdjustmentPanel';
import CropPanel from './components/CropPanel';
import ImaginePanel from './components/ImaginePanel';
import TypographyPanel from './components/TypographyPanel';
import ApparelPanel from './components/ApparelPanel';
import { 
  UndoIcon, RedoIcon, EyeIcon, PaletteIcon, 
  SunIcon, CropIcon, ImageIcon, ChevronUpIcon, 
  TypeIcon, ShirtIcon 
} from './components/icons';
import StartScreen from './components/StartScreen';

const dataURLtoFile = (dataurl: string, filename: string): File => {
    const arr = dataurl.split(',');
    if (arr.length < 2) throw new Error("Invalid data URL");
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch || !mimeMatch[1]) throw new Error("Could not parse MIME type from data URL");
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
}

type Tab = 'imagine' | 'laboratory' | 'adjust' | 'filters' | 'crop' | 'text';

interface NativeFilters {
  brightness: number;
  contrast: number;
  saturate: number;
  exposure: number;
}

const App: React.FC = () => {
  const [history, setHistory] = useState<File[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('AI is working its magic...');
  const [error, setError] = useState<string | null>(null);
  const [editHotspot, setEditHotspot] = useState<{ x: number, y: number } | null>(null);
  const [displayHotspot, setDisplayHotspot] = useState<{ x: number, y: number } | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('laboratory');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isComparing, setIsComparing] = useState<boolean>(false);
  
  // Native Filter State (Client-side)
  const [nativeFilters, setNativeFilters] = useState<NativeFilters>({
    brightness: 100,
    contrast: 100,
    saturate: 100,
    exposure: 100
  });

  // Layout & Dragging State
  const [sidebarWidth, setSidebarWidth] = useState(400);
  const [isResizing, setIsResizing] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [isDraggingText, setIsDraggingText] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const textDragOffset = useRef({ x: 0, y: 0 });

  // Advanced Typography State
  const [posterText, setPosterText] = useState('');
  const [fontFamily, setFontFamily] = useState('Bebas Neue');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [textSize, setTextSize] = useState('15vw');
  const [textScaleX, setTextScaleX] = useState(1);
  const [textScaleY, setTextScaleY] = useState(1);
  const [textWeight, setTextWeight] = useState('900');
  const [textIsStroke, setTextIsStroke] = useState(false);
  const [textOpacity, setTextOpacity] = useState(1);
  const [textX, setTextX] = useState(50); 
  const [textY, setTextY] = useState(50);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center');
  const [textBehind, setTextBehind] = useState(false);
  const [subjectCutoutUrl, setSubjectCutoutUrl] = useState<string | null>(null);
  const [letterSpacing, setLetterSpacing] = useState('0');
  const [lineHeight, setLineHeight] = useState('1');
  const [rotation, setRotation] = useState(0);
  const [glowAmount, setGlowAmount] = useState(0);

  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [aspect, setAspect] = useState<number | undefined>();
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const currentImage = history[historyIndex] ?? null;
  const originalImage = history[0] ?? null;

  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (currentImage) {
      const url = URL.createObjectURL(currentImage);
      setCurrentImageUrl(url);
      setSubjectCutoutUrl(null); 
      setNativeFilters({ brightness: 100, contrast: 100, saturate: 100, exposure: 100 });
      return () => URL.revokeObjectURL(url);
    } else {
      setCurrentImageUrl(null);
    }
  }, [currentImage]);
  
  useEffect(() => {
    if (originalImage) {
      const url = URL.createObjectURL(originalImage);
      setOriginalImageUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setOriginalImageUrl(null);
    }
  }, [originalImage]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isResizing) {
      const newWidth = Math.max(320, Math.min(e.clientX, window.innerWidth * 0.6));
      setSidebarWidth(newWidth);
    }
    if (isDraggingCanvas) {
      setPanOffset({
        x: e.clientX - dragStartPos.current.x,
        y: e.clientY - dragStartPos.current.y
      });
    }
    if (isDraggingText && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const nx = ((e.clientX - rect.left - textDragOffset.current.x) / rect.width) * 100;
        const ny = ((e.clientY - rect.top - textDragOffset.current.y) / rect.height) * 100;
        setTextX(parseFloat(nx.toFixed(2)));
        setTextY(parseFloat(ny.toFixed(2)));
    }
  }, [isResizing, isDraggingCanvas, isDraggingText, textX, textY]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
    setIsDraggingCanvas(false);
    setIsDraggingText(false);
  }, []);

  useEffect(() => {
    if (isResizing || isDraggingCanvas || isDraggingText) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, isDraggingCanvas, isDraggingText, handleMouseMove, handleMouseUp]);

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (activeTab === 'crop') return;
    
    if (activeTab === 'text' && posterText && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const currentTextPosX = (textX / 100) * rect.width;
        const currentTextPosY = (textY / 100) * rect.height;
        const mouseRelX = e.clientX - rect.left;
        const mouseRelY = e.clientY - rect.top;
        
        textDragOffset.current = {
            x: mouseRelX - currentTextPosX,
            y: mouseRelY - currentTextPosY
        };
        
        setIsDraggingText(true);
        return;
    }

    setIsDraggingCanvas(true);
    dragStartPos.current = {
      x: e.clientX - panOffset.x,
      y: e.clientY - panOffset.y
    };
  };

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (activeTab === 'text') return;
    
    const dist = Math.sqrt(Math.pow(panOffset.x, 2) + Math.pow(panOffset.y, 2));
    if (isDraggingCanvas && dist > 5) return;
    
    if (activeTab !== 'laboratory') return;
    
    const img = e.currentTarget;
    const rect = img.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    
    setDisplayHotspot({ x: offsetX, y: offsetY });
    const { naturalWidth, naturalHeight, clientWidth, clientHeight } = img;
    const scaleX = naturalWidth / clientWidth;
    const scaleY = naturalHeight / clientHeight;
    setEditHotspot({ x: Math.round(offsetX * scaleX), y: Math.round(offsetY * scaleY) });
  };

  const addImageToHistory = useCallback((newImageFile: File) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newImageFile);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCrop(undefined);
    setCompletedCrop(undefined);
  }, [history, historyIndex]);

  const handleImageUpload = useCallback((files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      setError(null);
      setHistory([file]);
      setHistoryIndex(0);
      setEditHotspot(null);
      setDisplayHotspot(null);
      setPanOffset({ x: 0, y: 0 });
      setActiveTab('laboratory');
    }
  }, []);

  const handleImagine = useCallback(async (prompt: string) => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage('Reimagining Scene...');
    setError(null);
    try {
        const generatedImageUrl = await generateNewImage(prompt, currentImage);
        const newImageFile = dataURLtoFile(generatedImageUrl, `gen-${Date.now()}.png`);
        addImageToHistory(newImageFile);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to imagine.');
    } finally {
        setIsLoading(false);
    }
  }, [currentImage, addImageToHistory]);

  const handleRetouch = useCallback(async (prompt: string) => {
    if (!currentImage || !editHotspot) return;
    setIsLoading(true);
    setLoadingMessage('Neural Retouching...');
    setError(null);
    try {
        const editedImageUrl = await generateEditedImage(currentImage, prompt, editHotspot);
        const newImageFile = dataURLtoFile(editedImageUrl, `edited-${Date.now()}.png`);
        addImageToHistory(newImageFile);
        setEditHotspot(null);
        setDisplayHotspot(null);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to retouch.');
    } finally {
        setIsLoading(false);
    }
  }, [currentImage, editHotspot, addImageToHistory]);

  const handleApparelApply = useCallback(async (garments: (File | string)[], categories: string[], prompt: string) => {
    if (!currentImage || !editHotspot) return;
    setIsLoading(true);
    setLoadingMessage(`Composite Fitting...`);
    try {
        const resultUrl = await generateApparelEdit(currentImage, garments, categories, prompt, editHotspot);
        const newImageFile = dataURLtoFile(resultUrl, `apparel-${Date.now()}.png`);
        addImageToHistory(newImageFile);
        setEditHotspot(null);
        setDisplayHotspot(null);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed apparel fitting.');
    } finally {
        setIsLoading(false);
    }
  }, [currentImage, editHotspot, addImageToHistory]);

  const handleApplyFilter = useCallback(async (filterPrompt: string) => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage('Applying Pro Style...');
    setError(null);
    try {
        const filteredImageUrl = await generateFilteredImage(currentImage, filterPrompt);
        const newImageFile = dataURLtoFile(filteredImageUrl, `filtered-${Date.now()}.png`);
        addImageToHistory(newImageFile);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to apply filter.');
    } finally {
        setIsLoading(false);
    }
  }, [currentImage, addImageToHistory]);

  const handleApplyAdjustment = useCallback(async (adjustmentPrompt: string) => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage('Fine-Tuning Visuals...');
    setError(null);
    try {
        const adjustedImageUrl = await generateAdjustedImage(currentImage, adjustmentPrompt);
        const newImageFile = dataURLtoFile(adjustedImageUrl, `adjusted-${Date.now()}.png`);
        addImageToHistory(newImageFile);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to apply adjustment.');
    } finally {
        setIsLoading(false);
    }
  }, [currentImage, addImageToHistory]);

  const handleCommitNativeFilters = useCallback(() => {
    if (!imgRef.current) return;
    setIsLoading(true);
    setLoadingMessage('Baking adjustments...');

    const image = imgRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const f = `brightness(${nativeFilters.brightness}%) contrast(${nativeFilters.contrast}%) saturate(${nativeFilters.saturate}%) brightness(${nativeFilters.exposure}%)`;
    ctx.filter = f;
    ctx.drawImage(image, 0, 0);

    const dataUrl = canvas.toDataURL('image/png');
    const newImageFile = dataURLtoFile(dataUrl, `adj-${Date.now()}.png`);
    addImageToHistory(newImageFile);
    setIsLoading(false);
  }, [nativeFilters, addImageToHistory]);

  const handleApplyCrop = useCallback(() => {
    if (!completedCrop || !imgRef.current) return;
    const image = imgRef.current;
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = completedCrop.width * pixelRatio;
    canvas.height = completedCrop.height * pixelRatio;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0, 0, completedCrop.width, completedCrop.height,
    );
    const croppedImageUrl = canvas.toDataURL('image/png');
    const newImageFile = dataURLtoFile(croppedImageUrl, `cropped-${Date.now()}.png`);
    addImageToHistory(newImageFile);
  }, [completedCrop, addImageToHistory]);

  const handleExtractSubject = useCallback(async () => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage('U²-Net AI Isolation...');
    try {
      const blob = await removeBackground(currentImage);
      const cutout = URL.createObjectURL(blob);
      setSubjectCutoutUrl(cutout);
      setTextBehind(true);
    } catch (err) {
      console.error(err);
      setError('Background removal failed. Check console for details.');
    } finally {
      setIsLoading(false);
    }
  }, [currentImage]);

  const handleExport = useCallback(async () => {
    if (!imgRef.current) return;
    setIsLoading(true);
    setLoadingMessage('Baking Final Export...');

    const baseImg = imgRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = baseImg.naturalWidth;
    canvas.height = baseImg.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Draw Background (with filters)
    const filters = `brightness(${nativeFilters.brightness}%) contrast(${nativeFilters.contrast}%) saturate(${nativeFilters.saturate}%) brightness(${nativeFilters.exposure}%)`;
    ctx.filter = filters;
    ctx.drawImage(baseImg, 0, 0);
    ctx.filter = 'none';

    // 2. Draw Typography (Middle Layer)
    if (posterText) {
      ctx.save();
      const realX = (textX / 100) * canvas.width;
      const realY = (textY / 100) * canvas.height;
      
      // Calculate real font size from vw
      const realFontSize = (parseFloat(textSize) / 100) * window.innerWidth; 
      // Scale font size based on image resolution vs screen width
      const scaleFactor = canvas.width / (imgRef.current?.width || canvas.width);
      const finalFontSize = realFontSize * scaleFactor;

      ctx.translate(realX, realY);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(textScaleX, textScaleY);
      
      ctx.globalAlpha = textOpacity;
      ctx.font = `${textWeight} ${finalFontSize}px "${fontFamily}"`;
      ctx.textAlign = textAlign;
      ctx.textBaseline = 'middle';

      if (textIsStroke) {
        ctx.strokeStyle = textColor;
        ctx.lineWidth = 2 * scaleFactor;
        ctx.strokeText(posterText, 0, 0);
      } else {
        if (glowAmount > 0) {
          ctx.shadowBlur = glowAmount * scaleFactor;
          ctx.shadowColor = textColor;
        }
        ctx.fillStyle = textColor;
        ctx.fillText(posterText, 0, 0);
      }
      ctx.restore();
    }

    // 3. Draw Subject Cutout (Top Layer)
    if (textBehind && subjectCutoutUrl) {
      const cutoutImg = new Image();
      cutoutImg.src = subjectCutoutUrl;
      await new Promise((res) => { cutoutImg.onload = res; });
      ctx.filter = filters;
      ctx.drawImage(cutoutImg, 0, 0, canvas.width, canvas.height);
      ctx.filter = 'none';
    }

    // 4. Download
    const link = document.createElement('a');
    link.download = `pixshop-export-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();

    setIsLoading(false);
  }, [posterText, fontFamily, textColor, textSize, textScaleX, textScaleY, textWeight, textIsStroke, textOpacity, textX, textY, textAlign, textBehind, subjectCutoutUrl, nativeFilters, rotation, glowAmount]);

  const menuItems = [
    { id: 'imagine', label: 'Imagine', icon: ImageIcon },
    { id: 'laboratory', label: 'Laboratory', icon: ShirtIcon },
    { id: 'text', label: 'Typography', icon: TypeIcon },
    { id: 'adjust', label: 'Adjust', icon: SunIcon },
    { id: 'filters', label: 'Filters', icon: PaletteIcon },
    { id: 'crop', label: 'Crop', icon: CropIcon },
  ];

  const currentFiltersString = `brightness(${nativeFilters.brightness}%) contrast(${nativeFilters.contrast}%) saturate(${nativeFilters.saturate}%) brightness(${nativeFilters.exposure}%)`;

  if (historyIndex === -1) {
    return <StartScreen onFileSelect={handleImageUpload} />;
  }

  return (
    <div className={`fixed inset-0 flex flex-col bg-black text-gray-100 overflow-hidden animate-fade-in ${isResizing ? 'cursor-col-resize select-none' : ''}`}>
      <Header onExport={handleExport} />
      
      <div className="flex-grow flex flex-col md:flex-row overflow-hidden relative z-10 pt-20">
        <aside 
          style={{ width: window.innerWidth < 768 ? '100%' : `${sidebarWidth}px` }}
          className={`
            absolute md:relative inset-x-0 bottom-0 md:inset-auto 
            bg-[#080808] border-t md:border-t-0 md:border-r border-white/10
            flex flex-col z-40 transition-transform duration-300 ease-in-out
            ${isSidebarOpen ? 'translate-y-0 md:translate-y-0' : 'translate-y-[calc(100%-48px)] md:translate-y-0'}
            h-[85vh] md:h-full
          `}
        >
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="md:hidden w-full h-12 flex items-center justify-center border-b border-white/10 text-zinc-400"
          >
            <ChevronUpIcon className={`w-6 h-6 transition-transform ${isSidebarOpen ? 'rotate-180' : ''}`} />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] ml-2">{isSidebarOpen ? 'Hide Controls' : 'Show Controls'}</span>
          </button>

          <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/40 shrink-0">
            <div className="flex gap-2">
              <button onClick={() => setHistoryIndex(historyIndex - 1)} disabled={!canUndo} title="Undo" className="p-2 bg-zinc-800 hover:bg-accent hover:text-black disabled:opacity-30 rounded transition-all"><UndoIcon className="w-5 h-5" /></button>
              <button onClick={() => setHistoryIndex(historyIndex + 1)} disabled={!canRedo} title="Redo" className="p-2 bg-zinc-800 hover:bg-accent hover:text-black disabled:opacity-30 rounded transition-all"><RedoIcon className="w-5 h-5" /></button>
            </div>
            <button onMouseDown={() => setIsComparing(true)} onMouseUp={() => setIsComparing(false)} onMouseLeave={() => setIsComparing(false)} disabled={!canUndo} title="Compare to original" className="p-2 bg-zinc-800 hover:bg-white hover:text-black disabled:opacity-30 rounded transition-all"><EyeIcon className="w-5 h-5" /></button>
          </div>

          <div className="p-2 grid grid-cols-6 gap-1 shrink-0 overflow-x-auto no-scrollbar border-b border-white/5 bg-black/40">
            {menuItems.map(item => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id as Tab); if (window.innerWidth < 768) setIsSidebarOpen(true); }}
                className={`flex flex-col items-center justify-center gap-1 py-4 px-1 rounded transition-all min-w-[65px] ${activeTab === item.id ? 'bg-accent text-black font-black shadow-[0_0_15px_rgba(200,255,0,0.3)]' : 'text-zinc-500 hover:text-white'}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-[9px] font-black uppercase tracking-tighter">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex-grow p-4 overflow-y-auto custom-scrollbar">
            <div className="mb-6">
              {activeTab === 'imagine' && <ImaginePanel onImagine={handleImagine} isLoading={isLoading} />}
              {activeTab === 'laboratory' && (
                <ApparelPanel 
                  onApply={handleApparelApply} 
                  onRetouch={handleRetouch}
                  isHotspotSet={!!editHotspot} 
                  isLoading={isLoading} 
                />
              )}
              {activeTab === 'text' && (
                <TypographyPanel 
                  text={posterText} setText={setPosterText}
                  fontFamily={fontFamily} setFontFamily={setFontFamily}
                  color={textColor} setColor={setTextColor}
                  size={textSize} setSize={setTextSize}
                  scaleX={textScaleX} setScaleX={setTextScaleX}
                  scaleY={textScaleY} setScaleY={setTextScaleY}
                  weight={textWeight} setWeight={setTextWeight}
                  isStroke={textIsStroke} setIsStroke={setTextIsStroke}
                  opacity={textOpacity} setOpacity={setTextOpacity}
                  x={textX} setX={setTextX}
                  y={textY} setY={setTextY}
                  align={textAlign} setAlign={setTextAlign}
                  behind={textBehind} setBehind={setTextBehind}
                  letterSpacing={letterSpacing} setLetterSpacing={setLetterSpacing}
                  lineHeight={lineHeight} setLineHeight={setLineHeight}
                  rotation={rotation} setRotation={setRotation}
                  glowAmount={glowAmount} setGlowAmount={setGlowAmount}
                  onExtractSubject={handleExtractSubject}
                  hasSubjectCutout={!!subjectCutoutUrl}
                />
              )}
              {activeTab === 'adjust' && (
                <AdjustmentPanel 
                  onApplyAdjustment={handleApplyAdjustment} 
                  isLoading={isLoading} 
                  nativeFilters={nativeFilters} 
                  setNativeFilters={setNativeFilters} 
                  onCommitNativeFilters={handleCommitNativeFilters}
                />
              )}
              {activeTab === 'filters' && <FilterPanel onApplyFilter={handleApplyFilter} isLoading={isLoading} />}
              {activeTab === 'crop' && <CropPanel onApplyCrop={handleApplyCrop} onSetAspect={setAspect} isLoading={isLoading} isCropping={!!completedCrop} />}
            </div>
          </div>
        </aside>

        <main 
          onMouseDown={handleCanvasMouseDown}
          className={`flex-1 min-w-0 relative flex flex-col items-center justify-center overflow-hidden bg-black ${isDraggingCanvas ? 'cursor-grabbing' : activeTab === 'text' ? 'cursor-move' : activeTab === 'laboratory' ? 'cursor-crosshair' : 'cursor-grab'}`}
        >
          {error && (
            <div className="absolute top-24 left-1/2 -translate-x-1/2 z-[100] bg-red-500/20 border border-red-500 text-red-200 px-6 py-3 rounded-full backdrop-blur-xl text-xs font-bold uppercase tracking-widest">
              {error}
              <button onClick={() => setError(null)} className="ml-4 text-white hover:text-red-400">✕</button>
            </div>
          )}

          {isLoading && (
            <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-black/95 backdrop-blur-sm">
              <MagicLoader message={loadingMessage} />
            </div>
          )}
          
          <div 
            className="relative w-full h-full flex items-center justify-center transition-transform duration-75 ease-out p-8"
            style={{ transform: `translate(${panOffset.x}px, ${panOffset.y}px)` }}
          >
            {activeTab === 'crop' ? (
              <ReactCrop crop={crop} onChange={c => setCrop(c)} onComplete={c => setCompletedCrop(c)} aspect={aspect} className="shadow-2xl border border-white/10">
                  <img ref={imgRef} src={currentImageUrl!} alt="Editor" className="max-w-full max-h-[80vh] object-contain select-none" />
              </ReactCrop>
            ) : (
              <div 
                ref={canvasRef}
                className="relative shadow-[0_0_100px_rgba(0,0,0,1)] bg-black border border-white/5 overflow-hidden flex items-center justify-center w-auto h-auto"
                style={{ isolation: 'isolate' }}
              >
                <img
                  ref={imgRef}
                  src={currentImageUrl || ''}
                  alt="Base"
                  onClick={handleImageClick}
                  draggable={false}
                  style={{ filter: isComparing ? 'none' : currentFiltersString }}
                  className={`relative z-10 max-w-full max-h-[85vh] w-auto h-auto object-contain transition-all duration-300 select-none ${isComparing ? 'opacity-0' : 'opacity-100'}`}
                />

                {posterText && (
                  <div 
                    className={`absolute inset-0 p-4 flex overflow-hidden`}
                    style={{ 
                      justifyContent: textAlign === 'left' ? 'flex-start' : textAlign === 'right' ? 'flex-end' : 'center',
                      alignItems: 'center',
                      zIndex: 20,
                      pointerEvents: 'none'
                    }}
                  >
                     <span 
                      style={{ 
                        color: textIsStroke ? 'transparent' : textColor,
                        WebkitTextStroke: textIsStroke ? `2px ${textColor}` : 'none',
                        fontSize: textSize,
                        fontWeight: textWeight,
                        fontFamily: fontFamily,
                        letterSpacing: `${letterSpacing}em`,
                        lineHeight: lineHeight,
                        opacity: textOpacity,
                        position: 'absolute',
                        left: `${textX}%`,
                        top: `${textY}%`,
                        transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${textScaleX}, ${textScaleY})`,
                        textAlign: textAlign,
                        textShadow: glowAmount > 0 ? `0 0 ${glowAmount}px ${textColor}` : 'none',
                        pointerEvents: 'auto'
                      }} 
                      className={`uppercase italic leading-none whitespace-pre-wrap transition-all duration-300 select-none`}
                    >
                       {posterText}
                     </span>
                  </div>
                )}

                {textBehind && subjectCutoutUrl && !isComparing && (
                  <img
                    src={subjectCutoutUrl}
                    alt="Subject Overlay"
                    style={{ filter: currentFiltersString }}
                    className="absolute inset-0 z-30 max-w-full max-h-[85vh] w-auto h-auto object-contain mx-auto pointer-events-none select-none"
                  />
                )}
                
                {isComparing && originalImageUrl && (
                  <img src={originalImageUrl} alt="Original" className="absolute inset-0 z-50 max-w-full max-h-[85vh] w-auto h-auto object-contain mx-auto select-none" />
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
