import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, XCircle, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface CameraViewProps {
  onCapture: (imageData: string) => void;
  isProcessing: boolean;
}

export default function CameraView({ onCapture, isProcessing }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsCameraReady(true);
      setError(null);
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Could not access camera. You can try uploading a photo instead.');
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (context) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = canvas.toDataURL('image/jpeg', 0.85);
      onCapture(imageData);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      onCapture(base64);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="relative w-full h-full bg-black/20 overflow-hidden flex flex-col items-center justify-center p-4 md:p-8">
      <div className="relative w-full h-full rounded-3xl border border-white/10 bg-black/40 overflow-hidden shadow-2xl">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className={cn(
            "w-full h-full object-cover transition-opacity duration-1000",
            isCameraReady ? "opacity-100" : "opacity-0"
          )}
        />
        <canvas ref={canvasRef} className="hidden" />

        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept="image/*"
          className="hidden"
        />

        {/* Viewfinder Corners */}
        <div className="absolute top-6 left-6 w-8 h-8 border-t-2 border-l-2 border-white/40 z-10 pointer-events-none" />
        <div className="absolute top-6 right-6 w-8 h-8 border-t-2 border-r-2 border-white/40 z-10 pointer-events-none" />
        <div className="absolute bottom-6 left-6 w-8 h-8 border-b-2 border-l-2 border-white/40 z-10 pointer-events-none" />
        <div className="absolute bottom-6 right-6 w-8 h-8 border-b-2 border-r-2 border-white/40 z-10 pointer-events-none" />

        {/* Scoping/Scanning Overlay */}
        <AnimatePresence>
          {!isProcessing && isCameraReady && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center"
            >
              <div className="w-full h-px bg-blue-400/50 shadow-[0_0_15px_rgba(96,165,250,0.8)] absolute top-1/2 left-0" />
              <p className="mt-20 text-slate-400 text-sm font-medium tracking-wide">
                Position problem within the frame
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading State */}
        {!isCameraReady && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md gap-4 text-white z-20">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-400" />
            <p className="text-blue-200 text-xs font-bold tracking-widest uppercase">Initializing Scanner</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-xl p-10 text-center z-20">
            <XCircle className="w-12 h-12 text-red-500 mb-4" />
            <h3 className="text-white font-bold text-lg mb-2">Scanner Offline</h3>
            <p className="text-slate-400 text-sm mb-8">{error}</p>
            <div className="flex flex-col gap-3 w-full max-w-[200px]">
              <button
                onClick={startCamera}
                className="px-6 py-3 bg-white text-black rounded-2xl font-bold active:scale-95 transition-all"
              >
                Retry
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-3 bg-white/10 text-white rounded-2xl font-bold active:scale-95 transition-all border border-white/10 backdrop-blur-md"
              >
                Upload Photo
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls Overlay */}
      <div className="mt-8 flex justify-center items-center gap-8 md:gap-12 z-20">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => fileInputRef.current?.click()}
          className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-white/10 transition-colors"
        >
          <ImageIcon className="w-6 h-6" />
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.95 }}
          disabled={!isCameraReady || isProcessing}
          onClick={captureImage}
          className="group relative w-20 h-20 rounded-full border-4 border-white/20 p-1 transition-all"
        >
          <div className={cn(
            "w-full h-full rounded-full flex items-center justify-center transition-all",
            isProcessing ? "bg-zinc-800" : "bg-white shadow-lg shadow-white/20"
          )}>
            {isProcessing ? (
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
            ) : (
              <div className="w-8 h-8 rounded-sm bg-blue-600 transition-transform group-hover:scale-110" />
            )}
          </div>
        </motion.button>

        <button className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 opacity-50 cursor-not-allowed">
          <RefreshCw className="w-6 h-6" />
        </button>
      </div>

      {/* Top Header Bar */}
      <div className="absolute top-8 left-8 right-8 flex justify-between items-center z-30">
        <div className="flex items-center gap-4">
          <button className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
            <XCircle className="w-5 h-5 opacity-40" />
          </button>
          <h1 className="text-xl font-medium tracking-tight text-white hidden sm:block">SnapSolve AI</h1>
        </div>
        
        <div className="px-4 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[10px] font-bold uppercase tracking-widest backdrop-blur-md">
          {isProcessing ? "Processing..." : "Scanner Active"}
        </div>
      </div>
    </div>
  );
}

