import React from 'react';
import { X, ListMusic, Play, Trash2, ArrowUpDown, Sparkles, Plus, Check, Volume2 } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { Track } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export const SmartQueueModal: React.FC = () => {
  const {
    isSmartQueueOpen,
    setIsSmartQueueOpen,
    queue,
    currentIndex,
    currentTrack,
    playTrack,
    removeFromQueue,
    clearQueue,
    reorderQueue,
    smartReorderQueue,
    isAutoSmartQueueEnabled,
    setIsAutoSmartQueueEnabled,
    tracks,
    addToQueue,
    playNextInQueue,
    triggerHaptic
  } = useAudioPlayer();

  if (!isSmartQueueOpen) return null;

  // Compute smart suggested recommendations to add to queue
  const suggestedRecommendations = tracks
    .filter(t => !queue.some(q => q.id === t.id))
    .slice(0, 4);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-2xl overflow-y-auto">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          className="relative w-full max-w-xl bg-neutral-900/95 border border-white/15 rounded-3xl p-5 shadow-[0_20px_60px_rgba(0,0,0,0.95)] my-auto max-h-[92vh] overflow-y-auto scrollbar-thin scrollbar-thumb-white/20"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-[#FF4E00]/30 to-indigo-600/30 text-[#FF4E00] border border-[#FF4E00]/40 shadow-[0_0_20px_rgba(255,78,0,0.3)]">
                <ListMusic className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                  KPlay Smart Queue
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#FF4E00]/20 text-[#FF4E00] border border-[#FF4E00]/30">
                    {queue.length} Tracks
                  </span>
                </h3>
                <p className="text-xs text-neutral-400">Interactive Dynamic Queue & Auto-Flow</p>
              </div>
            </div>
            <button
              onClick={() => {
                triggerHaptic(10);
                setIsSmartQueueOpen(false);
              }}
              className="p-2 text-neutral-400 hover:text-white rounded-full bg-white/5 border border-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Controls Bar: Smart Auto-Queue Toggle & Smart Reorder */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 p-3 bg-white/5 border border-white/10 rounded-2xl">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  triggerHaptic(15);
                  setIsAutoSmartQueueEnabled(!isAutoSmartQueueEnabled);
                }}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                  isAutoSmartQueueEnabled ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    isAutoSmartQueueEnabled ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
              <div>
                <span className="text-xs font-bold text-white block leading-tight">Auto Smart Queue</span>
                <span className="text-[10px] text-neutral-400">Appends matching local tracks on queue end</span>
              </div>
            </div>

            <button
              onClick={() => {
                triggerHaptic(15);
                smartReorderQueue();
              }}
              className="px-3 py-1.5 rounded-xl bg-indigo-600/40 hover:bg-indigo-600/60 border border-indigo-400/40 text-indigo-200 font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm"
            >
              <ArrowUpDown className="w-3.5 h-3.5" /> Smart Reorder Vibe
            </button>
          </div>

          {/* Current Playing Highlight */}
          {currentTrack && (
            <div className="mt-4 p-3 rounded-2xl bg-gradient-to-r from-[#FF4E00]/20 via-indigo-950/40 to-black border border-[#FF4E00]/40 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <img src={currentTrack.coverUrl} alt={currentTrack.title} className="w-11 h-11 rounded-xl object-cover border border-white/20" />
                  <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center">
                    <Volume2 className="w-5 h-5 text-[#FF4E00] animate-pulse" />
                  </div>
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] font-extrabold uppercase text-[#FF4E00] tracking-widest block">
                    Now Playing (Track {currentIndex + 1} of {queue.length})
                  </span>
                  <h4 className="text-xs font-bold text-white truncate">{currentTrack.title}</h4>
                  <p className="text-[10px] text-neutral-400 truncate">{currentTrack.artist} • {currentTrack.genre}</p>
                </div>
              </div>
            </div>
          )}

          {/* Queue List */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                Up Next ({Math.max(0, queue.length - currentIndex - 1)})
              </span>
              <button
                onClick={() => {
                  triggerHaptic(15);
                  clearQueue();
                }}
                className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3 h-3" /> Clear Queue
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-white/20">
              {queue.length === 0 ? (
                <div className="p-8 text-center text-xs text-neutral-500 border border-dashed border-white/10 rounded-2xl">
                  Queue is empty. Select tracks or generate an AI Mix to populate.
                </div>
              ) : (
                queue.map((track, idx) => {
                  const isCurrent = idx === currentIndex;
                  return (
                    <div
                      key={`${track.id}-${idx}`}
                      className={`group flex items-center justify-between p-2 rounded-xl transition-all border ${
                        isCurrent
                          ? 'bg-[#FF4E00]/15 border-[#FF4E00]/40'
                          : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'
                      }`}
                    >
                      <div
                        onClick={() => {
                          triggerHaptic(10);
                          playTrack(track, queue, idx);
                        }}
                        className="flex items-center gap-3 min-w-0 cursor-pointer flex-1"
                      >
                        <span className={`text-[10px] font-mono font-bold w-5 text-center ${isCurrent ? 'text-[#FF4E00]' : 'text-neutral-500'}`}>
                          {idx + 1}
                        </span>
                        <img src={track.coverUrl} alt={track.title} className="w-9 h-9 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0 flex-1">
                          <h4 className={`text-xs font-bold truncate ${isCurrent ? 'text-[#FF4E00]' : 'text-white'}`}>
                            {track.title}
                          </h4>
                          <p className="text-[10px] text-neutral-400 truncate">{track.artist}</p>
                        </div>
                      </div>

                      {/* Reorder / Remove buttons */}
                      <div className="flex items-center gap-1">
                        {idx > 0 && (
                          <button
                            onClick={() => {
                              triggerHaptic(5);
                              reorderQueue(idx, idx - 1);
                            }}
                            className="p-1 text-neutral-400 hover:text-white rounded-lg hover:bg-white/10 text-[10px]"
                            title="Move Up"
                          >
                            ▲
                          </button>
                        )}
                        {idx < queue.length - 1 && (
                          <button
                            onClick={() => {
                              triggerHaptic(5);
                              reorderQueue(idx, idx + 1);
                            }}
                            className="p-1 text-neutral-400 hover:text-white rounded-lg hover:bg-white/10 text-[10px]"
                            title="Move Down"
                          >
                            ▼
                          </button>
                        )}
                        <button
                          onClick={() => {
                            triggerHaptic(10);
                            removeFromQueue(idx);
                          }}
                          className="p-1.5 text-neutral-500 hover:text-rose-400 rounded-lg hover:bg-white/10"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Add Suggested Local Recommendations */}
          {suggestedRecommendations.length > 0 && (
            <div className="mt-5 border-t border-white/10 pt-4">
              <span className="text-xs font-bold text-neutral-300 flex items-center gap-1.5 mb-2.5">
                <Sparkles className="w-3.5 h-3.5 text-[#FF4E00]" /> Add Smart Local Recommendations
              </span>
              <div className="space-y-1.5">
                {suggestedRecommendations.map((t) => (
                  <div key={t.id} className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={t.coverUrl} alt={t.title} className="w-8 h-8 rounded-lg object-cover" />
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{t.title}</h4>
                        <p className="text-[10px] text-neutral-400 truncate">{t.artist} • {t.genre}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          triggerHaptic(10);
                          playNextInQueue(t);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-[10px] flex items-center gap-1"
                      >
                        Play Next
                      </button>
                      <button
                        onClick={() => {
                          triggerHaptic(10);
                          addToQueue(t);
                        }}
                        className="p-1.5 rounded-lg bg-[#FF4E00]/20 text-[#FF4E00] hover:bg-[#FF4E00]/30 text-[10px]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Done Footer */}
          <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-end">
            <button
              onClick={() => {
                triggerHaptic(10);
                setIsSmartQueueOpen(false);
              }}
              className="px-6 py-2 rounded-xl bg-white text-black font-bold text-xs shadow-lg hover:bg-neutral-200 transition-all"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
