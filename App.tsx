import React, { useState, useCallback, useRef, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate, useLocation, Link } from 'react-router-dom';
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
  TypeIcon, ShirtIcon, UploadIcon, CameraIcon
} from './components/icons';
import StartScreen from './components/StartScreen';
import AuthPage from './components/AuthPage';
import ProfilePage from './components/ProfilePage';
import { ToastProvider, useToast } from './components/Toast';
import { useAuth } from './hooks/useAuth';
import { logout } from './services/firebase/authService';
import { uploadImage } from './services/firebase/storageService';
import { saveImageMetadata, logInteraction, getUserImages } from './services/firebase/dbService';
import { STORAGE_PATHS } from './schema/appSchema';
import type { ImageMetadata, TextLayer } from './types/index';

// --- Context for Image State ---
interface ImageContextType {
  history: (File | string)[];
  historyIndex: number;
  setHistory: React.Dispatch<React.SetStateAction<(File | string)[]>>;
  setHistoryIndex: React.Dispatch<React.SetStateAction<number>>;
  resetEditor: () => void;
  isSyncing: boolean;
  setIsSyncing: React.Dispatch<React.SetStateAction<boolean>>;
}

const ImageContext = createContext<ImageContextType | undefined>(undefined);

export const useImageState = () => {
  const context = useContext(ImageContext);
  if (!context) throw new Error("useImageState must be used within an ImageProvider");
  return context;
};

const dataURLtoFile = (dataurl: string, filename: string): File => {
  const arr = dataurl.split(',');
  const mime = arr[0].match(/:(.*?);/)![1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return new File([u8arr], filename, { type: mime });
}

type Tab = 'imagine' | 'laboratory' | 'adjust' | 'filters' | 'crop' | 'text';

interface NativeFilters {
  brightness: number;
  contrast: number;
  saturate: number;
  exposure: number;
}

const EditorPage: React.FC = () => {
  const { history, historyIndex, setHistory, setHistoryIndex, resetEditor, isSyncing, setIsSyncing } = useImageState();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('Processing...');
  const [isolateProgress, setIsolateProgress] = useState<number>(0); // 0-100
  const [editHotspot, setEditHotspot] = useState<{ x: number, y: number } | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('laboratory');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isComparing, setIsComparing] = useState<boolean>(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [showApiError, setShowApiError] = useState(false);
  const [customApiKey, setCustomApiKey] = useState('');
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleSaveApiKey = () => {
    if (customApiKey.trim()) {
      localStorage.setItem('user_gemini_api_key', customApiKey.trim());
      setShowApiError(false);
      setCustomApiKey('');
      showToast('API Key connected to your session', 'success');
    }
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      setHistory([file]);
      setHistoryIndex(0);
      if (user) {
        try {
          const url = await uploadImage(file, STORAGE_PATHS.USER_UPLOADS(user.uid));
          await saveImageMetadata({ userId: user.uid, originalUrl: url, fileName: file.name, type: 'upload', timestamp: Date.now() });
        } catch (err) {
          console.error("Backup failed:", err);
        }
      }
    }
  };

  const handleUploadClick = () => fileInputRef.current?.click();
  const handleCameraClick = () => cameraInputRef.current?.click();

  const [nativeFilters, setNativeFilters] = useState<NativeFilters>({
    brightness: 100, contrast: 100, saturate: 100, exposure: 100
  });

  const [sidebarWidth, setSidebarWidth] = useState(400);
  const [isResizing, setIsResizing] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [isDraggingText, setIsDraggingText] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const textDragOffset = useRef({ x: 0, y: 0 });

  // --- Typography State ---
  const [textLayers, setTextLayers] = useState<TextLayer[]>([{
    id: 'layer-1', text: '', fontFamily: 'Bebas Neue', color: '#FFFFFF', size: 'clamp(1.5rem, 10vw, 15vw)',
    scaleX: 1, scaleY: 1, weight: '900', isStroke: false, opacity: 1, x: 50, y: 50,
    align: 'center', behind: false, letterSpacing: '0', lineHeight: '1', rotation: 0,
    shadowColor: '#000000', shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    strokeColor: '#FFFFFF', strokeWidth: 0
  }]);
  const [activeLayerId, setActiveLayerId] = useState<string>('layer-1');
  const [subjectCutoutUrl, setSubjectCutoutUrl] = useState<string | null>(null);
  
  // --- Mobile Drawer State ---
  const [sidebarHeightMobile, setSidebarHeightMobile] = useState<number>(75); // vh
  const [isDraggingHeight, setIsDraggingHeight] = useState(false);

  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [aspect, setAspect] = useState<number | undefined>();
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;
  const currentImage = history[historyIndex] ?? null;

  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);

  const resetDraftStates = useCallback(() => {
    setNativeFilters({ brightness: 100, contrast: 100, saturate: 100, exposure: 100 });
    setCrop(undefined);
    setCompletedCrop(undefined);
    setTextLayers([]);
  }, []);

  const handleUndo = useCallback(() => {
    setHistoryIndex(prev => {
      if (prev > 0) {
        resetDraftStates();
        return prev - 1;
      }
      return prev;
    });
  }, [setHistoryIndex, resetDraftStates]);

  const handleRedo = useCallback(() => {
    setHistoryIndex(prev => {
      if (prev < history.length - 1) {
        resetDraftStates();
        return prev + 1;
      }
      return prev;
    });
  }, [history.length, setHistoryIndex, resetDraftStates]);

  useEffect(() => {
    const state = location.state as { resumeAsset: ImageMetadata } | null;
    if (state?.resumeAsset && historyIndex === -1) {
      setHistory([state.resumeAsset.originalUrl]);
      setHistoryIndex(0);
    }
  }, [location, historyIndex, setHistory, setHistoryIndex]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (currentImage) {
      if (currentImage instanceof File) {
        const url = URL.createObjectURL(currentImage);
        setCurrentImageUrl(url);
        setSubjectCutoutUrl(null);
        return () => URL.revokeObjectURL(url);
      } else {
        setCurrentImageUrl(currentImage);
        setSubjectCutoutUrl(null);
      }
    }
  }, [currentImage]);

  useEffect(() => {
    if (history[0]) {
      if (history[0] instanceof File) {
        const url = URL.createObjectURL(history[0]);
        setOriginalImageUrl(url);
        return () => URL.revokeObjectURL(url);
      } else {
        setOriginalImageUrl(history[0]);
      }
    }
  }, [history]);

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Session Terminated', 'info');
      navigate('/');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleErrorDetection = useCallback((err: any) => {
    const msg = err?.message || "";
    const lower = msg.toLowerCase();
    if (msg.includes('429') || lower.includes('quota') || lower.includes('many requests') || lower.includes('api key') || lower.includes('not configured')) {
      setShowApiError(true);
    } else {
      showToast(err.message || "Request failed", 'error');
    }
  }, [showToast]);

  const handleMouseMove = useCallback((e: MouseEvent | TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;

    if (isResizing) {
      const newWidth = Math.max(320, Math.min(clientX, window.innerWidth * 0.6));
      setSidebarWidth(newWidth);
    }

    if (isDraggingCanvas) {
      setPanOffset({
        x: clientX - dragStartPos.current.x,
        y: clientY - dragStartPos.current.y
      });
    }

    if (isDraggingText && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const mouseXPercent = ((clientX - rect.left) / rect.width) * 100;
      const mouseYPercent = ((clientY - rect.top) / rect.height) * 100;
      setTextLayers(prev => prev.map(l => l.id === activeLayerId ? {
        ...l,
        x: Math.max(0, Math.min(100, mouseXPercent - textDragOffset.current.x)),
        y: Math.max(0, Math.min(100, mouseYPercent - textDragOffset.current.y))
      } : l));
    }

    if (isDraggingHeight) {
      const newHeight = window.innerHeight - clientY;
      const pct = (newHeight / window.innerHeight) * 100;
      setSidebarHeightMobile(Math.max(10, Math.min(85, pct)));
    }
  }, [isResizing, isDraggingCanvas, isDraggingText, isDraggingHeight, activeLayerId]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
    setIsDraggingCanvas(false);
    setIsDraggingText(false);
    setIsDraggingHeight(false);
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent | TouchEvent) => handleMouseMove(e);
    const onUp = () => handleMouseUp();

    if (isResizing || isDraggingCanvas || isDraggingText || isDraggingHeight) {
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      window.addEventListener('touchmove', onMove, { passive: false });
      window.addEventListener('touchend', onUp);
    }
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [isResizing, isDraggingCanvas, isDraggingText, isDraggingHeight, handleMouseMove, handleMouseUp]);

  const addImageToHistory = useCallback(async (newImageFile: File, type: 'upload' | 'edited' | 'imagine' = 'edited', prompt?: string) => {
    setHistory(prevHistory => {
      setHistoryIndex(prevIndex => {
        const newHistory = prevHistory.slice(0, prevIndex + 1);
        newHistory.push(newImageFile);
        // Fire state update and return new index asynchronously
        setTimeout(() => setHistory(newHistory), 0);
        return newHistory.length - 1;
      });
      return prevHistory; // Will be immediately overridden by timeout
    });

    if (user) {
      setIsSyncing(true);
      try {
        const path = type === 'upload' ? STORAGE_PATHS.USER_UPLOADS(user.uid) : STORAGE_PATHS.USER_EDITS(user.uid);
        const url = await uploadImage(newImageFile, path);
        await saveImageMetadata({
          userId: user.uid,
          originalUrl: url,
          fileName: newImageFile.name,
          type,
          prompt,
          timestamp: Date.now()
        });
        await logInteraction({ userId: user.uid, type: type === 'upload' ? 'export' : 'imagine', timestamp: Date.now() });
      } catch (err) {
        console.error("Cloud Mirroring Failed:", err);
        showToast("Sync failed.", "info");
      } finally {
        setIsSyncing(false);
      }
    }
  }, [history, historyIndex, setHistory, setHistoryIndex, user, setIsSyncing, showToast]);

  const handleImagine = async (prompt: string) => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage('Creating...');
    try {
      const imgToProcess = currentImage instanceof File ? currentImage : await fetch(currentImage).then(r => r.blob()).then(b => new File([b], "base.png"));
      const generatedImageUrl = await generateNewImage(prompt, imgToProcess);
      const file = dataURLtoFile(generatedImageUrl, `gen-${Date.now()}.png`);
      await addImageToHistory(file, 'imagine', prompt);
    } catch (err: any) {
      handleErrorDetection(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetouch = async (prompt: string) => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage('Editing...');
    try {
      const imgToProcess = currentImage instanceof File ? currentImage : await fetch(currentImage).then(r => r.blob()).then(b => new File([b], "base.png"));
      const editedImageUrl = await generateEditedImage(imgToProcess, prompt, editHotspot);
      const file = dataURLtoFile(editedImageUrl, `edited-${Date.now()}.png`);
      await addImageToHistory(file, 'edited', prompt);
      setEditHotspot(null);
    } catch (err: any) {
      handleErrorDetection(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApparelApply = async (garments: (File | string)[], categories: string[], prompt: string) => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage('Updating clothing...');
    try {
      const imgToProcess = currentImage instanceof File ? currentImage : await fetch(currentImage).then(r => r.blob()).then(b => new File([b], "base.png"));
      const resultUrl = await generateApparelEdit(imgToProcess, garments, categories, prompt, editHotspot);
      const file = dataURLtoFile(resultUrl, `apparel-${Date.now()}.png`);
      await addImageToHistory(file, 'edited', prompt);
      setEditHotspot(null);
    } catch (err: any) {
      handleErrorDetection(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyFilter = async (filterPrompt: string) => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage('Adding style...');
    try {
      const imgToProcess = currentImage instanceof File ? currentImage : await fetch(currentImage).then(r => r.blob()).then(b => new File([b], "base.png"));
      const filteredImageUrl = await generateFilteredImage(imgToProcess, filterPrompt);
      const file = dataURLtoFile(filteredImageUrl, `filtered-${Date.now()}.png`);
      await addImageToHistory(file, 'edited', filterPrompt);
    } catch (err: any) {
      handleErrorDetection(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyAdjustment = async (adjustmentPrompt: string) => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage('Updating...');
    try {
      const imgToProcess = currentImage instanceof File ? currentImage : await fetch(currentImage).then(r => r.blob()).then(b => new File([b], "base.png"));
      const adjustedImageUrl = await generateAdjustedImage(imgToProcess, adjustmentPrompt);
      const file = dataURLtoFile(adjustedImageUrl, `adjusted-${Date.now()}.png`);
      await addImageToHistory(file, 'edited', adjustmentPrompt);
    } catch (err: any) {
      handleErrorDetection(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCommitNativeFilters = async () => {
    if (!imgRef.current) return;
    setIsLoading(true);
    const image = imgRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.filter = `brightness(${nativeFilters.brightness}%) contrast(${nativeFilters.contrast}%) saturate(${nativeFilters.saturate}%) brightness(${nativeFilters.exposure}%)`;
    ctx.drawImage(image, 0, 0);
    await addImageToHistory(dataURLtoFile(canvas.toDataURL('image/png'), `adj-${Date.now()}.png`));
    setIsLoading(false);
  };

  const handleApplyCrop = async () => {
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
    ctx.drawImage(image, completedCrop.x * scaleX, completedCrop.y * scaleY, completedCrop.width * scaleX, completedCrop.height * scaleY, 0, 0, completedCrop.width, completedCrop.height);
    await addImageToHistory(dataURLtoFile(canvas.toDataURL('image/png'), `cropped-${Date.now()}.png`));
  };

  const handleExtractSubject = async () => {
    if (!currentImage) return;
    setIsLoading(true);
    setIsolateProgress(0);
    setLoadingMessage('Isolating subject...');
    try {
      // --- Resolve the image to a Blob without a cross-origin fetch ---
      // If it is already a File (fresh upload) use it directly.
      // If it is a URL (resumed from Firebase archive) draw it via the already-
      // rendered imgRef onto a canvas so we never trigger a CORS fetch.
      let imgToProcess: Blob;
      if (currentImage instanceof File) {
        imgToProcess = currentImage;
      } else if (imgRef.current && imgRef.current.naturalWidth > 0) {
        const offscreen = document.createElement('canvas');
        offscreen.width  = imgRef.current.naturalWidth;
        offscreen.height = imgRef.current.naturalHeight;
        const ctx2d = offscreen.getContext('2d');
        if (!ctx2d) throw new Error('Could not get 2D canvas context.');
        ctx2d.drawImage(imgRef.current, 0, 0);
        imgToProcess = await new Promise<Blob>((resolve, reject) =>
          offscreen.toBlob(b => b ? resolve(b) : reject(new Error('Canvas toBlob failed')), 'image/png')
        );
      } else {
        // Last-resort: direct URL pass-through (works if storage CORS is open)
        imgToProcess = await fetch(currentImage, { mode: 'cors' }).then(r => r.blob());
      }
      const blob = await removeBackground(imgToProcess, {
        progress: (key: string, current: number, total: number) => {
          if (total > 0) {
            const pct = Math.round((current / total) * 100);
            setIsolateProgress(pct);
            setLoadingMessage(`Isolating subject... ${pct}%`);
          }
        }
      });
      setSubjectCutoutUrl(URL.createObjectURL(blob));
      setTextBehind(true);
      setIsolateProgress(100);
    } catch (err: any) {
      handleErrorDetection(err);
    } finally {
      setIsLoading(false);
      setIsolateProgress(0);
    }
  };

  const handleExport = async () => {
    if (!imgRef.current) return;
    setIsLoading(true);
    const baseImg = imgRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = baseImg.naturalWidth;
    canvas.height = baseImg.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const filters = `brightness(${nativeFilters.brightness}%) contrast(${nativeFilters.contrast}%) saturate(${nativeFilters.saturate}%) brightness(${nativeFilters.exposure}%)`;
    ctx.filter = filters;
    ctx.drawImage(baseImg, 0, 0);
    ctx.filter = 'none';
    const behindLayers = textLayers.filter(l => l.behind);
    const frontLayers = textLayers.filter(l => !l.behind);

    const drawLayers = (layersToDraw: TextLayer[]) => {
      layersToDraw.forEach(layer => {
        if (!layer.text) return;
        ctx.save();
        const realX = (layer.x / 100) * canvas.width;
        const realY = (layer.y / 100) * canvas.height;
        const realFontSize = (parseFloat(layer.size.replace(/[^0-9.]/g, '')) / 100) * window.innerWidth;
        const scaleFactor = canvas.width / (imgRef.current?.width || canvas.width);
        ctx.translate(realX, realY);
        ctx.rotate((layer.rotation * Math.PI) / 180);
        ctx.scale(layer.scaleX, layer.scaleY);
        ctx.globalAlpha = layer.opacity;
        ctx.font = `${layer.weight} ${realFontSize * scaleFactor}px "${layer.fontFamily}"`;
        ctx.textAlign = layer.align;
        ctx.textBaseline = 'middle';

        if (layer.shadowBlur > 0 || layer.shadowOffsetX !== 0 || layer.shadowOffsetY !== 0) {
          ctx.shadowColor = layer.shadowColor;
          ctx.shadowBlur = layer.shadowBlur * scaleFactor;
          ctx.shadowOffsetX = layer.shadowOffsetX * scaleFactor;
          ctx.shadowOffsetY = layer.shadowOffsetY * scaleFactor;
        }

        if (layer.isStroke) {
          ctx.strokeStyle = layer.color;
          ctx.lineWidth = 2 * scaleFactor;
          ctx.strokeText(layer.text, 0, 0);
        } else {
          if (layer.strokeWidth > 0) {
            ctx.strokeStyle = layer.strokeColor;
            ctx.lineWidth = layer.strokeWidth * scaleFactor;
            ctx.strokeText(layer.text, 0, 0);
          }
          ctx.fillStyle = layer.color;
          ctx.fillText(layer.text, 0, 0);
        }
        ctx.restore();
      });
    };

    drawLayers(behindLayers);

    if (behindLayers.length > 0 && subjectCutoutUrl) {
      const cutoutImg = new Image();
      cutoutImg.src = subjectCutoutUrl;
      await new Promise((res) => { cutoutImg.onload = res; });
      ctx.filter = filters;
      ctx.drawImage(cutoutImg, 0, 0, canvas.width, canvas.height);
    }
    
    drawLayers(frontLayers);
    const dataUrl = canvas.toDataURL('image/png', 1.0);
    const link = document.createElement('a');
    link.download = `DRIP-export-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    setIsLoading(false);
  };

  const menuItems = [
    { id: 'imagine', label: 'Imagine', icon: ImageIcon },
    { id: 'laboratory', label: 'Lab', icon: ShirtIcon },
    { id: 'text', label: 'Type', icon: TypeIcon },
    { id: 'adjust', label: 'Adj', icon: SunIcon },
    { id: 'filters', label: 'Style', icon: PaletteIcon },
    { id: 'crop', label: 'Crop', icon: CropIcon },
  ];

  if (historyIndex === -1 && history.length === 0 && location.pathname === '/editor' && !location.state?.resumeAsset) return <Navigate to="/" replace />;

  const currentFiltersString = `brightness(${nativeFilters.brightness}%) contrast(${nativeFilters.contrast}%) saturate(${nativeFilters.saturate}%) brightness(${nativeFilters.exposure}%)`;

  return (
    <div className={`fixed inset-0 flex flex-col bg-black text-gray-100 overflow-hidden animate-fade-in ${isResizing ? 'cursor-col-resize select-none' : ''}`}>
      <header className="h-16 flex items-center justify-between px-4 md:px-6 border-b border-white/10 bg-[#050608] shrink-0 z-50">
        <div onClick={() => { resetEditor(); navigate("/"); }} className="flex items-center gap-3 cursor-pointer group">
          <div className="w-5 h-5 bg-accent rounded-sm rotate-45 group-hover:rotate-[225deg] transition-transform duration-700"></div>
          <span className="hidden sm:inline text-[10px] font-display font-black tracking-[0.4em] uppercase text-white">DRIP</span>
        </div>

        <div className="flex items-center gap-4">
          {/* Editor Header Actions */}
          <div className="hidden sm:flex items-center gap-2 border-r border-white/10 pr-4 mr-2">
            <button 
              onClick={handleUploadClick}
              className="p-2 text-zinc-400 hover:text-accent transition-colors flex flex-col items-center gap-1"
              title="Upload New"
            >
              <UploadIcon className="w-4 h-4" />
              <span className="text-[7px] font-black uppercase tracking-widest">New</span>
            </button>
            <button 
              onClick={handleCameraClick}
              className="md:hidden p-2 text-zinc-400 hover:text-accent transition-colors flex flex-col items-center gap-1"
              title="Camera"
            >
              <CameraIcon className="w-4 h-4" />
              <span className="text-[7px] font-black uppercase tracking-widest">Camera</span>
            </button>
          </div>

          <button onClick={handleExport} className="px-4 py-2 bg-accent text-black text-[9px] md:text-[10px] font-black uppercase tracking-widest rounded hover:bg-white transition-all">
            Export
          </button>
          
          <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e.target.files)} />
          <input ref={cameraInputRef} type="file" className="hidden" accept="image/*" capture="environment" onChange={(e) => handleImageUpload(e.target.files)} />

          <div className="flex items-center gap-3 border-l border-white/10 pl-4 relative" ref={profileMenuRef}>
            <div onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)} className="w-8 h-8 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center overflow-hidden cursor-pointer hover:border-accent/50 transition-all ring-offset-2 ring-offset-black focus:ring-2 focus:ring-accent">
              <img src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}&background=111&color=7CFF4E`} alt="Profile" className="w-full h-full object-cover" />
            </div>

            {isProfileMenuOpen && (
              <div className="absolute top-full mt-4 right-0 w-60 bg-zinc-950 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-2xl p-2 animate-fade-in origin-top-right backdrop-blur-xl z-[60]">
                <div className="px-4 py-3 border-b border-white/5 mb-2">
                  <p className="text-[10px] font-black text-white uppercase tracking-tighter truncate">{user?.displayName || 'Creator'}</p>
                  <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest truncate">{user?.email}</p>
                </div>
                <Link to="/profile" onClick={() => setIsProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-accent hover:bg-white/5 rounded-xl transition-all">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                  My Archive
                </Link>
                <div className="pt-2 mt-2 border-t border-white/5">
                  <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex-grow flex flex-col md:flex-row overflow-hidden relative z-10">
        <aside
          style={{ width: window.innerWidth < 768 ? '100%' : `${sidebarWidth}px`, height: window.innerWidth < 768 ? `${sidebarHeightMobile}vh` : '100%' }}
          className={`absolute md:relative inset-x-0 bottom-0 md:inset-auto bg-[#080808]/95 backdrop-blur-xl border-t md:border-t-0 md:border-r border-white/10 flex flex-col z-40 transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-y-0' : 'translate-y-[calc(100%-48px)] md:translate-y-0'}`}
        >
          <button onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setIsDraggingHeight(true); }} onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden w-full h-12 flex flex-col items-center justify-center border-b border-white/10 text-zinc-400 touch-none">
            <div className="w-10 h-1 bg-zinc-800 rounded-full mb-2 pointer-events-none"></div>
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#C8FF00] pointer-events-none">Tools</span>
          </button>

          <div className="p-3 border-b border-white/10 flex justify-between items-center bg-black shrink-0">
            <div className="flex gap-2">
              <button onClick={handleUndo} disabled={!canUndo} className="p-1.5 bg-zinc-900 rounded transition-all disabled:opacity-30"><UndoIcon className="w-4 h-4" /></button>
              <button onClick={handleRedo} disabled={!canRedo} className="p-1.5 bg-zinc-900 rounded transition-all disabled:opacity-30"><RedoIcon className="w-4 h-4" /></button>
            </div>
            <button onMouseDown={() => setIsComparing(true)} onMouseUp={() => setIsComparing(false)} className="p-1.5 bg-zinc-900 rounded transition-all"><EyeIcon className="w-4 h-4" /></button>
          </div>

          <div className="p-1 grid grid-cols-6 gap-0.5 shrink-0 overflow-x-auto no-scrollbar border-b border-white/5 bg-black">
            {menuItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as Tab)}
                className={`relative flex flex-col items-center justify-center gap-1 py-3 px-1 rounded transition-all min-w-[55px]
      ${activeTab === item.id
                    ? 'bg-[#C8FF00] text-black font-black'
                    : 'text-zinc-500 hover:text-white'
                  }`}
              >
                <div className="relative">
                  <item.icon className="w-4 h-4" />

                  {/* TEXT BADGE */}
                  {item.label === 'Type' && (
                    <span className="absolute -top-2 -right-3 bg-[#C8FF00] text-black text-[7px] font-black px-1 rounded">
                      free
                    </span>
                  )}
                </div>

                <span className="text-[8px] font-black uppercase tracking-tighter">
                  {item.label}
                </span>
              </button>
            ))}

          </div>

          <div className="flex-grow p-3 md:p-4 overflow-y-auto custom-scrollbar">
            {activeTab === 'imagine' && <ImaginePanel onImagine={handleImagine} isLoading={isLoading} />}
            {activeTab === 'laboratory' && <ApparelPanel onApply={handleApparelApply} onRetouch={handleRetouch} isHotspotSet={!!editHotspot} isLoading={isLoading} />}
            {activeTab === 'text' && (
              <TypographyPanel
                layers={textLayers} setLayers={setTextLayers}
                activeLayerId={activeLayerId} setActiveLayerId={setActiveLayerId}
                onExtractSubject={handleExtractSubject} hasSubjectCutout={!!subjectCutoutUrl}
              />
            )}
            {activeTab === 'adjust' && <AdjustmentPanel onApplyAdjustment={handleApplyAdjustment} isLoading={isLoading} nativeFilters={nativeFilters} setNativeFilters={setNativeFilters} onCommitNativeFilters={handleCommitNativeFilters} />}
            {activeTab === 'filters' && <FilterPanel onApplyFilter={handleApplyFilter} isLoading={isLoading} />}
            {activeTab === 'crop' && <CropPanel onApplyCrop={handleApplyCrop} onSetAspect={setAspect} isLoading={isLoading} isCropping={!!completedCrop} />}
          </div>
        </aside>

        <main onMouseDown={(e) => { if (activeTab !== 'text') setIsDraggingCanvas(true); dragStartPos.current = { x: e.clientX - panOffset.x, y: e.clientY - panOffset.y }; }} className="flex-1 relative flex flex-col items-center justify-center overflow-hidden bg-[#050608]">
          {isLoading && (
            <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm gap-6">
              <MagicLoader message={loadingMessage} />
              {isolateProgress > 0 && (
                <div className="w-64 space-y-2">
                  <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${isolateProgress}%` }}
                    />
                  </div>
                  <p className="text-center text-[9px] font-black uppercase tracking-widest text-zinc-500">
                    Neural model processing — {isolateProgress}%
                  </p>
                </div>
              )}
            </div>
          )}
          <div className="relative w-full h-full flex items-center justify-center p-4 transition-transform duration-300" style={{ transform: `translate(${panOffset.x}px, ${panOffset.y}px)` }}>
            {activeTab === 'crop' ? (
              <ReactCrop crop={crop} onChange={c => setCrop(c)} onComplete={c => setCompletedCrop(c)} aspect={aspect} className="shadow-2xl border border-white/10">
                <img ref={imgRef} src={currentImageUrl!} alt="Editor" crossOrigin="anonymous" className="max-w-full max-h-[60vh] md:max-h-[80vh] object-contain relative z-10 opacity-0 transition-opacity duration-300" onLoad={(e) => { e.currentTarget.classList.remove('opacity-0'); e.currentTarget.previousElementSibling?.classList.add('hidden'); }} />
              </ReactCrop>
            ) : (
              <div ref={canvasRef} className="relative shadow-2xl border border-white/5 overflow-hidden flex items-center justify-center rounded-[2rem]" style={{ isolation: 'isolate' }}>
                {/* SKELETON LOADER */}
                <div className="absolute inset-0 bg-zinc-800 animate-pulse z-0 rounded-[2rem]"></div>
                <img ref={imgRef} src={currentImageUrl!} alt="Base" crossOrigin="anonymous" onLoad={(e) => {
                  e.currentTarget.classList.remove('opacity-0');
                  e.currentTarget.previousElementSibling?.classList.add('hidden');
                }} onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setEditHotspot({ x: Math.round((e.clientX - r.left) * (e.currentTarget.naturalWidth / e.currentTarget.clientWidth)), y: Math.round((e.clientY - r.top) * (e.currentTarget.naturalHeight / e.currentTarget.clientHeight)) });
                }} draggable={false} style={{ filter: isComparing ? 'none' : currentFiltersString }} className={`relative z-10 max-w-full max-h-[70vh] md:max-h-[85vh] w-auto h-auto object-contain transition-all duration-300 ${isComparing ? 'opacity-0' : 'opacity-100'}`} />

                {!isComparing && textLayers.filter(l => l.behind).map(layer => (
                  <div key={layer.id} className="absolute inset-0 flex z-20 overflow-hidden" onMouseDown={(e) => { if (activeTab === 'text') { e.stopPropagation(); setActiveLayerId(layer.id); const rect = canvasRef.current!.getBoundingClientRect(); const mouseXPercent = ((e.clientX - rect.left) / rect.width) * 100; const mouseYPercent = ((e.clientY - rect.top) / rect.height) * 100; textDragOffset.current = { x: mouseXPercent - layer.x, y: mouseYPercent - layer.y }; setIsDraggingText(true); } }} onTouchStart={(e) => { if (activeTab === 'text') { e.stopPropagation(); setActiveLayerId(layer.id); const rect = canvasRef.current!.getBoundingClientRect(); const touch = e.touches[0]; const mouseXPercent = ((touch.clientX - rect.left) / rect.width) * 100; const mouseYPercent = ((touch.clientY - rect.top) / rect.height) * 100; textDragOffset.current = { x: mouseXPercent - layer.x, y: mouseYPercent - layer.y }; setIsDraggingText(true); } }}>
                    <span style={{
                      color: layer.isStroke ? 'transparent' : layer.color,
                      WebkitTextStroke: layer.isStroke ? `1px ${layer.color}` : (layer.strokeWidth > 0 ? `${layer.strokeWidth}px ${layer.strokeColor}` : 'none'),
                      fontSize: layer.size,
                      fontWeight: layer.weight,
                      fontFamily: layer.fontFamily,
                      letterSpacing: `${parseFloat(String(layer.letterSpacing))}em`,
                      lineHeight: String(layer.lineHeight),
                      opacity: layer.opacity,
                      position: 'absolute',
                      left: `${layer.x}%`,
                      top: `${layer.y}%`,
                      transform: `translate(-50%, -50%) rotate(${layer.rotation}deg) scale(${layer.scaleX}, ${layer.scaleY})`,
                      textAlign: layer.align,
                      textShadow: (layer.shadowBlur > 0 || layer.shadowOffsetX !== 0 || layer.shadowOffsetY !== 0) ? `${layer.shadowOffsetX}px ${layer.shadowOffsetY}px ${layer.shadowBlur}px ${layer.shadowColor}` : 'none',
                      cursor: activeTab === 'text' ? 'grab' : 'default',
                      border: activeTab === 'text' && activeLayerId === layer.id ? '1px dashed rgba(200,255,0,0.5)' : 'none'
                    }} className="uppercase italic whitespace-pre-wrap select-none pointer-events-auto">
                      {layer.text}
                    </span>
                  </div>
                ))}

                {subjectCutoutUrl && !isComparing && textLayers.some(l => l.behind) && <img src={subjectCutoutUrl} alt="Subject Overlay" style={{ filter: currentFiltersString }} className="absolute inset-0 z-30 max-w-full max-h-[70vh] md:max-h-[85vh] w-auto h-auto object-contain mx-auto pointer-events-none" />}
                
                {!isComparing && textLayers.filter(l => !l.behind).map(layer => (
                  <div key={layer.id} className="absolute inset-0 flex z-40 overflow-hidden" onMouseDown={(e) => { if (activeTab === 'text') { e.stopPropagation(); setActiveLayerId(layer.id); const rect = canvasRef.current!.getBoundingClientRect(); const mouseXPercent = ((e.clientX - rect.left) / rect.width) * 100; const mouseYPercent = ((e.clientY - rect.top) / rect.height) * 100; textDragOffset.current = { x: mouseXPercent - layer.x, y: mouseYPercent - layer.y }; setIsDraggingText(true); } }} onTouchStart={(e) => { if (activeTab === 'text') { e.stopPropagation(); setActiveLayerId(layer.id); const rect = canvasRef.current!.getBoundingClientRect(); const touch = e.touches[0]; const mouseXPercent = ((touch.clientX - rect.left) / rect.width) * 100; const mouseYPercent = ((touch.clientY - rect.top) / rect.height) * 100; textDragOffset.current = { x: mouseXPercent - layer.x, y: mouseYPercent - layer.y }; setIsDraggingText(true); } }}>
                    <span style={{
                      color: layer.isStroke ? 'transparent' : layer.color,
                      WebkitTextStroke: layer.isStroke ? `1px ${layer.color}` : (layer.strokeWidth > 0 ? `${layer.strokeWidth}px ${layer.strokeColor}` : 'none'),
                      fontSize: layer.size,
                      fontWeight: layer.weight,
                      fontFamily: layer.fontFamily,
                      letterSpacing: `${parseFloat(String(layer.letterSpacing))}em`,
                      lineHeight: String(layer.lineHeight),
                      opacity: layer.opacity,
                      position: 'absolute',
                      left: `${layer.x}%`,
                      top: `${layer.y}%`,
                      transform: `translate(-50%, -50%) rotate(${layer.rotation}deg) scale(${layer.scaleX}, ${layer.scaleY})`,
                      textAlign: layer.align,
                      textShadow: (layer.shadowBlur > 0 || layer.shadowOffsetX !== 0 || layer.shadowOffsetY !== 0) ? `${layer.shadowOffsetX}px ${layer.shadowOffsetY}px ${layer.shadowBlur}px ${layer.shadowColor}` : 'none',
                      cursor: activeTab === 'text' ? 'grab' : 'default',
                      border: activeTab === 'text' && activeLayerId === layer.id ? '1px dashed rgba(200,255,0,0.5)' : 'none'
                    }} className="uppercase italic whitespace-pre-wrap select-none pointer-events-auto">
                      {layer.text}
                    </span>
                  </div>
                ))}
                {isComparing && originalImageUrl && <img src={originalImageUrl} alt="Original" className="absolute inset-0 z-50 max-w-full max-h-[70vh] md:max-h-[85vh] w-auto h-auto object-contain mx-auto" />}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* UNIVERSAL API ERROR MODAL */}
      {showApiError && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl animate-fade-in">
          <div className="max-w-md w-full bg-[#080808] border border-white/10 rounded-[2.5rem] p-10 text-center shadow-[0_0_100px_rgba(124,255,78,0.1)] relative">
            <button onClick={() => setShowApiError(false)} className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <div className="w-16 h-16 md:w-20 md:h-20 bg-accent/5 rounded-full flex items-center justify-center mx-auto mb-6 md:mb-8 border border-accent/10">
              <svg className="w-8 h-8 md:w-10 md:h-10 text-accent animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            </div>
            <h3 className="text-xl md:text-2xl font-black uppercase italic text-white tracking-tight mb-4">Quota Exceeded</h3>
            <p className="text-zinc-500 text-xs md:text-sm font-bold leading-relaxed uppercase tracking-wide md:tracking-widest mb-6">
              Our neural engine is experiencing high traffic and the global quota has been reached. To continue enjoying uninterrupted features instantly, connect your own Gemini API key below.
            </p>

            <div className="text-left mb-8">
              <label className="block text-[10px] uppercase font-black tracking-widest text-accent mb-2">Gemini API Key</label>
              <input
                type="password"
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full bg-zinc-900 border border-white/10 text-white px-4 py-3 md:py-4 rounded-xl focus:outline-none focus:border-accent/50 transition-colors placeholder:text-zinc-600 font-mono text-sm"
              />
              <p className="mt-3 text-[9px] font-bold text-zinc-500 uppercase tracking-widest leading-relaxed">
                <span className="text-yellow-500">Note:</span> We do not store your API key on our servers. It is strictly saved locally in your browser and used only for your current session to edit photos.
              </p>
            </div>

            <button
              onClick={handleSaveApiKey}
              disabled={!customApiKey.trim()}
              className="w-full py-4 md:py-5 bg-accent text-black font-black uppercase tracking-[0.2em] rounded-xl md:rounded-2xl hover:bg-white transition-all active:scale-95 shadow-lg shadow-accent/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Connect Key
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const StartScreenRoute: React.FC = () => {
  const { setHistory, setHistoryIndex } = useImageState();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recentAssets, setRecentAssets] = useState<ImageMetadata[]>([]);
  const [isLoadingAssets, setIsLoadingAssets] = useState(false);

  useEffect(() => {
    if (user) {
      setIsLoadingAssets(true);
      getUserImages(user.uid).then(assets => {
        setRecentAssets(assets);
        setIsLoadingAssets(false);
      }).catch(err => {
        console.error("Failed to load assets:", err);
        setIsLoadingAssets(false);
      });
    }
  }, [user]);

  const handleImageUpload = async (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      setHistory([file]);
      setHistoryIndex(0);
      navigate("/editor");
      if (user) {
        try {
          const url = await uploadImage(file, STORAGE_PATHS.USER_UPLOADS(user.uid));
          await saveImageMetadata({ userId: user.uid, originalUrl: url, fileName: file.name, type: 'upload', timestamp: Date.now() });
        } catch (err) {
          console.error("Backup failed:", err);
        }
      }
    }
  };

  const handleLoadAsset = (asset: ImageMetadata) => {
    setHistory([asset.originalUrl]);
    setHistoryIndex(0);
    navigate("/editor");
  };

  return <StartScreen onFileSelect={handleImageUpload} recentAssets={recentAssets} onSelectAsset={handleLoadAsset} isLoadingAssets={isLoadingAssets} />;
};

const App: React.FC = () => {
  const [history, setHistory] = useState<(File | string)[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [isSyncing, setIsSyncing] = useState(false);
  const resetEditor = () => { setHistory([]); setHistoryIndex(-1); };

  return (
    <ToastProvider>
      <ImageContext.Provider value={{ history, historyIndex, setHistory, setHistoryIndex, resetEditor, isSyncing, setIsSyncing }}>
        <Router>
          <Routes>
            <Route path="/" element={<StartScreenRoute />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/editor" element={<EditorPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </ImageContext.Provider>
    </ToastProvider>
  );
};

export default App;
