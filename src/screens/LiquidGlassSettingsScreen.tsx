import React, { useState } from 'react';
import {
  Droplets,
  Sliders,
  Sparkles,
  Zap,
  RotateCcw,
  Check,
  Palette,
  Eye,
  Layout,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  SkipForward,
  Heart,
  Home,
  Search,
  Library,
  SlidersHorizontal,
  ChevronLeft,
  X
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAudioPlayer } from '../context/AudioContext';
import { getLiquidGlassStyle } from '../utils/liquidGlass';
import { motion, AnimatePresence } from 'motion/react';

interface LiquidGlassSettingsScreenProps {
  onBack?: () => void;
}

export const LiquidGlassSettingsScreen: React.FC<LiquidGlassSettingsScreenProps> = ({ onBack }) => {
  const {
    settings,
    updateSetting,
    applyLiquidGlassPreset,
    resetLiquidGlassSettings
  } = useSettings();
  const { currentTrack, triggerHaptic } = useAudioPlayer();

  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const accentColor = currentTrack?.colorHex || '#FF4E00';

  // Styles for live preview cards
  const previewPlayerGlass = getLiquidGlassStyle(settings, 'mainPlayer', accentColor);
  const previewMiniGlass = getLiquidGlassStyle(settings, 'miniPlayer', accentColor);
  const previewNavGlass = getLiquidGlassStyle(settings, 'navBar', accentColor);

  const handleSliderChange = (key: any, value: number) => {
    updateSetting(key, value);
    if (settings.liquidGlassPreset !== 'custom') {
      updateSetting('liquidGlassPreset', 'custom');
    }
  };

  const handleToggleChange = (key: any, val: boolean) => {
    triggerHaptic(10);
    updateSetting(key, val);
    if (settings.liquidGlassPreset !== 'custom') {
      updateSetting('liquidGlassPreset', 'custom');
    }
  };

  return (
    <div className="pb-32 space-y-6 animate-fadeIn">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-all"
              title="Back to Settings"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black text-white tracking-tight">Liquid Glass</h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-400 border border-cyan-500/40 uppercase">
                BETA
              </span>
            </div>
            <p className="text-xs text-neutral-400">iOS/VisionOS Optical Refraction & Glass Physics Customization</p>
          </div>
        </div>

        <button
          onClick={() => setShowResetConfirmModal(true)}
          className="p-2 rounded-2xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-400 text-xs font-bold flex items-center gap-1.5 transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset Defaults</span>
        </button>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 rounded-2xl bg-[#FF4E00] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-orange-600/30"
          >
            <CheckCircle2 className="w-4 h-4" /> {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== 10. REAL-TIME LIVE PREVIEW ==================== */}
      <div className="p-4 rounded-3xl bg-neutral-900/90 border border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.15)] space-y-4 relative overflow-hidden">
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Live Real-time Glass Preview</h3>
          </div>
          <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded-full border border-cyan-500/30">
            Interactive
          </span>
        </div>

        <div className="space-y-3 pt-1">
          {/* Glass Player Preview */}
          <div className="space-y-1">
            <span className="text-[10px] text-neutral-400 uppercase font-mono tracking-wider block">Glass Player</span>
            <div
              style={previewPlayerGlass.isGlassActive ? previewPlayerGlass.style : {}}
              className={`p-3 rounded-2xl transition-all ${
                previewPlayerGlass.isGlassActive ? 'liquid-glass-active' : 'bg-neutral-800 border border-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <img
                  src={currentTrack?.coverUrl || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&q=80'}
                  alt="Cover"
                  className="w-10 h-10 rounded-xl object-cover shrink-0 border border-white/20"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-white truncate">{currentTrack?.title || 'Solar Eclipse'}</h4>
                  <p className="text-[10px] text-neutral-400 truncate">{currentTrack?.artist || 'KPlay Stereo Master'}</p>
                </div>
                <div className="flex items-center gap-1.5 text-neutral-300">
                  <Heart className="w-4 h-4 text-[#FF4E00] fill-[#FF4E00]" />
                  <Play className="w-4 h-4 fill-white" />
                  <SkipForward className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Glass Mini Player Preview */}
          <div className="space-y-1">
            <span className="text-[10px] text-neutral-400 uppercase font-mono tracking-wider block">Glass Mini Player</span>
            <div
              style={previewMiniGlass.isGlassActive ? previewMiniGlass.style : {}}
              className={`p-2 rounded-2xl flex items-center justify-between text-xs transition-all ${
                previewMiniGlass.isGlassActive ? 'liquid-glass-active' : 'bg-neutral-800 border border-white/10'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#FF4E00] animate-ping" />
                <span className="font-bold text-white text-[11px]">Mini Player Bar</span>
              </div>
              <span className="text-[10px] text-neutral-400 font-mono">24-Bit PCM</span>
            </div>
          </div>

          {/* Glass Navigation Bar Preview */}
          <div className="space-y-1">
            <span className="text-[10px] text-neutral-400 uppercase font-mono tracking-wider block">Glass Navigation Bar</span>
            <div
              style={previewNavGlass.isGlassActive ? previewNavGlass.style : {}}
              className={`p-1.5 rounded-2xl flex items-center justify-around transition-all ${
                previewNavGlass.isGlassActive ? 'liquid-glass-active' : 'bg-neutral-800 border border-white/10'
              }`}
            >
              <div className="flex items-center gap-1 text-[#FF4E00] font-bold text-[10px]">
                <Home className="w-3.5 h-3.5" /> Home
              </div>
              <div className="flex items-center gap-1 text-neutral-400 text-[10px]">
                <Search className="w-3.5 h-3.5" /> Search
              </div>
              <div className="flex items-center gap-1 text-neutral-400 text-[10px]">
                <Library className="w-3.5 h-3.5" /> Library
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== 1. NAVIGATION BAR STYLE ==================== */}
      <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-white/10">
          <Layout className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">1. Navigation Bar Style</h3>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="text-xs font-bold text-white block">Floating Navigation Bar</span>
            <span className="text-[10px] text-neutral-400">iOS-style floating rounded pill with shadow</span>
          </div>
          <button
            onClick={() => handleToggleChange('floatingNavBar', !settings.floatingNavBar)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
              settings.floatingNavBar ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
            }`}
          >
            <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.floatingNavBar ? 'translate-x-4' : 'translate-x-0.5'}`} />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-white block">Shrink Subtly While Scrolling</span>
            <span className="text-[10px] text-neutral-400">Smooth scale compression during page scroll</span>
          </div>
          <button
            onClick={() => handleToggleChange('shrinkNavBarOnScroll', !settings.shrinkNavBarOnScroll)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
              settings.shrinkNavBarOnScroll ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
            }`}
          >
            <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.shrinkNavBarOnScroll ? 'translate-x-4' : 'translate-x-0.5'}`} />
          </button>
        </div>
      </div>

      {/* ==================== 2. LIQUID GLASS MASTER TOGGLE ==================== */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-purple-950/40 via-neutral-900 to-[#FF4E00]/30 border border-purple-500/30 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-extrabold text-white block">Enable Liquid Glass (Beta)</span>
              <span className="text-[10px] text-purple-200">Activates refraction, blur, and chromatic shader pipeline</span>
            </div>
          </div>
          <button
            onClick={() => handleToggleChange('liquidGlassEnabled', !settings.liquidGlassEnabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors border ${
              settings.liquidGlassEnabled ? 'bg-purple-600 border-purple-400' : 'bg-neutral-800 border-white/10'
            }`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.liquidGlassEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        {!settings.floatingNavBar && (
          <p className="text-[10px] text-amber-300 bg-amber-950/60 p-2 rounded-xl border border-amber-500/30 mt-1">
            ⚠️ Note: “Requires Floating Navigation Bar to be enabled.”
          </p>
        )}
      </div>

      {/* ==================== 8. PRESETS ==================== */}
      <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#FF4E00]" />
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Ready-made Liquid Glass Presets</h3>
          </div>
          <span className="text-[10px] font-mono font-bold text-[#FF4E00] uppercase bg-[#FF4E00]/20 px-2 py-0.5 rounded-full border border-[#FF4E00]/30">
            {settings.liquidGlassPreset}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {[
            { id: 'classic', name: 'Classic Glass', desc: 'Balanced Apple-style blur' },
            { id: 'dark', name: 'Dark Glass', desc: 'Deep subtle twilight tint' },
            { id: 'ultra', name: 'Ultra Glass', desc: 'High vibrancy & chromatic edge' },
            { id: 'amoled', name: 'AMOLED Glass', desc: 'Minimal battery consumption' },
            { id: 'dynamic', name: 'Dynamic Glass', desc: 'Album artwork color glow' }
          ].map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                triggerHaptic(15);
                applyLiquidGlassPreset(preset.id as any);
                showToast(`Applied ${preset.name} preset.`);
              }}
              className={`p-2.5 rounded-2xl border text-left transition-all ${
                settings.liquidGlassPreset === preset.id
                  ? 'bg-gradient-to-tr from-[#FF4E00] to-orange-500 text-white border-orange-300 shadow-lg shadow-orange-600/30'
                  : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
              }`}
            >
              <span className="text-xs font-bold block">{preset.name}</span>
              <span className={`text-[9px] block mt-0.5 ${settings.liquidGlassPreset === preset.id ? 'text-white/80' : 'text-neutral-400'}`}>
                {preset.desc}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ==================== 3. EFFECTS SLIDERS ==================== */}
      <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-white/10">
          <Sliders className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">3. Glass Shader Optical Effects</h3>
        </div>

        {/* Vibrancy */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold text-white">
            <span>Vibrancy (Backdrop Saturation)</span>
            <span className="text-cyan-400 font-mono">{settings.vibrancy}%</span>
          </div>
          <input
            type="range"
            min="100"
            max="250"
            value={settings.vibrancy}
            onChange={(e) => handleSliderChange('vibrancy', parseInt(e.target.value))}
            className="w-full accent-cyan-400 bg-neutral-800 rounded-lg h-2 cursor-pointer"
          />
        </div>

        {/* Blur Radius */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold text-white">
            <span>Blur Radius (Gaussian Blur)</span>
            <span className="text-cyan-400 font-mono">{settings.blurRadius}px</span>
          </div>
          <input
            type="range"
            min="0"
            max="40"
            value={settings.blurRadius}
            onChange={(e) => handleSliderChange('blurRadius', parseInt(e.target.value))}
            className="w-full accent-cyan-400 bg-neutral-800 rounded-lg h-2 cursor-pointer"
          />
        </div>

        {/* Lens Refraction Height */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold text-white">
            <span>Lens Refraction Height</span>
            <span className="text-purple-400 font-mono">{settings.lensRefractionHeight}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.lensRefractionHeight}
            onChange={(e) => handleSliderChange('lensRefractionHeight', parseInt(e.target.value))}
            className="w-full accent-purple-400 bg-neutral-800 rounded-lg h-2 cursor-pointer"
          />
        </div>

        {/* Lens Refraction Amount */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold text-white">
            <span>Lens Refraction Amount</span>
            <span className="text-purple-400 font-mono">{settings.lensRefractionAmount}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.lensRefractionAmount}
            onChange={(e) => handleSliderChange('lensRefractionAmount', parseInt(e.target.value))}
            className="w-full accent-purple-400 bg-neutral-800 rounded-lg h-2 cursor-pointer"
          />
        </div>

        {/* Chromatic Aberration */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold text-white">
            <span>Chromatic Aberration (RGB Edge Dispersion)</span>
            <span className="text-[#FF4E00] font-mono">{settings.chromaticAberration}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.chromaticAberration}
            onChange={(e) => handleSliderChange('chromaticAberration', parseInt(e.target.value))}
            className="w-full accent-[#FF4E00] bg-neutral-800 rounded-lg h-2 cursor-pointer"
          />
        </div>

        {/* Depth Effect */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold text-white">
            <span>Depth Effect (Parallax & Shadow Elevation)</span>
            <span className="text-indigo-400 font-mono">{settings.depthEffect}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.depthEffect}
            onChange={(e) => handleSliderChange('depthEffect', parseInt(e.target.value))}
            className="w-full accent-indigo-400 bg-neutral-800 rounded-lg h-2 cursor-pointer"
          />
        </div>
      </div>

      {/* ==================== 4. APPEARANCE ==================== */}
      <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-white/10">
          <Palette className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">4. Appearance & Surface Color</h3>
        </div>

        {/* Surface Tint Color Picker */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-white block">Surface Tint Color</span>
          <div className="flex items-center gap-2">
            {[
              { color: '#FFFFFF', label: 'Frosted White' },
              { color: '#121212', label: 'Dark Charcoal' },
              { color: '#FF4E00', label: 'Flame Orange' },
              { color: '#A855F7', label: 'Royal Purple' },
              { color: '#06B6D4', label: 'Cyan Glow' },
              { color: '#10B981', label: 'Emerald' },
              { color: '#000000', label: 'Pure Black' }
            ].map((c) => (
              <button
                key={c.color}
                onClick={() => handleSliderChange('surfaceTint', c.color as any)}
                className={`w-7 h-7 rounded-full border border-white/30 flex items-center justify-center transition-all ${
                  settings.surfaceTint === c.color ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: c.color }}
                title={c.label}
              >
                {settings.surfaceTint === c.color && <Check className="w-3.5 h-3.5 text-white mix-blend-difference" />}
              </button>
            ))}
          </div>
        </div>

        {/* Surface Opacity Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold text-white">
            <span>Surface Opacity</span>
            <span className="text-emerald-400 font-mono">{settings.surfaceOpacity}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.surfaceOpacity}
            onChange={(e) => handleSliderChange('surfaceOpacity', parseInt(e.target.value))}
            className="w-full accent-emerald-400 bg-neutral-800 rounded-lg h-2 cursor-pointer"
          />
        </div>

        {/* Glass Text Color */}
        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="text-xs font-bold text-white block">Glass Text Color</span>
            <span className="text-[10px] text-neutral-400">Controls contrast readability on tinted glass</span>
          </div>
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
            {(['white', 'dark', 'accent'] as const).map((txtCol) => (
              <button
                key={txtCol}
                onClick={() => {
                  triggerHaptic(10);
                  updateSetting('glassTextColor', txtCol);
                  if (settings.liquidGlassPreset !== 'custom') {
                    updateSetting('liquidGlassPreset', 'custom');
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                  settings.glassTextColor === txtCol
                    ? 'bg-emerald-500 text-black shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {txtCol}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ==================== 5. PER-COMPONENT GLASS CONTROL ==================== */}
      <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-white/10">
          <Smartphone className="w-4 h-4 text-sky-400" />
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">5. Per-Component Glass Control</h3>
        </div>

        {[
          { key: 'glassMainPlayer', name: 'Main Player', desc: 'Full screen player stage & top bar' },
          { key: 'glassMiniPlayer', name: 'Mini Player', desc: 'Floating bottom track bar' },
          { key: 'glassNavBar', name: 'Navigation Bar', desc: 'Bottom tab navigation bar' },
          { key: 'glassSettingsCards', name: 'Settings Cards', desc: 'Sub-category settings containers' },
          { key: 'glassDialogs', name: 'Dialogs & Popups', desc: 'Modals, EQ, and queue drawers' },
          { key: 'glassLyricsScreen', name: 'Lyrics Screen', desc: 'Full-screen synced lyrics view' },
          { key: 'glassSearchUI', name: 'Search UI', desc: 'Search input & results filter' }
        ].map((comp) => (
          <div key={comp.key} className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-white block">{comp.name}</span>
              <span className="text-[10px] text-neutral-400">{comp.desc}</span>
            </div>
            <button
              onClick={() => handleToggleChange(comp.key as any, !(settings as any)[comp.key])}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                (settings as any)[comp.key] ? 'bg-sky-500 border-sky-300' : 'bg-neutral-800 border-white/10'
              }`}
            >
              <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${(settings as any)[comp.key] ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </button>
          </div>
        ))}
      </div>

      {/* ==================== 6. DYNAMIC GLASS ==================== */}
      <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-white/10">
          <Zap className="w-4 h-4 text-[#FF4E00]" />
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">6. Dynamic Glass Physics</h3>
        </div>

        {/* Dynamic Color */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-white block">Dynamic Color</span>
            <span className="text-[10px] text-neutral-400">Extract accent colors from album artwork</span>
          </div>
          <button
            onClick={() => handleToggleChange('dynamicColor', !settings.dynamicColor)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
              settings.dynamicColor ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
            }`}
          >
            <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.dynamicColor ? 'translate-x-4' : 'translate-x-0.5'}`} />
          </button>
        </div>

        {/* Adaptive Transparency */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-white block">Adaptive Transparency</span>
            <span className="text-[10px] text-neutral-400">Automatically adjust glass opacity depending on background brightness</span>
          </div>
          <button
            onClick={() => handleToggleChange('adaptiveTransparency', !settings.adaptiveTransparency)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
              settings.adaptiveTransparency ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
            }`}
          >
            <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.adaptiveTransparency ? 'translate-x-4' : 'translate-x-0.5'}`} />
          </button>
        </div>

        {/* Depth / Parallax Effect */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-white block">Depth / Parallax Effect</span>
            <span className="text-[10px] text-neutral-400">Subtle movement based on scrolling and UI interaction</span>
          </div>
          <button
            onClick={() => handleToggleChange('depthParallax', !settings.depthParallax)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
              settings.depthParallax ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
            }`}
          >
            <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.depthParallax ? 'translate-x-4' : 'translate-x-0.5'}`} />
          </button>
        </div>
      </div>

      {/* ==================== 7. PERFORMANCE MODE ==================== */}
      <div className="p-4 rounded-3xl bg-neutral-900/80 border border-[#FF4E00]/30 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FF4E00]/20 text-[#FF4E00] border border-[#FF4E00]/30">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-white block">Performance Mode</span>
              <span className="text-[10px] text-neutral-400">Caps blur & refraction for battery saving</span>
            </div>
          </div>
          <button
            onClick={() => handleToggleChange('performanceMode', !settings.performanceMode)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
              settings.performanceMode ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
            }`}
          >
            <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.performanceMode ? 'translate-x-4' : 'translate-x-0.5'}`} />
          </button>
        </div>

        <p className="text-[10px] text-neutral-400 italic pt-1">
          “Reduce visual effects for better performance and battery efficiency.”
        </p>
      </div>

      {/* ==================== 9. RESET TO DEFAULTS CONFIRMATION MODAL ==================== */}
      {showResetConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-xs bg-neutral-900 border border-white/15 rounded-3xl p-5 text-center shadow-2xl space-y-4">
            <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 w-12 h-12 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">Reset Liquid Glass?</h3>
              <p className="text-xs text-neutral-400 mt-1">
                This will reset ALL Liquid Glass (Beta) customization parameters back to original default values.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setShowResetConfirmModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-bold text-neutral-300 hover:bg-white/20 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  triggerHaptic(20);
                  resetLiquidGlassSettings();
                  setShowResetConfirmModal(false);
                  showToast('Liquid Glass reset to default parameters.');
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-500 transition-all shadow-md"
              >
                Reset All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
