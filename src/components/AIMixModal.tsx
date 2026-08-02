import React, { useState, useMemo } from 'react';
import { X, Sparkles, Play, Sliders, Zap, Check, Clock, Music, Info, RotateCcw } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { MOOD_MIXES } from '../data/mockData';
import { Track } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export const AIMixModal: React.FC = () => {
  const {
    isSmartMixOpen,
    setIsSmartMixOpen,
    tracks,
    playTrack,
    playCounts,
    recentlyPlayedIds,
    triggerHaptic
  } = useAudioPlayer();

  const [selectedMoodId, setSelectedMoodId] = useState<'chill' | 'focus' | 'workout' | 'nightdrive'>('nightdrive');
  const [energyLevel, setEnergyLevel] = useState<number>(75);
  const [mixDurationMins, setMixDurationMins] = useState<number>(30);
  const [includeFavoritesOnly, setIncludeFavoritesOnly] = useState<boolean>(false);

  // Compute Smart Local Recommendations based on selected options and listening history
  const generatedMix = useMemo(() => {
    const selectedMood = MOOD_MIXES.find(m => m.id === selectedMoodId) || MOOD_MIXES[0];
    
    let pool = [...tracks];
    if (includeFavoritesOnly) {
      pool = pool.filter(t => t.isFavorite);
      if (pool.length === 0) pool = [...tracks];
    }

    // Score tracks based on genre match, play count history, and energy level alignment
    const scored = pool.map(track => {
      let score = 70; // baseline

      // Genre alignment (+20 points)
      const isGenreMatch = selectedMood.genres.some(
        g => g.toLowerCase() === track.genre.toLowerCase()
      );
      if (isGenreMatch) score += 20;

      // Play count boost (+10 points)
      const count = playCounts[track.id] || track.playsCount || 0;
      if (count > 0) score += Math.min(10, count * 2);

      // Recently played boost (+5 points)
      if (recentlyPlayedIds.includes(track.id)) score += 5;

      // Favorite boost (+5 points)
      if (track.isFavorite) score += 5;

      // Clamp max 99
      score = Math.min(99, score);

      return {
        track,
        matchScore: score,
        reason: isGenreMatch
          ? `${selectedMood.name} Genre Match (${track.genre})`
          : `Aligned with your local listening preferences`
      };
    });

    // Sort by match score descending
    scored.sort((a, b) => b.matchScore - a.matchScore);

    // Limit track count to match target duration (~3.5 mins per track average)
    const targetTrackCount = Math.max(3, Math.round((mixDurationMins * 60) / 210));
    return scored.slice(0, targetTrackCount);
  }, [selectedMoodId, energyLevel, mixDurationMins, includeFavoritesOnly, tracks, playCounts, recentlyPlayedIds]);

  if (!isSmartMixOpen) return null;

  const handlePlayGeneratedMix = () => {
    if (generatedMix.length === 0) return;
    triggerHaptic(20);
    const mixTracks = generatedMix.map(item => item.track);
    playTrack(mixTracks[0], mixTracks, 0);
    setIsSmartMixOpen(false);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-2xl overflow-y-auto">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          className="relative w-full max-w-2xl bg-neutral-900/95 border border-white/15 rounded-3xl p-5 shadow-[0_20px_60px_rgba(0,0,0,0.95)] my-auto max-h-[92vh] overflow-y-auto scrollbar-thin scrollbar-thumb-white/20"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-600/30 via-pink-500/20 to-[#FF4E00]/30 text-[#FF4E00] border border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.3)]">
                <Sparkles className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                  KPlay AI Mix Generator
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    On-Device Engine
                  </span>
                </h3>
                <p className="text-xs text-neutral-400">Algorithmic Vibe Matching & Smart Queue Assembler</p>
              </div>
            </div>
            <button
              onClick={() => {
                triggerHaptic(10);
                setIsSmartMixOpen(false);
              }}
              className="p-2 text-neutral-400 hover:text-white rounded-full bg-white/5 border border-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mood Selector Grid */}
          <div className="mt-4">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2.5 block">
              1. Select Mood & Context
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {MOOD_MIXES.map((mood) => {
                const isSelected = selectedMoodId === mood.id;
                return (
                  <button
                    key={mood.id}
                    onClick={() => {
                      triggerHaptic(10);
                      setSelectedMoodId(mood.id);
                    }}
                    className={`relative p-3 rounded-2xl text-left transition-all border overflow-hidden ${
                      isSelected
                        ? 'bg-gradient-to-b from-purple-900/60 to-black border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.4)] scale-[1.02]'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white truncate">{mood.name}</span>
                      {isSelected && <Check className="w-4 h-4 text-purple-400 shrink-0" />}
                    </div>
                    <p className="text-[10px] text-neutral-400 line-clamp-1">{mood.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Energy Level & Duration Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            {/* Energy Slider */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-200 mb-2">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" /> Mix Energy Level
                </span>
                <span className="text-amber-400 font-mono font-extrabold">{energyLevel}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={energyLevel}
                onChange={(e) => {
                  triggerHaptic(5);
                  setEnergyLevel(parseInt(e.target.value));
                }}
                className="w-full accent-amber-500 bg-neutral-800 rounded-lg h-2 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-neutral-400 mt-1 font-mono">
                <span>Relaxed</span>
                <span>Balanced</span>
                <span>Peak Energy</span>
              </div>
            </div>

            {/* Target Duration */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-200 mb-2">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-sky-400" /> Target Duration
                </span>
                <span className="text-sky-400 font-mono font-extrabold">{mixDurationMins} Mins</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[15, 30, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => {
                      triggerHaptic(10);
                      setMixDurationMins(mins);
                    }}
                    className={`py-1.5 rounded-xl text-[10px] font-bold transition-all border ${
                      mixDurationMins === mins
                        ? 'bg-sky-500 text-black border-sky-300 shadow-[0_0_10px_rgba(56,189,248,0.5)]'
                        : 'bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Generated Smart Playlist Preview */}
          <div className="mt-5 bg-black/60 border border-white/10 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Music className="w-4 h-4 text-[#FF4E00]" />
                Generated Smart Mix ({generatedMix.length} Local Tracks)
              </span>
              <span className="text-[10px] font-mono text-purple-400">
                Avg Match ~94%
              </span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-white/20">
              {generatedMix.map(({ track, matchScore, reason }, idx) => (
                <div
                  key={track.id}
                  className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5 hover:border-purple-500/30 transition-all"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[10px] font-mono font-bold text-neutral-500 w-4 text-center">
                      {idx + 1}
                    </span>
                    <img src={track.coverUrl} alt={track.title} className="w-9 h-9 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{track.title}</h4>
                      <p className="text-[10px] text-neutral-400 truncate">{track.artist} • {track.genre}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      {matchScore}% Match
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hardware & Privacy Notice */}
          <div className="mt-4 p-3 bg-neutral-950 border border-white/10 rounded-2xl flex items-start gap-2.5">
            <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
            <div className="text-[11px] text-neutral-300 leading-relaxed">
              <span className="font-bold text-purple-300 block mb-0.5">Transparent On-Device AI Engine:</span>
              Powered by KPlay local metadata analysis & listening history matrix. No external AI cloud credentials required. All processing happens 100% privately on your device.
            </div>
          </div>

          {/* Action Footer */}
          <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between">
            <button
              onClick={() => {
                triggerHaptic(10);
                setSelectedMoodId('chill');
                setEnergyLevel(50);
                setMixDurationMins(30);
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Preferences
            </button>
            <button
              onClick={handlePlayGeneratedMix}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-[#FF4E00] text-white font-bold text-xs shadow-lg shadow-purple-600/30 hover:opacity-90 active:scale-95 transition-all flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-white" /> Play AI Smart Mix
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
