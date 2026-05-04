/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import CameraView from './components/CameraView';
import ResultPanel from './components/ResultPanel';
import { solveProblem } from './lib/gemini';
import { cn } from './lib/utils';

export default function App() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isResultOpen, setIsResultOpen] = useState(false);
  const [solution, setSolution] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCapture = async (imageData: string) => {
    setIsProcessing(true);
    setIsResultOpen(true); // Open immediately to show loading state
    setSolution(null);
    setError(null);

    try {
      const result = await solveProblem(imageData);
      setSolution(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Something went wrong during analysis.");
    } finally {
      setIsProcessing(false);
    }
  };

  const closeResult = () => {
    if (!isProcessing) {
      setIsResultOpen(false);
    }
  };

  return (
    <main className="fixed inset-0 bg-[#050505] text-slate-100 font-sans relative overflow-hidden">
      {/* Background Mesh Gradients */}
      <div className="absolute top-[-10%] left-[-5%] w-[60%] h-[60%] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[60%] h-[60%] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="relative z-10 w-full h-full flex flex-col md:flex-row">
        <div className={cn(
          "relative transition-all duration-700 h-full",
          isResultOpen && !isProcessing ? "w-full md:w-3/5" : "w-full"
        )}>
          <CameraView 
            onCapture={handleCapture}
            isProcessing={isProcessing}
          />
        </div>
        
        <ResultPanel
          isOpen={isResultOpen}
          onClose={closeResult}
          result={solution}
          error={error}
          isLoading={isProcessing}
        />
      </div>

      {/* Decorative/Status hints */}
      <div className="absolute bottom-4 left-6 pointer-events-none z-20">
        <p className="text-white/20 text-[10px] font-mono tracking-[0.2em] uppercase">
          Powered by Gemini Vision
        </p>
      </div>
    </main>
  );
}

