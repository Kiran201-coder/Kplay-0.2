import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Heart,
  Sliders,
  Sparkles,
  FileText,
  Radio,
  LocateFixed
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { useSettings } from '../context/SettingsContext';
import { getLiquidGlassStyle } from '../utils/liquidGlass';
import { generateFallbackLyrics } from '../utils/mediaScanner';
import { CinematicAmbientBackground } from './CinematicAmbientBackground';
import { motion, AnimatePresence } from 'motion/react';

export const FullScreenLyricsOverlay: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    isShuffle,
    repeatMode,
    isLyricsOverlayOpen,
    setIsLyricsOverlayOpen,
    togglePlayPause,
    playNext,
    playPrev,
    seek,
    toggleShuffle,
    toggleRepeat,
    toggleFavorite,
    setIsEqOpen
  } = useAudioPlayer();
  const { settings } = useSettings();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLDivElement | null>(null);
  const [isUserScrolling, setIsUserScrolling] = useState<boolean>(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const rawLyrics = (currentTrack && currentTrack.lyrics && currentTrack.lyrics.length > 0)
    ? currentTrack.lyrics
    : (currentTrack ? generateFallbackLyrics(currentTrack.title, currentTrack.artist, currentTrack.album, duration) : []);

  const lyrics = rawLyrics || [];

  // Compute active lyric line index
  let activeIndex = -1;
  if (currentTrack) {
    for (let i = 0; i < lyrics.length; i++) {
      if (currentTime >= lyrics[i].time) {
        activeIndex = i;
      } else {
        break;
      }
    }
  }

  // Auto scroll active line into center view if user is not manually scrolling and autoScrollLyrics is enabled
  useEffect(() => {
    if (settings.autoScrollLyrics && isLyricsOverlayOpen && !isUserScrolling && activeLineRef.current && containerRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  }, [activeIndex, isUserScrolling, isLyricsOverlayOpen, settings.autoScrollLyrics]);

  if (!isLyricsOverlayOpen || !currentTrack) return null;

  const handleUserScroll = () => {
    setIsUserScrolling(true);
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      // Auto re-enable auto scroll after 5 seconds of inactivity
      setIsUserScrolling(false);
    }, 5000);
  };

  const handleSyncToLive = () => {
    setIsUserScrolling(false);
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  };

  const formatTime = (sec: number) => {
    if (isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleScrubberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    seek(parseFloat(e.target.value));
  };

  const accentColor = currentTrack.colorHex || '#FF4E00';
  const lyricsGlass = getLiquidGlassStyle(settings, 'lyricsScreen', accentColor);

  const getFontSizeClasses = (size: 'small' | 'medium' | 'large' | 'xlarge', isCurrent: boolean, isPassed: boolean) => {
    switch (size) {
      case 'small':
        return isCurrent ? 'text-xl sm:text-2xl font-black' : isPassed ? 'text-sm sm:text-base font-bold text-white/60' : 'text-xs sm:text-sm font-semibold text-white/40';
      case 'large':
        return isCurrent ? 'text-3xl sm:text-4xl font-black' : isPassed ? 'text-xl sm:text-2xl font-bold text-white/60' : 'text-lg sm:text-xl font-semibold text-white/40';
      case 'xlarge':
        return isCurrent ? 'text-4xl sm:text-5xl font-black' : isPassed ? 'text-2xl sm:text-3xl font-bold text-white/60' : 'text-xl sm:text-2xl font-semibold text-white/40';
      case 'medium':
      default:
        return isCurrent ? 'text-2xl sm:text-3xl font-black' : isPassed ? 'text-lg sm:text-xl font-bold text-white/60' : 'text-base sm:text-lg font-semibold text-white/40';
    }
  };

  const getLineSpacingClasses = (spacing: 'tight' | 'normal' | 'relaxed' | 'loose') => {
    switch (spacing) {
      case 'tight':
        return 'space-y-3 py-1';
      case 'relaxed':
        return 'space-y-8 py-3.5';
      case 'loose':
        return 'space-y-11 py-5';
      case 'normal':
      default:
        return 'space-y-6 py-2.5';
    }
  };

  const getBlurClasses = (mode: 'apple_music' | 'standard' | 'off', isCurrent: boolean) => {
    if (isCurrent) return 'blur-none opacity-100 scale-105';
    switch (mode) {
      case 'apple_music':
        return 'blur-[2.5px] opacity-35 scale-95 transition-all duration-500 hover:blur-none hover:opacity-100';
      case 'standard':
        return 'blur-[1px] opacity-60 scale-100 transition-all duration-300 hover:blur-none hover:opacity-100';
      case 'off':
      default:
        return 'blur-none opacity-70 scale-100';
    }
  };

  const renderFluidWords = (
    text: string,
    lineStartTime: number,
    nextLineTime: number | null,
    currTime: number,
    isCurrent: boolean
  ) => {
    if (!settings.viviFluidAnimation || !isCurrent) {
      return text;
    }

    const words = text.split(' ');
    const duration = nextLineTime ? Math.max(0.8, nextLineTime - lineStartTime) : 4;
    const elapsed = Math.max(0, currTime - lineStartTime);
    const lineProgress = Math.min(1, elapsed / duration);

    return (
      <span className={`inline-flex flex-wrap gap-x-2 gap-y-1 ${settings.lyricsCenterText ? 'justify-center' : 'justify-start'}`}>
        {words.map((word, wIdx) => {
          const wordStartProg = wIdx / words.length;
          const wordEndProg = (wIdx + 1) / words.length;

          let wordClass = "transition-all duration-200 inline-block";
          let wordStyle: React.CSSProperties = {};

          if (lineProgress >= wordEndProg) {
            wordClass += " text-white font-black opacity-100";
          } else if (lineProgress < wordStartProg) {
            wordClass += " text-white/50 font-semibold opacity-60";
          } else {
            const wordSubProgress = (lineProgress - wordStartProg) / (wordEndProg - wordStartProg);
            wordClass += " text-amber-300 font-black scale-110";
            wordStyle = {
              textShadow: "0 0 16px rgba(255,215,0,0.95), 0 0 32px rgba(255,78,0,0.85)",
              transform: `scale(${1 + wordSubProgress * 0.12})`
            };
          }

          return (
            <span key={wIdx} className={wordClass} style={wordStyle}>
              {word}
            </span>
          );
        })}
      </span>
    );
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        className="fixed inset-0 z-50 flex flex-col bg-black text-white overflow-hidden select-none"
      >
        {/* Cinematic Animated Ambient Background */}
        <CinematicAmbientBackground
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          glowIntensity={100}
          colorSpillEnabled={true}
          mode="fullscreen"
        />

        {/* Top Header Glass Toolbar */}
        <header
          style={lyricsGlass.isGlassActive ? lyricsGlass.style : {}}
          className={`flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0 z-10 ${
            lyricsGlass.isGlassActive ? 'liquid-glass-active' : 'bg-black/40 backdrop-blur-2xl'
          }`}
        >
          <button
            onClick={() => setIsLyricsOverlayOpen(false)}
            className="p-2.5 rounded-2xl bg-white/10 border border-white/15 text-white/80 hover:text-white hover:bg-white/20 transition-all flex items-center gap-1.5 text-xs font-bold shadow-lg"
            aria-label="Close Lyrics"
          >
            <ChevronDown className="w-5 h-5" />
            <span className="hidden sm:inline">Minimize</span>
          </button>

          <div className="text-center min-w-0 px-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF4E00]/20 border border-[#FF4E00]/30 text-[#FF4E00] text-[10px] font-extrabold uppercase tracking-widest mb-1 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#FF4E00] animate-ping" />
              APPLE MUSIC SYNCED LYRICS
            </div>
            <h2 className="text-base font-black text-white truncate max-w-xs sm:max-w-md">
              {currentTrack.title}
            </h2>
            <p className="text-xs font-semibold text-neutral-300 truncate">
              {currentTrack.artist} • {currentTrack.album}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEqOpen(true)}
              className="p-2.5 rounded-2xl bg-white/10 border border-white/15 text-white/80 hover:text-white transition-all shadow-lg"
              title="Sound FX Equalizer"
            >
              <Sliders className="w-5 h-5 text-[#FF4E00]" />
            </button>
          </div>
        </header>

        {/* Center Synced Lyrics Stage */}
        <main
          ref={containerRef}
          onScroll={handleUserScroll}
          onTouchMove={handleUserScroll}
          onWheel={handleUserScroll}
          className={`flex-1 overflow-y-auto px-6 py-16 scrollbar-none flex flex-col justify-start my-auto max-w-2xl mx-auto w-full relative ${
            settings.lyricsCenterText ? 'text-center items-center' : 'text-left items-start'
          } ${getLineSpacingClasses(settings.lyricsLineSpacing)}`}
        >
          {lyrics.length > 0 ? (
            lyrics.map((line, idx) => {
              const isCurrentLine = idx === activeIndex;
              const isPassed = idx < activeIndex;
              const nextLineTime = idx < lyrics.length - 1 ? lyrics[idx + 1].time : null;

              return (
                <motion.div
                  key={idx}
                  ref={isCurrentLine ? activeLineRef : null}
                  onClick={() => {
                    if (settings.lyricsClickToSeek) {
                      setIsUserScrolling(false);
                      seek(line.time);
                    }
                  }}
                  whileHover={{ scale: 1.02 }}
                  className={`transition-all duration-300 px-6 py-3 rounded-2xl max-w-xl ${
                    settings.lyricsCenterText ? 'mx-auto text-center' : 'mr-auto text-left'
                  } ${settings.lyricsClickToSeek ? 'cursor-pointer' : 'cursor-default'} ${
                    isCurrentLine
                      ? settings.lyricsGlowEffect
                        ? 'scale-105 bg-white/10 border border-[#FF4E00]/50 backdrop-blur-2xl shadow-[0_0_50px_rgba(255,78,0,0.35)]'
                        : 'scale-105 bg-white/5 border border-white/20 backdrop-blur-xl'
                      : 'hover:bg-white/5'
                  }`}
                >
                  <p
                    className={`transition-all duration-300 leading-relaxed ${getFontSizeClasses(
                      settings.lyricsFontSize,
                      isCurrentLine,
                      isPassed
                    )} ${getBlurClasses(settings.lyricsBlurMode, isCurrentLine)} ${
                      isCurrentLine && settings.lyricsGlowEffect
                        ? 'drop-shadow-[0_0_20px_rgba(255,78,0,0.85)] text-white'
                        : 'drop-shadow-none'
                    }`}
                  >
                    {renderFluidWords(line.text, line.time, nextLineTime, currentTime, isCurrentLine)}
                  </p>

                  {isCurrentLine && (
                    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1 rounded-full bg-[#FF4E00] text-white font-mono text-[10px] font-bold shadow-md">
                      <span>{formatTime(line.time)}</span>
                      <Sparkles className="w-3 h-3 text-amber-200" />
                    </div>
                  )}
                </motion.div>
              );
            })
          ) : (
            /* Fallback Glassmorphism State when no lyrics found */
            <div className="my-auto py-16 px-8 rounded-3xl bg-neutral-900/60 border border-white/10 backdrop-blur-2xl text-center space-y-3 max-w-md">
              <FileText className="w-12 h-12 text-[#FF4E00] mx-auto animate-pulse" />
              <h3 className="text-lg font-bold text-white">Lyrics unavailable</h3>
              <p className="text-xs text-neutral-400">
                No synced .lrc or embedded ID3 USLT lyrics found for "{currentTrack.title}".
              </p>
            </div>
          )}

          {/* Floating "Sync to Live Lyric" Button when User Scrolls */}
          <AnimatePresence>
            {isUserScrolling && lyrics.length > 0 && (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                onClick={handleSyncToLive}
                className="fixed bottom-28 left-1/2 -translate-x-1/2 z-30 px-5 py-2.5 rounded-full bg-[#FF4E00] text-white text-xs font-extrabold flex items-center gap-2 shadow-[0_0_30px_rgba(255,78,0,0.6)] hover:bg-orange-600 transition-all border border-orange-400/40"
              >
                <LocateFixed className="w-4 h-4 animate-spin" />
                <span>Sync to Live Lyric</span>
              </motion.button>
            )}
          </AnimatePresence>
        </main>

        {/* Bottom Glass Control Bar */}
        <footer className="p-4 sm:p-6 border-t border-white/10 bg-neutral-950/80 backdrop-blur-3xl shrink-0 z-10 max-w-xl mx-auto w-full rounded-t-3xl shadow-2xl border-x">
          {/* Progress Scrubber */}
          <div className="w-full mb-3">
            <input
              type="range"
              min="0"
              max={duration || 100}
              step="0.1"
              value={currentTime}
              onChange={handleScrubberChange}
              className="w-full accent-[#FF4E00] bg-neutral-800 rounded-lg h-2 cursor-pointer"
            />
            <div className="flex items-center justify-between text-xs font-mono font-bold text-neutral-400 mt-1">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls Row */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={toggleShuffle}
              className={`p-2.5 rounded-2xl transition-all ${
                isShuffle ? 'text-[#FF4E00] bg-white/10 border border-[#FF4E00]/40' : 'text-white/40 hover:text-white'
              }`}
            >
              <Shuffle className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={playPrev}
                className="p-3 text-white/70 hover:text-white rounded-full bg-white/5 border border-white/10 hover:bg-white/15 transition-all"
              >
                <SkipBack className="w-6 h-6" />
              </button>

              <button
                onClick={togglePlayPause}
                className="p-4 rounded-full bg-[#FF4E00] hover:bg-orange-600 text-white shadow-[0_0_30px_rgba(255,78,0,0.5)] transition-all transform active:scale-95"
              >
                {isPlaying ? <Pause className="w-7 h-7 fill-white" /> : <Play className="w-7 h-7 fill-white ml-0.5" />}
              </button>

              <button
                onClick={playNext}
                className="p-3 text-white/70 hover:text-white rounded-full bg-white/5 border border-white/10 hover:bg-white/15 transition-all"
              >
                <SkipForward className="w-6 h-6" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleFavorite(currentTrack.id)}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/15 text-neutral-400 hover:text-[#FF4E00] transition-all"
              >
                <Heart className={`w-5 h-5 ${currentTrack.isFavorite ? 'text-[#FF4E00] fill-[#FF4E00]' : ''}`} />
              </button>

              <button
                onClick={toggleRepeat}
                className={`p-2.5 rounded-2xl transition-all ${
                  repeatMode !== 'off' ? 'text-[#FF4E00] bg-white/10 border border-[#FF4E00]/40' : 'text-white/40 hover:text-white'
                }`}
              >
                {repeatMode === 'one' ? <Repeat1 className="w-5 h-5" /> : <Repeat className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </footer>
      </motion.div>
    </AnimatePresence>
  );
};

