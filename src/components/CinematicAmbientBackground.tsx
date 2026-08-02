import React, { useEffect, useState } from 'react';
import { Track } from '../types';
import { derivePaletteFromHex, extractImageColor, TrackColorPalette } from '../utils/colorExtraction';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  currentTrack: Track | null;
  isPlaying: boolean;
  glowIntensity?: number;
  colorSpillEnabled?: boolean;
  mode?: 'fullscreen' | 'global';
  className?: string;
}

export const CinematicAmbientBackground: React.FC<Props> = ({
  currentTrack,
  isPlaying,
  glowIntensity = 100,
  colorSpillEnabled = true,
  mode = 'fullscreen',
  className = ''
}) => {
  const [palette, setPalette] = useState<TrackColorPalette>(() =>
    derivePaletteFromHex(currentTrack?.colorHex || '#FF4E00')
  );

  // Extract / derive dynamic palette when track changes
  useEffect(() => {
    if (!currentTrack) return;

    // Fast fallback initial palette based on track's colorHex
    const basePalette = derivePaletteFromHex(currentTrack.colorHex || '#FF4E00');
    setPalette(basePalette);

    // Fine-tune palette asynchronously from artwork canvas sampling
    if (currentTrack.coverUrl) {
      extractImageColor(currentTrack.coverUrl, (extracted) => {
        setPalette(extracted);
      });
    }
  }, [currentTrack?.id, currentTrack?.coverUrl, currentTrack?.colorHex]);

  const intensityMultiplier = (glowIntensity / 100) * (isPlaying ? 1.0 : 0.5);

  return (
    <div
      className={`absolute inset-0 pointer-events-none -z-10 overflow-hidden select-none transition-opacity duration-1000 ${className}`}
      style={{ opacity: intensityMultiplier }}
    >
      {/* 1. DYNAMIC BLURRED ALBUM ARTWORK CROSSFADE LAYER */}
      <AnimatePresence mode="popLayout">
        {currentTrack?.coverUrl && (
          <motion.div
            key={`bg-art-${currentTrack.id}`}
            initial={{ opacity: 0, scale: 1.35 }}
            animate={{ opacity: 0.5, scale: 1.25 }}
            exit={{ opacity: 0, scale: 1.15 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full"
          >
            <img
              src={currentTrack.coverUrl}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover blur-[100px] brightness-75 contrast-125 transform-gpu"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. DYNAMIC GRADIENT MESH ORBS */}
      {colorSpillEnabled && (
        <div className="absolute inset-0 w-full h-full transform-gpu">
          {/* Orb 1: Top-Left Primary Color */}
          <div
            className="absolute top-[-15%] left-[-15%] w-[550px] h-[550px] rounded-full blur-[140px] animate-ambient-drift-1 transition-all duration-1000 mix-blend-screen opacity-70"
            style={{
              background: `radial-gradient(circle, ${palette.primary} 0%, rgba(0,0,0,0) 70%)`
            }}
          />

          {/* Orb 2: Center-Right Secondary Color */}
          <div
            className="absolute top-[25%] right-[-15%] w-[600px] h-[600px] rounded-full blur-[150px] animate-ambient-drift-2 transition-all duration-1000 mix-blend-screen opacity-60"
            style={{
              background: `radial-gradient(circle, ${palette.secondary} 0%, rgba(0,0,0,0) 70%)`
            }}
          />

          {/* Orb 3: Bottom-Left Complementary Accent with Music Sync Breathing Pulse */}
          <div
            className={`absolute bottom-[-10%] left-[10%] w-[500px] h-[500px] rounded-full blur-[130px] transition-all duration-1000 mix-blend-screen ${
              isPlaying ? 'animate-ambient-breathing-active' : 'animate-ambient-breathing-paused'
            }`}
            style={{
              background: `radial-gradient(circle, ${palette.accent} 0%, rgba(0,0,0,0) 70%)`
            }}
          />
        </div>
      )}

      {/* 3. AMOLED DARK MODE VIGNETTE & CONTRAST PROTECTION OVERLAY */}
      <div
        className={`absolute inset-0 bg-gradient-to-b ${
          mode === 'fullscreen'
            ? 'from-black/60 via-black/40 to-black/90'
            : 'from-black/70 via-black/50 to-black/95'
        }`}
      />

      {/* 4. SUBTLE GLASS SPECULAR REFRACTION SHEEN */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-40 pointer-events-none" />
    </div>
  );
};
