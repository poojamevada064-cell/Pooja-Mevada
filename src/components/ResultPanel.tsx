import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { X, AlertCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface ResultPanelProps {
  isOpen: boolean;
  onClose: () => void;
  result: string | null;
  error: string | null;
  isLoading: boolean;
}

export default function ResultPanel({ isOpen, onClose, result, error, isLoading }: ResultPanelProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop (Mobile Only) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          />

          {/* Panel / Bottom Sheet */}
          <motion.div
            initial={{ x: "100%", y: "100%" }}
            animate={{ 
              x: 0, 
              y: 0,
              // Different spring logic for mobile vs desktop if needed
            }}
            exit={{ 
              x: "100%", 
              y: "100%" 
            }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className={cn(
              "fixed z-50 flex flex-col shadow-2xl overflow-hidden",
              "bottom-0 left-0 right-0 h-[85vh] rounded-t-[2.5rem] bg-zinc-900 border-t border-white/10", // Mobile
              "md:relative md:h-full md:w-2/5 md:bg-white/5 md:backdrop-blur-2xl md:border-l md:border-t-0 md:rounded-none md:shadow-none" // Desktop
            )}
          >
            {/* Background Blur Overlay for Panel */}
            <div className="absolute inset-0 bg-white/5 backdrop-blur-2xl -z-10" />

            {/* Handle bar (Mobile Only) */}
            <div className="w-full flex justify-center py-4 md:hidden" onClick={onClose}>
              <div className="w-12 h-1 bg-white/10 rounded-full cursor-pointer" />
            </div>

            {/* Header */}
            <div className="px-8 py-6 flex justify-between items-center border-b border-white/5">
              <div className="flex flex-col">
                <h2 className="text-2xl font-bold text-white tracking-tight">Solution</h2>
                <div className="flex items-center mt-1">
                  <span className="w-2 h-2 rounded-full bg-blue-400 mr-2 animate-pulse shadow-[0_0_8px_rgba(96,165,250,0.8)]"></span>
                  <span className="text-[10px] text-blue-400 font-mono uppercase tracking-widest">Gemini 3 Flash</span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-8 scroll-smooth relative">
              {isLoading ? (
                <div className="h-full flex flex-col items-center justify-center gap-6 py-20">
                  <div className="relative">
                    <div className="w-16 h-16 border-2 border-blue-500/10 border-t-blue-500 rounded-full animate-spin" />
                    <div className="absolute inset-0 bg-blue-500/10 rounded-full blur-2xl" />
                  </div>
                  <div className="text-center">
                    <p className="text-white/80 font-medium mb-1">AI Analysis</p>
                    <p className="text-white/30 text-[10px] tracking-[0.2em] font-mono animate-pulse">Computing solution...</p>
                  </div>
                </div>
              ) : error ? (
                <div className="bg-red-500/5 border border-red-500/10 p-8 rounded-3xl flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center mb-4">
                    <AlertCircle className="w-6 h-6 text-red-500" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">Analysis Failed</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{error}</p>
                </div>
              ) : (
                <div className="prose prose-invert prose-blue max-w-none">
                   <div className="markdown-body">
                    <Markdown>
                      {result || "No content found."}
                    </Markdown>
                  </div>
                </div>
              )}
              
              {/* Fade bottom overlay (Desktop only) */}
              <div className="sticky bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-zinc-950/50 to-transparent pointer-events-none hidden md:block" />
            </div>

            {/* Footer */}
            <div className="p-8 bg-black/20 backdrop-blur-md border-t border-white/5">
               <button 
                onClick={onClose}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-xl shadow-blue-900/40 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                Done
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
