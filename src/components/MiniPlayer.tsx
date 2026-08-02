import React from 'react';
import { Play, Pause, SkipForward, Heart, Sliders, Disc, FileText, Loader2 } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { useSettings } from '../context/SettingsContext';
import { getLiquidGlassStyle } from '../utils/liquidGlass';
import { motion } from 'motion/react';

export const MiniPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    togglePlayPause,
    playNext,
    setIsNowPlayingOpen,
    setIsLyricsOverlayOpen,
    currentTime,
    duration,
    toggleFavorite,
    setIsEqOpen,
    triggerHaptic
  } = useAudioPlayer();
  const { settings } = useSettings();

  if (!currentTrack) return null;

  const accentColor = currentTrack.colorHex || '#FF4E00';
  const glass = getLiquidGlassStyle(settings, 'miniPlayer', accentColor);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="fixed bottom-20 left-0 right-0 z-30 px-4 pointer-events-none">
      <div className="max-w-md mx-auto pointer-events-auto relative">
        {/* Dynamic Backlight Ambient Glow matching song color & pulse */}
        <div
          className={`absolute inset-0 rounded-2xl blur-xl transition-all duration-700 pointer-events-none -z-10 ${
            isPlaying ? 'opacity-60 scale-105' : 'opacity-25 scale-100'
          }`}
          style={{
            background: `radial-gradient(ellipse at center, ${accentColor} 0%, rgba(0,0,0,0) 75%)`
          }}
        />

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          onClick={() => {
            triggerHaptic(10);
            setIsNowPlayingOpen(true);
          }}
          style={glass.isGlassActive ? glass.style : {}}
          className={`relative overflow-hidden rounded-2xl p-2.5 cursor-pointer group transition-all active:scale-[0.99] glass-specular-refraction ${
            glass.isGlassActive
              ? 'liquid-glass-active'
              : 'bg-white/10 backdrop-blur-3xl border border-white/15 shadow-[0_16px_40px_rgba(0,0,0,0.85)] ring-1 ring-white/15 hover:border-[#FF4E00]/50'
          }`}
        >
          {/* Top Edge Progress Bar Glow */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-[#FF4E00] via-amber-400 to-indigo-500 transition-all duration-300 shadow-[0_0_8px_#FF4E00]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 mt-0.5">
            {/* Thumbnail Artwork & Rotating Disc Icon */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-white/20 shadow-md">
                <img
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover"
                />
                {isPlaying && (
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <Disc className="w-5 h-5 text-white animate-[spin_4s_linear_infinite]" />
                  </div>
                )}
              </div>

              {/* Title & Artist */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-bold text-white truncate group-hover:text-[#FF4E00] transition-colors">
                    {currentTrack.title}
                  </h4>
                  <span className="shrink-0 text-[8px] font-extrabold px-1.5 py-0.2 bg-[#FF4E00]/20 text-[#FF4E00] border border-[#FF4E00]/40 rounded">
                    NOW PLAYING
                  </span>
                </div>
                <p className="text-xs text-neutral-400 truncate">
                  {currentTrack.artist} • <span className="text-neutral-500">{currentTrack.album}</span>
                </p>
              </div>
            </div>

            {/* Quick Control Buttons */}
            <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
              {/* Full-Screen Synced Lyrics Button */}
              <button
                onClick={() => {
                  triggerHaptic(10);
                  setIsLyricsOverlayOpen(true);
                }}
                className="p-2 text-[#FF4E00] hover:text-white transition-colors"
                title="Full-Screen Synced Lyrics"
              >
                <FileText className="w-4 h-4 text-[#FF4E00]" />
              </button>

              {/* EQ Modal Launcher */}
              <button
                onClick={() => {
                  triggerHaptic(10);
                  setIsEqOpen(true);
                }}
                className="p-2 text-neutral-400 hover:text-white transition-colors"
                title="Equalizer"
              >
                <Sliders className="w-4 h-4" />
              </button>

              {/* Favorite Heart */}
              <button
                onClick={() => {
                  triggerHaptic(15);
                  toggleFavorite(currentTrack.id);
                }}
                className="p-2 text-neutral-400 hover:text-[#FF4E00] transition-colors"
                title="Favorite"
              >
                <Heart className={`w-4 h-4 ${currentTrack.isFavorite ? 'text-[#FF4E00] fill-[#FF4E00]' : ''}`} />
              </button>

              {/* Play / Pause Toggle Button */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  triggerHaptic(20);
                  togglePlayPause();
                }}
                className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FF4E00] to-orange-400 text-white flex items-center justify-center shadow-[0_0_15px_rgba(255,78,0,0.5)] border border-white/30"
              >
                {isBuffering ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : isPlaying ? (
                  <Pause className="w-4 h-4 fill-white" />
                ) : (
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                )}
              </motion.button>

              {/* Skip Next */}
              <button
                onClick={() => {
                  triggerHaptic(15);
                  playNext();
                }}
                className="p-2 text-neutral-300 hover:text-white transition-colors"
                title="Next"
              >
                <SkipForward className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
