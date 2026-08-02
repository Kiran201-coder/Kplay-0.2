import React, { useState } from 'react';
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
  Volume2,
  VolumeX,
  Disc,
  ListMusic,
  Activity,
  Moon,
  Sparkles,
  Layers,
  FileText,
  Maximize2,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
  ArrowDownCircle,
  CheckCircle2,
  Loader2,
  PauseCircle,
  PlayCircle,
  HardDrive
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { useSettings } from '../context/SettingsContext';
import { useDownload } from '../context/DownloadContext';
import { getLiquidGlassStyle } from '../utils/liquidGlass';
import { getCornerStyle } from '../utils/cornerGeometry';
import { CinematicAmbientBackground } from './CinematicAmbientBackground';
import { AudioVisualizer } from './AudioVisualizer';
import { TrackItem } from './TrackItem';
import { motion, AnimatePresence, PanInfo } from 'motion/react';

export const NowPlayingModal: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    audioError,
    retryCurrentTrack,
    streamQuality,
    setStreamQuality,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    isNowPlayingOpen,
    setIsNowPlayingOpen,
    setIsLyricsOverlayOpen,
    nowPlayingView,
    setNowPlayingView,
    togglePlayPause,
    playNext,
    playPrev,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    toggleFavorite,
    setIsEqOpen,
    queue,
    currentIndex,
    playTrack,
    colorSpillEnabled,
    glowIntensity,
    removeFromQueue,
    clearQueue,
    reorderQueue,
    sleepTimerMinutes,
    setSleepTimerMinutes,
    sleepTimerRemainingSec,
    triggerHaptic
  } = useAudioPlayer();
  const { settings } = useSettings();

  const [showQueueDrawer, setShowQueueDrawer] = useState(false);
  const [showSleepTimerModal, setShowSleepTimerModal] = useState(false);
  const [showDownloadDetailsModal, setShowDownloadDetailsModal] = useState(false);

  const {
    downloadTrack,
    pauseDownload,
    resumeDownload,
    deleteDownload,
    isDownloaded,
    getDownloadTask
  } = useDownload();

  if (!isNowPlayingOpen || !currentTrack) return null;

  const currentTask = getDownloadTask(currentTrack.id);
  const isCurrentDownloaded = isDownloaded(currentTrack.id);

  const accentColor = currentTrack.colorHex || '#FF4E00';
  const mainGlass = getLiquidGlassStyle(settings, 'mainPlayer', accentColor);

  const formatTime = (sec: number) => {
    if (isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleScrubberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    seek(parseFloat(e.target.value));
  };

  // Swipe gesture handler
  const handleDragEnd = (_: any, info: PanInfo) => {
    const { offset, velocity } = info;
    // Swipe Down to minimize
    if (offset.y > 100 || velocity.y > 500) {
      triggerHaptic(20);
      setIsNowPlayingOpen(false);
      return;
    }
    // Horizontal Swipe for track switching
    if (offset.x < -80 || velocity.x < -300) {
      triggerHaptic(15);
      playNext();
    } else if (offset.x > 80 || velocity.x > 300) {
      triggerHaptic(15);
      playPrev();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
        className="fixed inset-0 z-50 flex flex-col bg-black text-white overflow-hidden select-none"
      >
        {/* Cinematic Animated Album-Art Ambient Background */}
        <CinematicAmbientBackground
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          glowIntensity={glowIntensity}
          colorSpillEnabled={colorSpillEnabled}
          mode="fullscreen"
        />

        {/* Top Header Bar */}
        <div
          style={mainGlass.isGlassActive ? mainGlass.style : {}}
          className={`flex items-center justify-between p-4 border-b border-white/10 shrink-0 ${
            mainGlass.isGlassActive ? 'liquid-glass-active' : 'bg-black/30 backdrop-blur-3xl'
          }`}
        >
          <button
            onClick={() => {
              triggerHaptic(10);
              setIsNowPlayingOpen(false);
            }}
            className="p-2 text-white/70 hover:text-white rounded-full bg-white/10 border border-white/15 backdrop-blur-md active:scale-95 transition-all"
            aria-label="Minimize player"
          >
            <ChevronDown className="w-5 h-5" />
          </button>

          <div className="text-center">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#FF4E00] block">
              KPLAY HI-RES STEREO
            </span>
            <p className="text-xs text-white font-extrabold mt-0.5 tracking-wide truncate max-w-[200px]">
              {currentTrack.album}
            </p>
          </div>

          <button
            onClick={() => {
              triggerHaptic(10);
              setIsEqOpen(true);
            }}
            className="p-2 text-white/70 hover:text-white rounded-full bg-white/10 border border-white/15 backdrop-blur-md active:scale-95 transition-all"
            aria-label="Equalizer"
          >
            <Sliders className="w-5 h-5" />
          </button>
        </div>

        {/* Main Center Stage View with Swipe Gestures */}
        <motion.div
          drag
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          dragElastic={0.2}
          onDragEnd={handleDragEnd}
          className="flex-1 flex flex-col items-center justify-between px-6 py-3 max-w-md mx-auto w-full overflow-y-auto scrollbar-none"
        >
          {/* View Mode Selector Pills (Frosted Glass Theme) */}
          <div className="flex items-center justify-center gap-1.5 p-1 rounded-full bg-white/10 backdrop-blur-2xl border border-white/15 my-1 w-full shrink-0">
            <button
              onClick={() => {
                triggerHaptic(10);
                setNowPlayingView('artwork');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-full flex items-center justify-center gap-1 transition-all ${
                nowPlayingView === 'artwork' ? 'bg-white text-black shadow-md' : 'text-white/60 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Cover
            </button>
            <button
              onClick={() => {
                triggerHaptic(10);
                setNowPlayingView('vinyl');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-full flex items-center justify-center gap-1 transition-all ${
                nowPlayingView === 'vinyl' ? 'bg-white text-black shadow-md' : 'text-white/60 hover:text-white'
              }`}
            >
              <Disc className="w-3.5 h-3.5" /> Vinyl
            </button>
            <button
              onClick={() => {
                triggerHaptic(10);
                setNowPlayingView('visualizer');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-full flex items-center justify-center gap-1 transition-all ${
                nowPlayingView === 'visualizer' ? 'bg-white text-black shadow-md' : 'text-white/60 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" /> Stage
            </button>
            <button
              onClick={() => {
                triggerHaptic(10);
                setNowPlayingView('lyrics');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-full flex items-center justify-center gap-1 transition-all ${
                nowPlayingView === 'lyrics' ? 'bg-white text-black shadow-md' : 'text-white/60 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Lyrics
            </button>
          </div>

          {/* View Content Display */}
          <div className="relative w-full aspect-square my-2 flex items-center justify-center shrink-0">
            {/* View 1: Standard Glass Cover Art with Animated Transitions */}
            {nowPlayingView === 'artwork' && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentTrack.id}
                  initial={{ scale: 0.88, opacity: 0, rotate: -2 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.88, opacity: 0, rotate: 2 }}
                  transition={{ type: 'spring', damping: 22, stiffness: 220 }}
                  style={getCornerStyle(settings, 'player')}
                  className="relative w-full h-full overflow-hidden border border-white/20 ring-1 ring-white/20 shadow-[0_0_80px_rgba(255,78,0,0.25)] group glass-specular-refraction"
                >
                  <img
                    src={currentTrack.coverUrl}
                    alt={currentTrack.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-neutral-300 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10">
                      {currentTrack.genre} • {currentTrack.year}
                    </span>
                    <span className="text-xs font-bold text-[#FF4E00] bg-[#FF4E00]/20 backdrop-blur-md px-2.5 py-1 rounded-lg border border-[#FF4E00]/30">
                      HI-RES 24-BIT
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}

            {/* View 2: Spatial 3D Vinyl Disc Mode */}
            {nowPlayingView === 'vinyl' && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full bg-neutral-950 p-2 border-4 border-neutral-800 shadow-[0_0_50px_rgba(0,0,0,0.9)] flex items-center justify-center"
              >
                {/* Rotating Vinyl Disc */}
                <div className={`relative w-full h-full rounded-full bg-black border-2 border-neutral-800 flex items-center justify-center ${
                  isPlaying ? 'animate-[spin_6s_linear_infinite]' : ''
                }`}>
                  <div className="absolute inset-4 rounded-full border border-neutral-800/80" />
                  <div className="absolute inset-10 rounded-full border border-neutral-800/60" />
                  <div className="absolute inset-16 rounded-full border border-neutral-800/40" />
                  <div className="absolute inset-24 rounded-full border border-neutral-800/20" />

                  <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-[#FF4E00] shadow-xl relative flex items-center justify-center">
                    <img src={currentTrack.coverUrl} alt="Sticker" className="w-full h-full object-cover" />
                    <div className="absolute w-6 h-6 rounded-full bg-black border-2 border-white/30" />
                  </div>
                </div>

                <div className={`absolute -top-4 right-10 w-24 h-28 pointer-events-none transition-transform duration-700 origin-top-right ${
                  isPlaying ? 'rotate-12' : '-rotate-12'
                }`}>
                  <div className="w-2 h-24 bg-neutral-400 rounded-full mx-auto shadow-md" />
                  <div className="w-4 h-6 bg-[#FF4E00] rounded-sm -mt-2 mx-auto" />
                </div>
              </motion.div>
            )}

            {/* View 3: Spectrum Visualizer Stage */}
            {nowPlayingView === 'visualizer' && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-full h-full flex flex-col items-center justify-center"
              >
                <AudioVisualizer height={220} barCount={32} />
                <div className="mt-4 text-center">
                  <p className="text-xs font-mono text-[#FF4E00] tracking-widest uppercase font-bold">
                    Spatial Audio Spectrum Active
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-1">
                    24-bit PCM • Dynamic Realtime Equalization
                  </p>
                </div>
              </motion.div>
            )}

            {/* View 4: Synchronized Lyrics Quick View */}
            {nowPlayingView === 'lyrics' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full h-full bg-neutral-900/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-4 overflow-y-auto space-y-3 scrollbar-none flex flex-col items-center text-center relative"
              >
                <div className="flex items-center justify-between w-full border-b border-white/10 pb-2 mb-1">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-[#FF4E00]">
                    Synced Lyrics
                  </h4>
                  <button
                    onClick={() => {
                      triggerHaptic(10);
                      setIsLyricsOverlayOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-[#FF4E00] text-white text-[10px] font-bold flex items-center gap-1 shadow-md hover:bg-orange-600 transition-all"
                  >
                    <Maximize2 className="w-3 h-3" /> Full Screen
                  </button>
                </div>

                {currentTrack.lyrics && currentTrack.lyrics.length > 0 ? (
                  currentTrack.lyrics.map((line, idx) => {
                    const isPassed = currentTime >= line.time;
                    const isNext = idx < currentTrack.lyrics!.length - 1 && currentTime >= currentTrack.lyrics![idx + 1].time;
                    const isCurrentLine = isPassed && !isNext;
                    return (
                      <p
                        key={idx}
                        onClick={() => {
                          if (settings.lyricsClickToSeek) seek(line.time);
                        }}
                        className={`transition-all duration-300 ${settings.lyricsClickToSeek ? 'cursor-pointer' : 'cursor-default'} ${
                          isCurrentLine
                            ? 'text-lg font-extrabold text-[#FF4E00] scale-105 shadow-sm'
                            : isPassed
                            ? 'text-sm text-neutral-300 font-medium hover:text-white'
                            : 'text-xs text-neutral-600 font-normal hover:text-[#FF4E00]'
                        }`}
                      >
                        {line.text}
                      </p>
                    );
                  })
                ) : (
                  <div className="my-auto text-neutral-400 text-xs italic">
                    No embedded lyrics found for this local file.
                  </div>
                )}
              </motion.div>
            )}
          </div>

          {/* Track Title & Artist Info */}
          <div className="w-full flex items-center justify-between mt-1 shrink-0">
            <div className="min-w-0 flex-1 pr-3">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-white truncate tracking-tight">
                  {currentTrack.title}
                </h2>
                {isCurrentDownloaded && (
                  <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3 h-3" /> Offline
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-neutral-400 truncate mt-0.5">
                {currentTrack.artist}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Download Action Button */}
              <button
                onClick={() => {
                  triggerHaptic(15);
                  if (isCurrentDownloaded || currentTask) {
                    setShowDownloadDetailsModal(true);
                  } else {
                    downloadTrack(currentTrack);
                    setShowDownloadDetailsModal(true);
                  }
                }}
                className={`p-2.5 rounded-2xl border transition-all flex items-center justify-center ${
                  isCurrentDownloaded
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                    : currentTask?.status === 'downloading'
                    ? 'bg-[#FF4E00]/20 border-[#FF4E00]/50 text-[#FF4E00] animate-pulse'
                    : currentTask?.status === 'paused'
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                    : 'bg-white/5 border-white/15 text-neutral-400 hover:text-white'
                }`}
                title={
                  isCurrentDownloaded
                    ? "Downloaded for offline"
                    : currentTask?.status === 'downloading'
                    ? `Downloading ${currentTask.progress}%`
                    : "Download for offline"
                }
              >
                {isCurrentDownloaded ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : currentTask?.status === 'downloading' ? (
                  <Loader2 className="w-5 h-5 animate-spin text-[#FF4E00]" />
                ) : currentTask?.status === 'paused' ? (
                  <PauseCircle className="w-5 h-5 text-amber-300" />
                ) : (
                  <ArrowDownCircle className="w-5 h-5 text-neutral-300 hover:text-[#FF4E00]" />
                )}
              </button>

              {/* Heart Favorite Button */}
              <button
                onClick={() => {
                  triggerHaptic(15);
                  toggleFavorite(currentTrack.id);
                }}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/15 text-neutral-400 hover:text-[#FF4E00] transition-all"
              >
                <Heart className={`w-6 h-6 ${currentTrack.isFavorite ? 'text-[#FF4E00] fill-[#FF4E00]' : ''}`} />
              </button>
            </div>
          </div>

          {/* Network Retry / Error Notification Banner */}
          {audioError && (
            <div className="w-full mt-2 px-3 py-2 bg-rose-950/80 border border-rose-500/40 rounded-2xl flex items-center justify-between text-xs text-rose-200 shadow-lg">
              <span className="truncate pr-2">{audioError}</span>
              <button
                onClick={retryCurrentTrack}
                className="shrink-0 px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl transition-all"
              >
                Retry
              </button>
            </div>
          )}

          {/* Interactive Progress Scrubber */}
          <div className="w-full mt-3 shrink-0">
            <input
              type="range"
              min="0"
              max={duration || 100}
              step="0.1"
              value={currentTime}
              onChange={handleScrubberChange}
              className="w-full accent-[#FF4E00] bg-neutral-800 rounded-lg h-2 cursor-pointer"
            />
            <div className="flex items-center justify-between text-xs font-mono font-semibold text-neutral-400 mt-1">
              <span>{formatTime(currentTime)}</span>
              {isBuffering && (
                <span className="text-[#FF4E00] font-bold flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" /> Buffering...
                </span>
              )}
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Playback Controls Row */}
          <div className="flex items-center justify-between w-full mt-3 px-2 shrink-0">
            <button
              onClick={() => {
                triggerHaptic(10);
                toggleShuffle();
              }}
              className={`p-2.5 rounded-full transition-all ${
                isShuffle ? 'text-[#FF4E00] bg-white/10 border border-[#FF4E00]/40' : 'text-white/40 hover:text-white'
              }`}
              title="Shuffle"
            >
              <Shuffle className="w-5 h-5" />
            </button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                triggerHaptic(15);
                playPrev();
              }}
              className="p-3 text-white/80 hover:text-white transition-colors"
              title="Previous Track"
            >
              <SkipBack className="w-7 h-7 fill-white/80" />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                triggerHaptic(20);
                togglePlayPause();
              }}
              className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:scale-105 transition-transform border border-white/60"
            >
              {isBuffering ? (
                <Loader2 className="w-7 h-7 animate-spin text-black" />
              ) : isPlaying ? (
                <Pause className="w-6 h-6 fill-black" />
              ) : (
                <Play className="w-6 h-6 fill-black ml-1" />
              )}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                triggerHaptic(15);
                playNext();
              }}
              className="p-3 text-white/80 hover:text-white transition-colors"
              title="Next Track"
            >
              <SkipForward className="w-7 h-7 fill-white/80" />
            </motion.button>

            <button
              onClick={() => {
                triggerHaptic(10);
                toggleRepeat();
              }}
              className={`p-2.5 rounded-full transition-all ${
                repeatMode !== 'off' ? 'text-[#FF4E00] bg-white/10 border border-[#FF4E00]/40' : 'text-white/40 hover:text-white'
              }`}
              title={`Repeat: ${repeatMode}`}
            >
              {repeatMode === 'one' ? <Repeat1 className="w-5 h-5" /> : <Repeat className="w-5 h-5" />}
            </button>
          </div>

          {/* Bottom Toolbar: Volume & Queue Drawer Toggle */}
          <div className="w-full flex items-center justify-between gap-3 mt-3 pt-3 border-t border-white/10 shrink-0">
            <div className="flex items-center gap-2 flex-1 max-w-[180px]">
              <button onClick={toggleMute} className="text-neutral-400 hover:text-white">
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full accent-[#FF4E00] bg-neutral-800 rounded-lg h-1.5 cursor-pointer"
              />
            </div>

            {/* Quick Sleep Timer Modal Launcher with Countdown */}
            <button
              onClick={() => {
                triggerHaptic(10);
                setShowSleepTimerModal(true);
              }}
              className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1 transition-all ${
                sleepTimerRemainingSec !== null ? 'bg-indigo-600/30 text-indigo-300 border-indigo-400' : 'bg-white/5 text-neutral-400 border-white/10'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              {sleepTimerRemainingSec !== null
                ? `${Math.floor(sleepTimerRemainingSec / 60)}m ${sleepTimerRemainingSec % 60}s`
                : 'Timer'}
            </button>

            {/* Queue Drawer Button */}
            <button
              onClick={() => {
                triggerHaptic(10);
                setShowQueueDrawer(!showQueueDrawer);
              }}
              className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                showQueueDrawer ? 'bg-[#FF4E00] text-white border-orange-400' : 'bg-white/5 text-neutral-300 border-white/10'
              }`}
            >
              <ListMusic className="w-4 h-4" /> Queue ({queue.length})
            </button>
          </div>
        </motion.div>

        {/* Up Next Queue Drawer Sheet with Reorder / Clear / Remove */}
        <AnimatePresence>
          {showQueueDrawer && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="fixed inset-x-0 bottom-0 z-50 h-[70vh] bg-neutral-950/95 border-t border-white/20 rounded-t-3xl p-4 shadow-2xl overflow-hidden flex flex-col backdrop-blur-3xl"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <ListMusic className="w-5 h-5 text-[#FF4E00]" />
                  <h3 className="text-base font-bold text-white">Up Next Queue</h3>
                  <span className="text-xs text-neutral-400 font-mono">({queue.length} Tracks)</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      triggerHaptic(10);
                      clearQueue();
                    }}
                    className="px-2.5 py-1 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-1 hover:bg-rose-500 hover:text-white transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear
                  </button>
                  <button
                    onClick={() => setShowQueueDrawer(false)}
                    className="p-1.5 text-neutral-400 hover:text-white rounded-full bg-white/5"
                  >
                    <ChevronDown className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto my-3 space-y-2 pr-1 scrollbar-none">
                {queue.map((track, idx) => {
                  const isCurrent = idx === currentIndex;
                  return (
                    <div
                      key={`${track.id}-${idx}`}
                      className={`flex items-center gap-2 p-2 rounded-2xl border transition-all ${
                        isCurrent
                          ? 'bg-[#FF4E00]/20 border-[#FF4E00]/50 shadow-md'
                          : 'bg-white/5 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <img
                        src={track.coverUrl}
                        alt={track.title}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-white/10"
                      />
                      <div
                        onClick={() => {
                          playTrack(track, queue, idx);
                          setShowQueueDrawer(false);
                        }}
                        className="min-w-0 flex-1 cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-bold text-white truncate">{track.title}</h4>
                          {isCurrent && (
                            <span className="text-[9px] font-extrabold uppercase text-[#FF4E00] bg-[#FF4E00]/30 px-1.5 py-0.5 rounded-full shrink-0">
                              NOW PLAYING
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-neutral-400 truncate">{track.artist}</p>
                      </div>

                      {/* Reorder & Remove Actions */}
                      <div className="flex items-center gap-1">
                        {idx > 0 && (
                          <button
                            onClick={() => reorderQueue(idx, idx - 1)}
                            className="p-1 text-neutral-400 hover:text-white rounded bg-white/5"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {idx < queue.length - 1 && (
                          <button
                            onClick={() => reorderQueue(idx, idx + 1)}
                            className="p-1 text-neutral-400 hover:text-white rounded bg-white/5"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => removeFromQueue(idx)}
                          className="p-1 text-neutral-500 hover:text-rose-400 rounded bg-white/5"
                          title="Remove"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sleep Timer Selector Modal */}
        {showSleepTimerModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="w-full max-w-xs bg-neutral-900 border border-white/15 rounded-3xl p-5 text-center shadow-2xl">
              <Moon className="w-8 h-8 text-indigo-400 mx-auto mb-2 animate-pulse" />
              <h3 className="text-base font-bold text-white mb-1">Sleep Timer</h3>
              <p className="text-xs text-neutral-400 mb-4">Automatically pause audio after timer ends</p>

              <div className="grid grid-cols-2 gap-2 mb-4">
                {[15, 30, 45, 60].map(mins => (
                  <button
                    key={mins}
                    onClick={() => {
                      triggerHaptic(10);
                      setSleepTimerMinutes(mins);
                      setShowSleepTimerModal(false);
                    }}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      sleepTimerMinutes === mins ? 'bg-indigo-600 text-white border-indigo-400' : 'bg-white/5 text-neutral-300 border-white/10'
                    }`}
                  >
                    {mins} Minutes
                  </button>
                ))}
              </div>

              <button
                onClick={() => {
                  triggerHaptic(10);
                  setSleepTimerMinutes(null);
                  setShowSleepTimerModal(false);
                }}
                className="w-full py-2 rounded-xl bg-white/5 text-xs text-rose-400 font-semibold border border-white/10"
              >
                Turn Off Timer
              </button>
            </div>
          </div>
        )}

        {/* Download Status & Details Modal */}
        {showDownloadDetailsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="w-full max-w-sm bg-neutral-900 border border-white/15 rounded-3xl p-5 shadow-2xl text-left space-y-4 relative">
              <button
                onClick={() => setShowDownloadDetailsModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FF4E00]/20 border border-[#FF4E00]/40 flex items-center justify-center text-[#FF4E00]">
                  {isCurrentDownloaded ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  ) : currentTask?.status === 'downloading' ? (
                    <Loader2 className="w-6 h-6 animate-spin text-[#FF4E00]" />
                  ) : (
                    <ArrowDownCircle className="w-6 h-6 text-amber-300" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Offline Download Manager</h3>
                  <p className="text-xs text-neutral-400 truncate max-w-[200px]">{currentTrack.title}</p>
                </div>
              </div>

              {/* Progress Card */}
              <div className="p-3 bg-white/5 border border-white/10 rounded-2xl space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-neutral-400">
                    {isCurrentDownloaded ? 'Status' : currentTask?.status === 'downloading' ? 'Downloading...' : 'Paused'}
                  </span>
                  <span className={isCurrentDownloaded ? 'text-emerald-400' : 'text-[#FF4E00]'}>
                    {isCurrentDownloaded ? '100% (Completed)' : `${currentTask?.progress || 0}%`}
                  </span>
                </div>

                {/* Bar */}
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#FF4E00] to-emerald-400 transition-all duration-300"
                    style={{ width: `${isCurrentDownloaded ? 100 : currentTask?.progress || 0}%` }}
                  />
                </div>

                <div className="flex justify-between text-[10px] text-neutral-400 font-mono">
                  <span>Storage: Native App Folder</span>
                  <span>Audio: Hi-Res Stereo</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                {isCurrentDownloaded ? (
                  <button
                    onClick={() => {
                      triggerHaptic(15);
                      deleteDownload(currentTrack.id);
                      setShowDownloadDetailsModal(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold hover:bg-rose-500/30 transition-all flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" /> Delete Downloaded File
                  </button>
                ) : currentTask?.status === 'downloading' ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => pauseDownload(currentTrack.id)}
                      className="flex-1 py-2.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <PauseCircle className="w-4 h-4" /> Pause
                    </button>
                    <button
                      onClick={() => {
                        deleteDownload(currentTrack.id);
                        setShowDownloadDetailsModal(false);
                      }}
                      className="py-2.5 px-4 rounded-xl bg-white/5 text-rose-400 border border-white/10 text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                ) : currentTask?.status === 'paused' ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => resumeDownload(currentTrack.id)}
                      className="flex-1 py-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <PlayCircle className="w-4 h-4" /> Resume Download
                    </button>
                    <button
                      onClick={() => {
                        deleteDownload(currentTrack.id);
                        setShowDownloadDetailsModal(false);
                      }}
                      className="py-2.5 px-4 rounded-xl bg-white/5 text-rose-400 border border-white/10 text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => downloadTrack(currentTrack)}
                    className="w-full py-2.5 rounded-xl bg-[#FF4E00] text-white text-xs font-bold shadow-lg shadow-[#FF4E00]/30 flex items-center justify-center gap-2"
                  >
                    <ArrowDownCircle className="w-4 h-4" /> Start Download
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

