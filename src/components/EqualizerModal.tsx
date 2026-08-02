import React from 'react';
import { X, Sliders, Volume2, Sparkles, RotateCcw, Zap, Gauge, Info } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { useSettings } from '../context/SettingsContext';
import { getCornerStyle } from '../utils/cornerGeometry';
import { EQ_PRESETS } from '../data/mockData';
import { motion, AnimatePresence } from 'motion/react';
import { AudioVisualizer } from './AudioVisualizer';

export const EqualizerModal: React.FC = () => {
  const { settings } = useSettings();
  const {
    isEqOpen,
    setIsEqOpen,
    eqGains,
    setEqGain,
    activePresetId,
    applyEqPreset,
    bassBoost,
    setBassBoost,
    virtualizer3D,
    setVirtualizer3D,
    playbackSpeed,
    setPlaybackSpeed,
    loudnessNormalization,
    setLoudnessNormalization,
    triggerHaptic
  } = useAudioPlayer();

  if (!isEqOpen) return null;

  const bands = [
    { label: '31Hz', sub: 'Sub' },
    { label: '63Hz', sub: 'Low' },
    { label: '125Hz', sub: 'Bass' },
    { label: '250Hz', sub: 'L-Mid' },
    { label: '500Hz', sub: 'Mid' },
    { label: '1kHz', sub: 'Center' },
    { label: '2kHz', sub: 'H-Mid' },
    { label: '4kHz', sub: 'Pres' },
    { label: '8kHz', sub: 'Treb' },
    { label: '16kHz', sub: 'Air' }
  ];

  const speeds = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-2xl overflow-y-auto">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          style={getCornerStyle(settings, 'dialogs')}
          className="relative w-full max-w-2xl bg-neutral-900/95 border border-white/15 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.95)] my-auto max-h-[92vh] overflow-y-auto scrollbar-thin scrollbar-thumb-white/20"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-[#FF4E00]/30 to-amber-500/20 text-[#FF4E00] border border-[#FF4E00]/40 shadow-[0_0_20px_rgba(255,78,0,0.3)]">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                  KPlay Audio DSP Engine
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#FF4E00]/20 text-[#FF4E00] border border-[#FF4E00]/30">
                    32-bit WebAudio
                  </span>
                </h3>
                <p className="text-xs text-neutral-400">10-Band EQ • Loudness Normalizer • Real-Time DSP</p>
              </div>
            </div>
            <button
              onClick={() => {
                triggerHaptic(10);
                setIsEqOpen(false);
              }}
              className="p-2 text-neutral-400 hover:text-white rounded-full bg-white/5 border border-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Synchronized Real-time Visualizer Strip */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-1.5 px-1 text-xs text-neutral-400 font-medium">
              <span className="flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-[#FF4E00]" /> Real-time Spectrum Analyser</span>
              <span className="text-[10px] text-neutral-500 font-mono">FFT 64 Bins</span>
            </div>
            <AudioVisualizer height={54} barCount={32} />
          </div>

          {/* DSP Preset Chips */}
          <div className="mt-5">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2 block flex items-center justify-between">
              <span>Equalizer Presets</span>
              <span className="text-[11px] text-[#FF4E00] font-normal lowercase">
                Active: {EQ_PRESETS.find(p => p.id === activePresetId)?.name || 'Custom'}
              </span>
            </label>
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {EQ_PRESETS.map((preset) => {
                const isActive = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => {
                      triggerHaptic(15);
                      applyEqPreset(preset);
                    }}
                    className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      isActive
                        ? 'bg-gradient-to-r from-[#FF4E00] to-orange-500 text-white border-orange-400 shadow-[0_0_15px_rgba(255,78,0,0.5)] scale-[1.02]'
                        : 'bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 10-Band Sliders Grid */}
          <div className="mt-4 bg-black/60 border border-white/10 rounded-2xl p-4 shadow-inner">
            <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 mb-3 px-1">
              <span className="text-emerald-400 font-bold">+12 dB</span>
              <span className="font-semibold text-neutral-300">0 dB Flat</span>
              <span className="text-rose-400 font-bold">-12 dB</span>
            </div>
            <div className="grid grid-cols-10 gap-1.5 sm:gap-2 items-end h-44 py-1">
              {bands.map((band, idx) => {
                const gain = eqGains[idx] !== undefined ? eqGains[idx] : 0;
                return (
                  <div key={band.label} className="flex flex-col items-center gap-2 h-full justify-between">
                    <span className="text-[9px] sm:text-[10px] font-bold text-[#FF4E00] font-mono">
                      {gain > 0 ? `+${gain}` : gain}
                    </span>
                    <input
                      type="range"
                      min="-12"
                      max="12"
                      step="1"
                      value={gain}
                      onChange={(e) => {
                        triggerHaptic(5);
                        setEqGain(idx, parseFloat(e.target.value));
                      }}
                      className="accent-[#FF4E00] h-28 w-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer [writing-mode:vertical-lr] [direction:rtl]"
                    />
                    <div className="text-center">
                      <div className="text-[10px] sm:text-xs font-bold text-white font-mono leading-none">{band.label}</div>
                      <div className="text-[8px] text-neutral-500 truncate max-w-[32px] sm:max-w-[42px] mt-0.5">{band.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bass Boost & 3D Spatial Virtualizer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            {/* Sub-Bass Boost */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-200 mb-2">
                <span className="flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-[#FF4E00]" /> Sub-Bass Boost
                </span>
                <span className="text-[#FF4E00] font-mono font-extrabold">{bassBoost}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={bassBoost}
                onChange={(e) => {
                  triggerHaptic(5);
                  setBassBoost(parseInt(e.target.value));
                }}
                className="w-full accent-[#FF4E00] bg-neutral-800 rounded-lg h-2 cursor-pointer"
              />
              <p className="text-[10px] text-neutral-400 mt-1.5">Enhances sub-31Hz & 63Hz low-frequency punch</p>
            </div>

            {/* 3D Spatial Stage */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-200 mb-2">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-400" /> 3D Spatial Virtualizer
                </span>
                <span className="text-indigo-400 font-mono font-extrabold">{virtualizer3D}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={virtualizer3D}
                onChange={(e) => {
                  triggerHaptic(5);
                  setVirtualizer3D(parseInt(e.target.value));
                }}
                className="w-full accent-indigo-500 bg-neutral-800 rounded-lg h-2 cursor-pointer"
              />
              <p className="text-[10px] text-neutral-400 mt-1.5">Simulates wide acoustic soundstage expansion</p>
            </div>
          </div>

          {/* Playback Speed & Loudness Normalization */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
            {/* Playback Speed */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-200 mb-2">
                <span className="flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-amber-400" /> Playback Speed
                </span>
                <span className="text-amber-400 font-mono font-extrabold">{playbackSpeed}x</span>
              </div>
              <div className="grid grid-cols-6 gap-1">
                {speeds.map((spd) => (
                  <button
                    key={spd}
                    onClick={() => {
                      triggerHaptic(10);
                      setPlaybackSpeed(spd);
                    }}
                    className={`py-1 rounded-lg text-[10px] font-bold transition-all border ${
                      playbackSpeed === spd
                        ? 'bg-amber-500 text-black border-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                        : 'bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>

            {/* Loudness Normalization */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-neutral-200 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-emerald-400" /> Loudness Normalization
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-0.5">Dynamic range compression & peak leveling</p>
                </div>
                <button
                  onClick={() => {
                    triggerHaptic(15);
                    setLoudnessNormalization(!loudnessNormalization);
                  }}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors border ${
                    loudnessNormalization ? 'bg-emerald-500 border-emerald-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      loudnessNormalization ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="text-[10px] text-emerald-400/90 font-mono mt-2">
                {loudnessNormalization ? '✓ Dynamics Compressor Active' : 'Off (Full Peak Dynamic Range)'}
              </div>
            </div>
          </div>

          {/* Hardware Device DSP Limitations Notice */}
          <div className="mt-4 p-3 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl flex items-start gap-2.5">
            <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-[11px] text-neutral-300 leading-relaxed">
              <span className="font-bold text-indigo-300 block mb-0.5">Device Hardware DSP Notice:</span>
              System-wide hardware AudioEffects (e.g., OS Dolby Atmos or hardware DSP chips) require native Android platform permissions. KPlay high-precision <span className="text-white font-semibold">32-bit WebAudio DSP Matrix</span> is active for all track playback.
            </div>
          </div>

          {/* Reset & Done Footer */}
          <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between">
            <button
              onClick={() => {
                triggerHaptic(15);
                applyEqPreset(EQ_PRESETS[0]);
                setBassBoost(0);
                setVirtualizer3D(0);
                setPlaybackSpeed(1.0);
                setLoudnessNormalization(true);
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset All to Flat
            </button>
            <button
              onClick={() => {
                triggerHaptic(10);
                setIsEqOpen(false);
              }}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF4E00] to-orange-500 text-white font-bold text-xs shadow-lg shadow-orange-500/30 hover:opacity-90 active:scale-95 transition-all"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
