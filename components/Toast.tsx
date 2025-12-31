import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-8 right-8 z-[300] flex flex-col gap-3 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`
              pointer-events-auto flex items-center gap-4 px-6 py-4 bg-black/80 backdrop-blur-2xl border border-white/5 shadow-2xl animate-slide-up
              ${toast.type === 'success' ? 'border-l-4 border-l-accent shadow-accent/10' : ''}
              ${toast.type === 'error' ? 'border-l-4 border-l-red-500 shadow-red-500/10' : ''}
              ${toast.type === 'info' ? 'border-l-4 border-l-blue-500 shadow-blue-500/10' : ''}
            `}
          >
            <div className={`w-2 h-2 rounded-full animate-pulse
              ${toast.type === 'success' ? 'bg-accent shadow-[0_0_8px_#7CFF4E]' : ''}
              ${toast.type === 'error' ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : ''}
              ${toast.type === 'info' ? 'bg-blue-500 shadow-[0_0_8px_#3b82f6]' : ''}
            `} />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white">
              {toast.message}
            </p>
            <button 
              onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
              className="ml-4 text-zinc-600 hover:text-white transition-colors"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
