import React, { useState } from 'react';
import {
  Palette,
  Sliders,
  PlayCircle,
  Volume2,
  FileText,
  FolderDown,
  Bell,
  Sparkles,
  ShieldCheck,
  Code,
  Wrench,
  Search,
  Check,
  ChevronRight,
  RotateCcw,
  Trash2,
  Download,
  Upload,
  Instagram,
  Facebook,
  Github,
  Send,
  MessageSquare,
  ExternalLink,
  Info,
  Bug,
  Moon,
  Zap,
  Music,
  Clock,
  Radio,
  SlidersHorizontal,
  Headphones,
  CheckCircle2,
  AlertCircle,
  Sparkle,
  Droplets
} from 'lucide-react';
import { useSettings, KPlaySettings } from '../context/SettingsContext';
import { useAudioPlayer } from '../context/AudioContext';
import { DEVELOPER_CONFIG } from '../config/developer';
import { SettingsSubModal } from '../components/SettingsSubModal';
import { LiquidGlassSettingsScreen } from './LiquidGlassSettingsScreen';
import { UiShapeSettingsScreen } from './UiShapeSettingsScreen';
import { SettingsAmbientBackground } from '../components/SettingsAmbientBackground';
import { ExperimentalVisualEffectsScreen } from './ExperimentalVisualEffectsScreen';
import { getComponentCornerRadius } from '../utils/cornerGeometry';
import { motion, AnimatePresence } from 'motion/react';

export const SettingsScreen: React.FC = () => {
  const { settings, updateSetting, resetSettings } = useSettings();
  const {
    isEqOpen,
    setIsEqOpen,
    setIsSmartMixOpen,
    setIsSmartQueueOpen,
    rescanLocalLibrary,
    isScanning,
    scanProgress,
    clearHistory,
    sleepTimerMinutes,
    setSleepTimerMinutes,
    triggerHaptic,
    colorSpillEnabled,
    setColorSpillEnabled,
    glowIntensity,
    setGlowIntensity
  } = useAudioPlayer();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeSubModal, setActiveSubModal] = useState<'debug' | 'privacy' | 'licenses' | 'export_import' | 'about' | null>(null);
  const [showLiquidGlassPage, setShowLiquidGlassPage] = useState(false);
  const [showUiShapePage, setShowUiShapePage] = useState(false);
  const [showExperimentalEffectsPage, setShowExperimentalEffectsPage] = useState(false);

  if (showExperimentalEffectsPage) {
    return <ExperimentalVisualEffectsScreen onBack={() => setShowExperimentalEffectsPage(false)} />;
  }

  if (showLiquidGlassPage) {
    return <LiquidGlassSettingsScreen onBack={() => setShowLiquidGlassPage(false)} />;
  }

  if (showUiShapePage) {
    return <UiShapeSettingsScreen onBack={() => setShowUiShapePage(false)} />;
  }

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleToggle = (key: keyof KPlaySettings, currentVal: boolean) => {
    triggerHaptic(10);
    updateSetting(key, !currentVal);
    // Sync with AudioContext if applicable
    if (key === 'albumArtAmbientGlow') {
      setColorSpillEnabled(!currentVal);
    }
  };

  // Filter helper
  const matchesSearch = (text: string) => {
    if (!searchQuery.trim()) return true;
    return text.toLowerCase().includes(searchQuery.toLowerCase());
  };

  return (
    <div className="pb-28 space-y-6 animate-fadeIn relative">
      <SettingsAmbientBackground />
      {/* Settings Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            Settings
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#FF4E00]/20 text-[#FF4E00] border border-[#FF4E00]/30">
              v3.8.5 Premium
            </span>
          </h2>
          <p className="text-xs text-neutral-400">Audio Engine, Appearance & Android System Tuning</p>
        </div>
        <button
          onClick={() => {
            triggerHaptic(15);
            resetSettings();
            showToast('All settings reset to default values.');
          }}
          className="p-2 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 text-neutral-400 hover:text-white transition-all text-xs font-semibold flex items-center gap-1"
          title="Reset All Settings"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Top Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search settings (e.g., crossfade, equalizer, lyrics, amoled)..."
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF4E00] transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-neutral-400 hover:text-white"
          >
            Clear
          </button>
        )}
      </div>

      {/* Interactive Action Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 rounded-2xl bg-[#FF4E00] text-white text-xs font-bold shadow-lg shadow-orange-600/30 flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {toastMessage}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CATEGORIES CONTAINER */}
      <div className="space-y-5">
        {/* ==================== 1. APPEARANCE ==================== */}
        {(matchesSearch('appearance') || matchesSearch('theme') || matchesSearch('accent') || matchesSearch('blur') || matchesSearch('amoled') || matchesSearch('liquid') || matchesSearch('glass') || matchesSearch('refraction') || matchesSearch('floating')) && (
          <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
              <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
                <Palette className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">1. Appearance & Aesthetics</h3>
                <p className="text-[10px] text-neutral-400">Themes, glassmorphism & accent styling</p>
              </div>
            </div>

            <div className="space-y-3">
              {/* UI SHAPE & GEOMETRY LAUNCHER CARD */}
              <button
                onClick={() => {
                  triggerHaptic(10);
                  setShowUiShapePage(true);
                }}
                className="w-full p-3 rounded-2xl bg-gradient-to-r from-orange-950/60 via-neutral-900 to-purple-950/40 border border-[#FF4E00]/40 hover:border-orange-400 text-left transition-all group flex items-center justify-between shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-[#FF4E00]/20 text-orange-300 border border-[#FF4E00]/40">
                    <SlidersHorizontal className="w-5 h-5 text-[#FF4E00]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-white">UI Corner Shapes & Geometry</span>
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-[#FF4E00]/20 text-orange-400 border border-[#FF4E00]/30 uppercase">
                        {settings.cornerPreset}
                      </span>
                    </div>
                    <p className="text-[10px] text-neutral-400">Control Pill, Soft, Medium, Square & 4-corner asymmetric radius</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#FF4E00] group-hover:translate-x-1 transition-transform" />
              </button>

              {/* LIQUID GLASS (BETA) LAUNCHER CARD */}
              <button
                onClick={() => {
                  triggerHaptic(10);
                  setShowLiquidGlassPage(true);
                }}
                className="w-full p-3 rounded-2xl bg-gradient-to-r from-purple-950/60 via-neutral-900 to-[#FF4E00]/20 border border-purple-500/40 hover:border-purple-400 text-left transition-all group flex items-center justify-between shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40">
                    <Droplets className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-white">Liquid Glass (Beta)</span>
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">NEW</span>
                    </div>
                    <p className="text-[10px] text-neutral-400">Floating nav bar, optical refraction, vibrancy & blur customization</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-purple-400 group-hover:translate-x-1 transition-transform" />
              </button>
              {/* EXPERIMENTAL VISUAL EFFECTS LAUNCHER CARD */}
              <button
                onClick={() => {
                  triggerHaptic(10);
                  setShowExperimentalEffectsPage(true);
                }}
                className="w-full p-3 rounded-2xl bg-gradient-to-r from-orange-950/60 via-neutral-900 to-indigo-950/40 border border-[#FF4E00]/40 hover:border-orange-400 text-left transition-all group flex items-center justify-between shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-[#FF4E00]/20 text-orange-300 border border-[#FF4E00]/40">
                    <Sparkles className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-white">Experimental / Visual Effects</span>
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">NEW</span>
                    </div>
                    <p className="text-[10px] text-neutral-400">Glass, glow, lyrics, visualizer & haptic tuning</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-orange-400 group-hover:translate-x-1 transition-transform" />
              </button>

              {/* Theme Selector */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">App Theme</span>
                  <span className="text-[10px] text-neutral-400">AMOLED pure black or dark glass</span>
                </div>
                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                  {(['amoled', 'dark', 'system'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => {
                        triggerHaptic(10);
                        updateSetting('theme', t);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                        settings.theme === t
                          ? 'bg-[#FF4E00] text-white shadow-sm'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Color Selector */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Accent Color</span>
                  <span className="text-[10px] text-neutral-400">Primary UI highlight color</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'orange', color: '#FF4E00', name: 'Flame' },
                    { id: 'purple', color: '#A855F7', name: 'Purple' },
                    { id: 'cyan', color: '#06B6D4', name: 'Cyan' },
                    { id: 'emerald', color: '#10B981', name: 'Emerald' }
                  ].map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        triggerHaptic(10);
                        updateSetting('accentColor', c.id as any);
                      }}
                      className={`w-6 h-6 rounded-full transition-transform flex items-center justify-center border border-white/20 ${
                        settings.accentColor === c.id ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: c.color }}
                    >
                      {settings.accentColor === c.id && <Check className="w-3 h-3 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Album Art Colors Toggle */}
              <div className="flex items-center justify-between pt-1">
                <div>
                  <span className="text-xs font-bold text-white block">Dynamic Album-Art Color Extraction</span>
                  <span className="text-[10px] text-neutral-400">Adapts background glow to current playing cover</span>
                </div>
                <button
                  onClick={() => handleToggle('dynamicColors', settings.dynamicColors)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                    settings.dynamicColors ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.dynamicColors ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* Blur & Glass Effects Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Frosted Glass & Blur Effects</span>
                  <span className="text-[10px] text-neutral-400">Subtle backdrop blur for VisionOS cards</span>
                </div>
                <button
                  onClick={() => handleToggle('blurGlassEffects', settings.blurGlassEffects)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                    settings.blurGlassEffects ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.blurGlassEffects ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* Animated Ambient Background Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Animated Ambient Background</span>
                  <span className="text-[10px] text-neutral-400">Cinematic moving light layer behind UI</span>
                </div>
                <button
                  onClick={() => handleToggle('animatedAmbientBackground', settings.animatedAmbientBackground)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                    settings.animatedAmbientBackground ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.animatedAmbientBackground ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* UI Animations Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Smooth Motion & UI Transitions</span>
                  <span className="text-[10px] text-neutral-400">Enable 60fps Framer Motion transitions</span>
                </div>
                <button
                  onClick={() => handleToggle('uiAnimations', settings.uiAnimations)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                    settings.uiAnimations ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.uiAnimations ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 2. PLAYBACK ==================== */}
        {(matchesSearch('playback') || matchesSearch('crossfade') || matchesSearch('gapless') || matchesSearch('speed') || matchesSearch('timer')) && (
          <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
              <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                <PlayCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">2. Playback & Transitions</h3>
                <p className="text-[10px] text-neutral-400">Crossfade, gapless, autoplay & sleep timer</p>
              </div>
            </div>

            <div className="space-y-3">
              {/* Gapless Playback */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Gapless Playback</span>
                  <span className="text-[10px] text-neutral-400">Seamless track transitions with zero pause</span>
                </div>
                <button
                  onClick={() => handleToggle('gaplessPlayback', settings.gaplessPlayback)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                    settings.gaplessPlayback ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.gaplessPlayback ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* Crossfade Duration Selector */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Audio Crossfade</span>
                  <span className="text-[10px] text-neutral-400">Blend track ends smoothly</span>
                </div>
                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                  {[0, 2, 3, 5, 8].map((sec) => (
                    <button
                      key={sec}
                      onClick={() => {
                        triggerHaptic(10);
                        updateSetting('crossfadeDurationSec', sec);
                      }}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition-all ${
                        settings.crossfadeDurationSec === sec
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {sec === 0 ? 'Off' : `${sec}s`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Playback Speed Selector */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Playback Speed Rate</span>
                  <span className="text-[10px] text-neutral-400">Adjust audio pitch and tempo multiplier</span>
                </div>
                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                  {[0.8, 1.0, 1.2, 1.5].map((spd) => (
                    <button
                      key={spd}
                      onClick={() => {
                        triggerHaptic(10);
                        updateSetting('playbackSpeed', spd);
                      }}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition-all ${
                        settings.playbackSpeed === spd
                          ? 'bg-[#FF4E00] text-white shadow-sm'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Sleep Timer Quick Control */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-sky-400" /> Sleep Timer
                  </span>
                  <span className="text-[10px] text-neutral-400">
                    {sleepTimerMinutes ? `Active: stops in ${sleepTimerMinutes}m` : 'Off - stop audio automatically'}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {[15, 30, 60].map((mins) => (
                    <button
                      key={mins}
                      onClick={() => {
                        triggerHaptic(10);
                        if (sleepTimerMinutes === mins) {
                          setSleepTimerMinutes(null);
                        } else {
                          setSleepTimerMinutes(mins);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold transition-all border ${
                        sleepTimerMinutes === mins
                          ? 'bg-sky-500 text-black border-sky-300 shadow-md'
                          : 'bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>

              {/* Pause on Headphone Disconnect */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Pause on Headphones Disconnect</span>
                  <span className="text-[10px] text-neutral-400">Android Becoming Noisy audio safety</span>
                </div>
                <button
                  onClick={() => handleToggle('pauseOnHeadphoneDisconnect', settings.pauseOnHeadphoneDisconnect)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                    settings.pauseOnHeadphoneDisconnect ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.pauseOnHeadphoneDisconnect ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 3. AUDIO & EQUALIZER ==================== */}
        {(matchesSearch('audio') || matchesSearch('equalizer') || matchesSearch('bass') || matchesSearch('quality') || matchesSearch('visualizer')) && (
          <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Volume2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">3. Audio Engine & Equalizer</h3>
                <p className="text-[10px] text-neutral-400">10-band EQ, bass boost, presets & visualizers</p>
              </div>
            </div>

            <div className="space-y-3">
              {/* Open 10-Band EQ Panel */}
              <button
                onClick={() => {
                  triggerHaptic(15);
                  setIsEqOpen(true);
                }}
                className="w-full p-3 rounded-2xl bg-gradient-to-r from-amber-950/40 via-black to-orange-950/40 border border-amber-500/30 flex items-center justify-between group hover:border-amber-400 transition-all shadow-md"
              >
                <div className="flex items-center gap-3">
                  <Sliders className="w-5 h-5 text-amber-400" />
                  <div className="text-left">
                    <span className="text-xs font-bold text-white block">Open 10-Band Equalizer & Presets</span>
                    <span className="text-[10px] text-amber-300">Adjust Cyberpunk, Bass Boost, EDM, Vocal presets</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-white transition-colors" />
              </button>

              {/* Audio Quality Preset */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Audio Sampling Quality</span>
                  <span className="text-[10px] text-neutral-400">DSP bitrate and decoding mode</span>
                </div>
                <select
                  value={settings.audioQuality}
                  onChange={(e) => {
                    triggerHaptic(10);
                    updateSetting('audioQuality', e.target.value);
                  }}
                  className="bg-neutral-800 text-white text-[11px] font-bold p-1.5 rounded-xl border border-white/15 focus:outline-none"
                >
                  <option value="High (320kbps / 48kHz)">High (320kbps / 48kHz)</option>
                  <option value="Lossless FLAC">Lossless FLAC (24-bit)</option>
                  <option value="Normal (192kbps)">Normal (192kbps)</option>
                </select>
              </div>

              {/* Bass Boost Slider */}
              <div className="p-3 bg-white/5 border border-white/5 rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-white">
                  <span>Bass Boost Level</span>
                  <span className="text-amber-400 font-mono">{settings.bassBoostLevel}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={settings.bassBoostLevel}
                  onChange={(e) => updateSetting('bassBoostLevel', parseInt(e.target.value))}
                  className="w-full accent-amber-500 bg-neutral-800 rounded-lg h-2 cursor-pointer"
                />
              </div>

              {/* Vocal Boost Slider */}
              <div className="p-3 bg-white/5 border border-white/5 rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-white">
                  <span>Vocal & Clarity Boost</span>
                  <span className="text-sky-400 font-mono">{settings.vocalBoostLevel}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={settings.vocalBoostLevel}
                  onChange={(e) => updateSetting('vocalBoostLevel', parseInt(e.target.value))}
                  className="w-full accent-sky-500 bg-neutral-800 rounded-lg h-2 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* ==================== 4. LYRICS ==================== */}
        {(matchesSearch('lyrics') || matchesSearch('scroll') || matchesSearch('translation') || matchesSearch('sync') || matchesSearch('vivi') || matchesSearch('glow') || matchesSearch('blur') || matchesSearch('center') || matchesSearch('spacing')) && (
          <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
              <div className="p-2 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">4. Synchronized Lyrics Engine</h3>
                <p className="text-[10px] text-neutral-400">Apple Music-inspired karaoke, fluid word animation, blur & sync</p>
              </div>
            </div>

            <div className="space-y-3">
              {/* Show Lyrics */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Enable Synchronized Lyrics</span>
                  <span className="text-[10px] text-neutral-400">Displays real-time line highlighting</span>
                </div>
                <button
                  onClick={() => handleToggle('showLyrics', settings.showLyrics)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                    settings.showLyrics ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.showLyrics ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* Auto Scroll */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Auto-Scroll Lyrics Line</span>
                  <span className="text-[10px] text-neutral-400">Automatically centers current singing verse</span>
                </div>
                <button
                  onClick={() => handleToggle('autoScrollLyrics', settings.autoScrollLyrics)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                    settings.autoScrollLyrics ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.autoScrollLyrics ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* Center Text Position */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Center Text Position</span>
                  <span className="text-[10px] text-neutral-400">Align lyric text in screen center or left margin</span>
                </div>
                <button
                  onClick={() => handleToggle('lyricsCenterText', settings.lyricsCenterText)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                    settings.lyricsCenterText ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.lyricsCenterText ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* Vivi Music (Fluid) Word-by-Word Animation */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Vivi Music (Fluid) Word-by-Word</span>
                  <span className="text-[10px] text-neutral-400">Real-time progressive word highlighting & karaoke sweep</span>
                </div>
                <button
                  onClick={() => handleToggle('viviFluidAnimation', settings.viviFluidAnimation)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                    settings.viviFluidAnimation ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.viviFluidAnimation ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* Glowing Lyrics Effect */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Glowing Lyrics Effect</span>
                  <span className="text-[10px] text-neutral-400">Vibrant radial neon glow behind active line</span>
                </div>
                <button
                  onClick={() => handleToggle('lyricsGlowEffect', settings.lyricsGlowEffect)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                    settings.lyricsGlowEffect ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.lyricsGlowEffect ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* Change Lyrics on Click */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Change Position / Seek on Click</span>
                  <span className="text-[10px] text-neutral-400">Click any lyric verse to jump audio playback</span>
                </div>
                <button
                  onClick={() => handleToggle('lyricsClickToSeek', settings.lyricsClickToSeek)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                    settings.lyricsClickToSeek ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.lyricsClickToSeek ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* Lyrics Blur Mode Selector (Apple Music vs Standard vs Off) */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Lyrics Blur Style</span>
                  <span className="text-[10px] text-neutral-400">Blur inactive background verses</span>
                </div>
                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                  {[
                    { id: 'apple_music', label: 'Apple Music' },
                    { id: 'standard', label: 'Standard' },
                    { id: 'off', label: 'Off' }
                  ].map((bm) => (
                    <button
                      key={bm.id}
                      onClick={() => {
                        triggerHaptic(10);
                        updateSetting('lyricsBlurMode', bm.id as any);
                      }}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                        settings.lyricsBlurMode === bm.id
                          ? 'bg-pink-600 text-white shadow-sm'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {bm.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size Selector */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Lyrics Text Size</span>
                  <span className="text-[10px] text-neutral-400">Verse font scaling</span>
                </div>
                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                  {(['small', 'medium', 'large', 'xlarge'] as const).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => {
                        triggerHaptic(10);
                        updateSetting('lyricsFontSize', sz);
                      }}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase transition-all ${
                        settings.lyricsFontSize === sz
                          ? 'bg-pink-600 text-white shadow-sm'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {sz === 'small' ? 'S' : sz === 'medium' ? 'M' : sz === 'large' ? 'L' : 'XL'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Line Spacing Selector */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Lyrics Line Spacing</span>
                  <span className="text-[10px] text-neutral-400">Vertical gap between verses</span>
                </div>
                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                  {(['tight', 'normal', 'relaxed', 'loose'] as const).map((sp) => (
                    <button
                      key={sp}
                      onClick={() => {
                        triggerHaptic(10);
                        updateSetting('lyricsLineSpacing', sp);
                      }}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold capitalize transition-all ${
                        settings.lyricsLineSpacing === sp
                          ? 'bg-pink-600 text-white shadow-sm'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {sp}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 5. LIBRARY & STORAGE ==================== */}
        {(matchesSearch('library') || matchesSearch('scan') || matchesSearch('rescan') || matchesSearch('sort')) && (
          <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
              <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
                <FolderDown className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">5. Library & Local Storage</h3>
                <p className="text-[10px] text-neutral-400">Media indexing, sorting & artwork tags</p>
              </div>
            </div>

            <div className="space-y-3">
              {/* Scan Storage Button */}
              <button
                onClick={rescanLocalLibrary}
                disabled={isScanning}
                className="w-full p-3 rounded-2xl bg-sky-600/20 hover:bg-sky-600/30 border border-sky-400/40 text-sky-200 font-bold text-xs flex items-center justify-between transition-all"
              >
                <span className="flex items-center gap-2">
                  <FolderDown className="w-4 h-4 text-sky-400" />
                  {isScanning ? `Scanning Android Storage (${scanProgress}%)` : 'Rescan Local Music Storage'}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-500/30 text-sky-100">
                  Run Indexer
                </span>
              </button>

              {/* Track Sort Option */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Default Track Sort Order</span>
                  <span className="text-[10px] text-neutral-400">Primary library collection ordering</span>
                </div>
                <select
                  value={settings.trackSortBy}
                  onChange={(e) => updateSetting('trackSortBy', e.target.value as any)}
                  className="bg-neutral-800 text-white text-[11px] font-bold p-1.5 rounded-xl border border-white/15 focus:outline-none"
                >
                  <option value="title">By Title (A-Z)</option>
                  <option value="artist">By Artist Name</option>
                  <option value="addedAt">By Recently Added</option>
                  <option value="playsCount">By Play Frequency</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 6. NOTIFICATIONS & ANDROID ==================== */}
        {(matchesSearch('android') || matchesSearch('notification') || matchesSearch('lockscreen') || matchesSearch('session')) && (
          <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">6. Android System & Notifications</h3>
                <p className="text-[10px] text-neutral-400">MediaSession, lock screen controls & hardware buttons</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px] text-neutral-300">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                <span className="font-bold text-white block">Lock-screen Media Controls</span>
                <span className="text-emerald-400 font-mono">Status: ACTIVE</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                <span className="font-bold text-white block">High-Res Cover Artwork</span>
                <span className="text-emerald-400 font-mono">Status: ACTIVE</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                <span className="font-bold text-white block">Bluetooth Headset AVRCP</span>
                <span className="text-emerald-400 font-mono">Status: ACTIVE</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                <span className="font-bold text-white block">Background Audio Service</span>
                <span className="text-emerald-400 font-mono">Status: ACTIVE</span>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 7. AI & SMART FEATURES ==================== */}
        {(matchesSearch('ai') || matchesSearch('smart') || matchesSearch('recommendation') || matchesSearch('vibe')) && (
          <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
              <div className="p-2 rounded-xl bg-gradient-to-tr from-purple-600/30 to-[#FF4E00]/30 text-[#FF4E00] border border-purple-500/30">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">7. AI Studio & Algorithmic Vibe</h3>
                <p className="text-[10px] text-neutral-400">On-device smart mix generator & dynamic queue</p>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => {
                  triggerHaptic(15);
                  setIsSmartMixOpen(true);
                }}
                className="w-full p-3 rounded-2xl bg-gradient-to-r from-purple-900/50 via-neutral-900 to-[#FF4E00]/40 border border-purple-500/40 flex items-center justify-between group hover:border-purple-400 transition-all shadow-md"
              >
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  <div className="text-left">
                    <span className="text-xs font-bold text-white block">Launch KPlay AI Mix Studio</span>
                    <span className="text-[10px] text-purple-300">Generate custom algorithmic mood mixes</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-white transition-colors" />
              </button>

              <button
                onClick={() => {
                  triggerHaptic(15);
                  setIsSmartQueueOpen(true);
                }}
                className="w-full p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between group hover:bg-white/10 transition-all"
              >
                <div className="flex items-center gap-3">
                  <Zap className="w-5 h-5 text-[#FF4E00]" />
                  <div className="text-left">
                    <span className="text-xs font-bold text-white block">Smart Queue & Reorder Flow</span>
                    <span className="text-[10px] text-neutral-400">Interactive queue management & auto-append</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-white transition-colors" />
              </button>
            </div>
          </div>
        )}

        {/* ==================== 8. PRIVACY ==================== */}
        {(matchesSearch('privacy') || matchesSearch('data') || matchesSearch('cache') || matchesSearch('history')) && (
          <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
              <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">8. Privacy, Data & Reset</h3>
                <p className="text-[10px] text-neutral-400">100% on-device data storage & history clearing</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => setActiveSubModal('privacy')}
                className="w-full p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Read KPlay Data Privacy Statement
                </span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>

              <button
                onClick={() => {
                  triggerHaptic(15);
                  clearHistory();
                  showToast('Listening history and play counts cleared.');
                }}
                className="w-full p-2.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-bold text-rose-300 flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Trash2 className="w-4 h-4 text-rose-400" /> Clear Listening History
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/20">Clear</span>
              </button>
            </div>
          </div>
        )}

        {/* ==================== 9. ABOUT & DEVELOPER ==================== */}
        {(matchesSearch('developer') || matchesSearch('kiran') || matchesSearch('instagram') || matchesSearch('facebook') || matchesSearch('github') || matchesSearch('about')) && (
          <div className="bg-gradient-to-br from-neutral-900/90 via-black to-neutral-950 border border-white/15 rounded-3xl p-5 space-y-4 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF4E00]/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center gap-3.5 relative z-10">
              <div className="p-3 rounded-2xl bg-gradient-to-tr from-[#FF4E00]/30 to-purple-600/30 text-[#FF4E00] border border-[#FF4E00]/40 shadow-lg shrink-0">
                <Code className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF4E00] block">
                  Lead Developer Profile
                </span>
                <h3 className="text-lg font-black text-white truncate tracking-tight">
                  {DEVELOPER_CONFIG.name}
                </h3>
                <p className="text-xs text-neutral-400">{DEVELOPER_CONFIG.role}</p>
              </div>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed bg-white/5 border border-white/5 p-3 rounded-2xl">
              {DEVELOPER_CONFIG.bio}
            </p>

            {/* Follow Developer Links */}
            <div className="space-y-2 pt-1">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block px-1">
                Follow Developer
              </span>

              {/* Instagram */}
              <a
                href={DEVELOPER_CONFIG.socials.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-pink-950/30 to-purple-950/30 hover:from-pink-900/40 hover:to-purple-900/40 border border-pink-500/20 hover:border-pink-500/50 transition-all group cursor-pointer shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30 shrink-0">
                    <Instagram className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-white block">
                      {DEVELOPER_CONFIG.socials.instagram.name}
                    </span>
                    <span className="text-[10px] text-pink-300 font-mono">
                      {DEVELOPER_CONFIG.socials.instagram.handle}
                    </span>
                  </div>
                </div>
                <div className="p-1.5 rounded-xl bg-white/5 group-hover:bg-pink-500 text-neutral-400 group-hover:text-white transition-all">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </a>

              {/* Facebook */}
              <a
                href={DEVELOPER_CONFIG.socials.facebook.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-blue-950/30 to-indigo-950/30 hover:from-blue-900/40 hover:to-indigo-900/40 border border-blue-500/20 hover:border-blue-500/50 transition-all group cursor-pointer shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 shrink-0">
                    <Facebook className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-white block">
                      {DEVELOPER_CONFIG.socials.facebook.name}
                    </span>
                    <span className="text-[10px] text-blue-300 font-mono">
                      {DEVELOPER_CONFIG.socials.facebook.handle}
                    </span>
                  </div>
                </div>
                <div className="p-1.5 rounded-xl bg-white/5 group-hover:bg-blue-500 text-neutral-400 group-hover:text-white transition-all">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </a>

              {/* GitHub */}
              <a
                href={DEVELOPER_CONFIG.socials.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-neutral-900 to-neutral-950 hover:from-neutral-800 hover:to-neutral-900 border border-white/10 hover:border-white/30 transition-all group cursor-pointer shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-xl bg-white/10 text-white border border-white/20 shrink-0">
                    <Github className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-white block">
                      {DEVELOPER_CONFIG.socials.github.name}
                    </span>
                    <span className="text-[10px] text-neutral-400 font-mono">
                      {DEVELOPER_CONFIG.socials.github.handle}
                    </span>
                  </div>
                </div>
                <div className="p-1.5 rounded-xl bg-white/5 group-hover:bg-white group-hover:text-black text-neutral-400 transition-all">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </a>

              {/* Telegram */}
              <a
                href={DEVELOPER_CONFIG.socials.telegram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-sky-950/30 to-blue-950/30 hover:from-sky-900/40 hover:to-blue-900/40 border border-sky-500/20 hover:border-sky-500/50 transition-all group cursor-pointer shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 shrink-0">
                    <Send className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-white block">
                      {DEVELOPER_CONFIG.socials.telegram.name}
                    </span>
                    <span className="text-[10px] text-sky-300 font-mono">
                      {DEVELOPER_CONFIG.socials.telegram.handle}
                    </span>
                  </div>
                </div>
                <div className="p-1.5 rounded-xl bg-white/5 group-hover:bg-sky-500 text-neutral-400 group-hover:text-white transition-all">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </a>

              {/* Discord */}
              <a
                href={DEVELOPER_CONFIG.socials.discord.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-indigo-950/30 to-purple-950/30 hover:from-indigo-900/40 hover:to-purple-900/40 border border-indigo-500/20 hover:border-indigo-500/50 transition-all group cursor-pointer shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-white block">
                      {DEVELOPER_CONFIG.socials.discord.name}
                    </span>
                    <span className="text-[10px] text-indigo-300 font-mono">
                      {DEVELOPER_CONFIG.socials.discord.handle}
                    </span>
                  </div>
                </div>
                <div className="p-1.5 rounded-xl bg-white/5 group-hover:bg-indigo-500 text-neutral-400 group-hover:text-white transition-all">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </a>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-neutral-400">
              <button
                onClick={() => setActiveSubModal('licenses')}
                className="hover:text-white font-semibold underline flex items-center gap-1"
              >
                Open Source Licenses
              </button>
              <button
                onClick={() => setActiveSubModal('about')}
                className="hover:text-white font-semibold underline flex items-center gap-1"
              >
                About Architecture
              </button>
            </div>
          </div>
        )}

        {/* ==================== 10. ADVANCED & EXPORT/IMPORT ==================== */}
        {(matchesSearch('advanced') || matchesSearch('export') || matchesSearch('import') || matchesSearch('debug') || matchesSearch('diagnostic')) && (
          <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
              <div className="p-2 rounded-xl bg-neutral-700/30 text-neutral-300 border border-white/10">
                <Wrench className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">10. Advanced Tools & Settings Backup</h3>
                <p className="text-[10px] text-neutral-400">Export/import JSON config & debug logs</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => setActiveSubModal('export_import')}
                className="w-full p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Download className="w-4 h-4 text-[#FF4E00]" /> Backup or Restore Settings JSON
                </span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>

              <button
                onClick={() => setActiveSubModal('debug')}
                className="w-full p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Bug className="w-4 h-4 text-amber-400" /> View System Diagnostics & Logs
                </span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sub Modals */}
      <SettingsSubModal
        modalType={activeSubModal}
        onClose={() => setActiveSubModal(null)}
      />
    </div>
  );
};
