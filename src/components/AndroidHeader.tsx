import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Settings, Sparkles, FolderDown } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { motion } from 'motion/react';

export const AndroidHeader: React.FC = () => {
  const { setCurrentScreen, importLocalFiles, isScanning } = useAudioPlayer();
  const [timeStr, setTimeStr] = useState<string>('09:41');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hrs = now.getHours().toString().padStart(2, '0');
      const mins = now.getMinutes().toString().padStart(2, '0');
      setTimeStr(`${hrs}:${mins}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      importLocalFiles(e.target.files);
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white/5 backdrop-blur-2xl border-b border-white/10 px-4 pt-2 pb-3 shadow-lg">
      {/* Android Status Bar */}
      <div className="flex items-center justify-between text-[11px] font-medium text-neutral-400 mb-2 px-1">
        <span className="tracking-wider text-white font-bold">{timeStr}</span>
        <div className="flex items-center gap-2">
          <span className="bg-orange-500/20 text-[#FF4E00] border border-orange-500/30 px-1.5 py-0.5 rounded text-[9px] uppercase font-bold tracking-widest">
            AMOLED Hi-Res
          </span>
          <Wifi className="w-3.5 h-3.5 text-neutral-300" />
          <div className="flex items-center gap-1">
            <span className="text-[10px]">98%</span>
            <Battery className="w-4 h-4 text-emerald-400 fill-emerald-400/30" />
          </div>
        </div>
      </div>

      {/* Main Top Header Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative group">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#FF4E00] to-indigo-900 flex items-center justify-center shadow-[0_0_15px_rgba(255,78,0,0.5)] border border-white/20">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            {/* Ambient Backlight */}
            <div className="absolute inset-0 rounded-2xl bg-[#FF4E00]/40 blur-md -z-10 group-hover:bg-[#FF4E00]/70 transition-all" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
                KPlay
              </h1>
              <span className="text-[10px] font-semibold text-[#FF4E00] bg-[#FF4E00]/10 border border-[#FF4E00]/30 px-1.5 py-0.5 rounded-full">
                VISION OS
              </span>
            </div>
            <p className="text-[10px] text-neutral-400 tracking-wide font-medium">
              Spatial Local Audio Engine
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Add Local Music File Input */}
          <label className="relative p-2 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer flex items-center justify-center">
            <FolderDown className={`w-4 h-4 ${isScanning ? 'animate-bounce text-[#FF4E00]' : ''}`} />
            <input
              type="file"
              accept="audio/*,.mp3,.flac,.wav,.m4a"
              multiple
              onChange={handleFileInputChange}
              className="hidden"
            />
          </label>

          {/* Settings Button */}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setCurrentScreen('settings')}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </header>
  );
};
