import React, { useState } from 'react';
import {
  ChevronLeft,
  Square,
  Circle,
  Sliders,
  Check,
  RotateCcw,
  Sparkles,
  Layers,
  Music,
  Play,
  Search,
  Volume2,
  SlidersHorizontal,
  FileText,
  Zap,
  Info,
  Maximize2
} from 'lucide-react';
import { useSettings, KPlaySettings } from '../context/SettingsContext';
import {
  UiCornerPreset,
  ComponentShapeKey,
  getComponentCornerRadius,
  getCornerStyle
} from '../utils/cornerGeometry';
import { useAudioPlayer } from '../context/AudioContext';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  onBack: () => void;
}

export const UiShapeSettingsScreen: React.FC<Props> = ({ onBack }) => {
  const { settings, updateSetting, resetSettings } = useSettings();
  const { triggerHaptic } = useAudioPlayer();

  const [activeTab, setActiveTab] = useState<'global' | 'custom' | 'components'>('global');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleSelectGlobalPreset = (preset: UiCornerPreset) => {
    triggerHaptic(10);
    updateSetting('cornerPreset', preset);
    showToast(`Global shape changed to: ${preset.toUpperCase()}`);
  };

  const handleComponentOverride = (keyKey: string, preset: UiCornerPreset | 'inherit') => {
    triggerHaptic(10);
    updateSetting(keyKey as keyof KPlaySettings, preset as any);
  };

  // Quick Preset Asymmetric Shapes
  const applyAsymmetricPreset = (tl: number, tr: number, br: number, bl: number, name: string) => {
    triggerHaptic(12);
    updateSetting('cornerPreset', 'custom');
    updateSetting('independentCorners', true);
    updateSetting('topLeftRadiusPx', tl);
    updateSetting('topRightRadiusPx', tr);
    updateSetting('bottomRightRadiusPx', br);
    updateSetting('bottomLeftRadiusPx', bl);
    showToast(`Applied asymmetric shape: ${name}`);
  };

  const globalPresetList: { id: UiCornerPreset; name: string; desc: string; sampleRadius: string }[] = [
    { id: 'pill', name: 'Fully Rounded / Pill', desc: 'Capsule & pill curves for maximum smoothness', sampleRadius: '9999px' },
    { id: 'soft', name: 'Soft Rounded', desc: 'Modern 24dp gentle curves (KPlay default)', sampleRadius: '24px' },
    { id: 'medium', name: 'Medium Rounded', desc: 'Balanced 16dp radius for compact surfaces', sampleRadius: '16px' },
    { id: 'slightly', name: 'Slightly Rounded', desc: 'Subtle 8dp crisp geometry with clean contrast', sampleRadius: '8px' },
    { id: 'square', name: 'Square / Sharp', desc: '0dp sharp industrial architectural edges', sampleRadius: '0px' },
    { id: 'custom', name: 'Custom Radius', desc: 'Manual dp slider & 4-corner independent control', sampleRadius: 'Custom' }
  ];

  const componentsList: { id: ComponentShapeKey; settingKey: keyof KPlaySettings; label: string; desc: string }[] = [
    { id: 'heroCard', settingKey: 'heroCardPreset', label: 'Home / Discovery Hero Card', desc: 'Top featured banner cards on home screen' },
    { id: 'musicCards', settingKey: 'musicCardPreset', label: 'Music Cards & Track Items', desc: 'Library tracks, search items & list rows' },
    { id: 'recentlyPlayed', settingKey: 'recentlyPlayedPreset', label: 'Recently Played Cards', desc: 'Grid items for recent songs & albums' },
    { id: 'player', settingKey: 'playerPreset', label: 'Player & Mini Player Bar', desc: 'Bottom mini player bar & expanded artwork' },
    { id: 'navBar', settingKey: 'navBarPreset', label: 'Bottom Navigation Bar', desc: 'Floating navigation dock' },
    { id: 'buttons', settingKey: 'buttonPreset', label: 'Action Buttons & Badges', desc: 'Play buttons, chips, filter pills & controls' },
    { id: 'dialogs', settingKey: 'dialogPreset', label: 'Dialogs, Popups & Modals', desc: 'Now playing overlay, playlist modals & sheets' },
    { id: 'settingsCards', settingKey: 'settingsCardPreset', label: 'Settings Cards & Panels', desc: 'Configuration groupings and containers' },
    { id: 'lyrics', settingKey: 'lyricsPreset', label: 'Lyrics Containers & Cards', desc: 'FullScreen lyrics overlay & synced cards' },
    { id: 'searchBar', settingKey: 'searchBarPreset', label: 'Search Bars & Inputs', desc: 'Search inputs and text fields' },
    { id: 'eqPanel', settingKey: 'eqPanelPreset', label: 'Equalizer & Visualizers', desc: '3D EQ bands and visualizer control cards' }
  ];

  return (
    <div className="pb-32 space-y-6 animate-fadeIn">
      {/* Top Navigation Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <button
          onClick={() => {
            triggerHaptic(10);
            onBack();
          }}
          className="p-2 rounded-2xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white flex items-center gap-1.5 text-xs font-bold transition-all"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Settings
        </button>
        <div className="text-right">
          <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2 justify-end">
            UI Shape & Geometry
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              LIVE PREVIEW
            </span>
          </h2>
          <p className="text-[11px] text-neutral-400">Global & per-component corner radius customization</p>
        </div>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 rounded-2xl bg-[#FF4E00] text-white text-xs font-bold shadow-lg flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4" /> {toastMessage}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LIVE PREVIEW CONTAINER */}
      <div className="p-4 rounded-3xl bg-neutral-900/90 border border-white/10 backdrop-blur-2xl space-y-4 shadow-2xl relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#FF4E00]" />
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Live Real-Time Shape Preview</h3>
          </div>
          <span className="text-[10px] font-mono text-neutral-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
            Radius: {getComponentCornerRadius(settings, 'heroCard')}
          </span>
        </div>

        {/* Live Preview Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {/* 1. Hero Card Preview */}
          <div
            style={getCornerStyle(settings, 'heroCard')}
            className="p-3 bg-gradient-to-r from-[#FF4E00]/20 via-purple-900/30 to-black border border-white/15 transition-all duration-300 relative overflow-hidden"
          >
            <span className="text-[9px] font-mono text-neutral-400 block mb-1">Hero Card</span>
            <h4 className="text-xs font-bold text-white truncate">KPlay Spatial Audio</h4>
            <div className="mt-2 flex items-center gap-2">
              <button
                style={getCornerStyle(settings, 'buttons')}
                className="px-2.5 py-1 bg-[#FF4E00] text-white text-[10px] font-bold flex items-center gap-1 shadow-md"
              >
                <Play className="w-2.5 h-2.5 fill-white" /> Listen Now
              </button>
            </div>
          </div>

          {/* 2. Track Item Preview */}
          <div
            style={getCornerStyle(settings, 'musicCards')}
            className="p-2.5 bg-white/5 border border-white/10 flex items-center justify-between transition-all duration-300"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div
                style={getCornerStyle(settings, 'musicCards')}
                className="w-9 h-9 bg-neutral-800 border border-white/10 shrink-0 flex items-center justify-center text-[#FF4E00]"
              >
                <Music className="w-4 h-4" />
              </div>
              <div className="truncate">
                <span className="text-xs font-bold text-white block truncate">Midnight Echoes</span>
                <span className="text-[10px] text-neutral-400 block truncate">Solaris • 3:45</span>
              </div>
            </div>
            <button
              style={getCornerStyle(settings, 'buttons')}
              className="p-1.5 bg-white/10 border border-white/15 text-white"
            >
              <Play className="w-3 h-3 fill-white" />
            </button>
          </div>

          {/* 3. Search Bar Preview */}
          <div
            style={getCornerStyle(settings, 'searchBar')}
            className="p-2.5 bg-white/5 border border-white/10 flex items-center gap-2 text-xs text-neutral-400 transition-all duration-300"
          >
            <Search className="w-3.5 h-3.5 text-[#FF4E00]" />
            <span className="truncate">Search tracks, artists, albums...</span>
          </div>

          {/* 4. Mini Player & Nav Bar Preview */}
          <div
            style={getCornerStyle(settings, 'player')}
            className="p-2.5 bg-gradient-to-r from-neutral-900 via-neutral-900 to-purple-950/60 border border-purple-500/30 flex items-center justify-between transition-all duration-300"
          >
            <div className="flex items-center gap-2">
              <div
                style={getCornerStyle(settings, 'buttons')}
                className="p-1.5 bg-[#FF4E00] text-white"
              >
                <Play className="w-3 h-3 fill-white" />
              </div>
              <span className="text-xs font-bold text-white truncate">Mini Player Dock</span>
            </div>
            <span className="text-[10px] font-mono text-purple-300">02:14 / 04:30</span>
          </div>
        </div>
      </div>

      {/* TABS SELECTOR */}
      <div className="flex items-center gap-2 p-1 bg-white/5 border border-white/10 rounded-2xl">
        <button
          onClick={() => {
            triggerHaptic(8);
            setActiveTab('global');
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'global' ? 'bg-[#FF4E00] text-white shadow-md' : 'text-neutral-400 hover:text-white'
          }`}
        >
          1. Global Preset
        </button>
        <button
          onClick={() => {
            triggerHaptic(8);
            setActiveTab('custom');
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'custom' ? 'bg-[#FF4E00] text-white shadow-md' : 'text-neutral-400 hover:text-white'
          }`}
        >
          2. Custom Radius & Corners
        </button>
        <button
          onClick={() => {
            triggerHaptic(8);
            setActiveTab('components');
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'components' ? 'bg-[#FF4E00] text-white shadow-md' : 'text-neutral-400 hover:text-white'
          }`}
        >
          3. Per-Component Override
        </button>
      </div>

      {/* TAB 1: GLOBAL PRESET SELECTION */}
      {activeTab === 'global' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {globalPresetList.map((preset) => {
              const isSelected = settings.cornerPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleSelectGlobalPreset(preset.id)}
                  className={`p-4 rounded-3xl border text-left transition-all relative overflow-hidden flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? 'bg-neutral-900 border-[#FF4E00] shadow-xl shadow-orange-600/10 ring-1 ring-[#FF4E00]'
                      : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-extrabold text-white flex items-center gap-2">
                      {preset.name}
                    </span>
                    {isSelected && (
                      <span className="p-1 rounded-full bg-[#FF4E00] text-white">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>

                  <p className="text-[10px] text-neutral-400 leading-normal">{preset.desc}</p>

                  {/* Visual Sample Box */}
                  <div className="pt-2 flex items-center justify-between border-t border-white/10 w-full">
                    <span className="text-[9px] font-mono text-neutral-500">Sample Curve:</span>
                    <div
                      style={{
                        borderRadius: preset.id === 'pill' ? '9999px' : preset.id === 'soft' ? '24px' : preset.id === 'medium' ? '16px' : preset.id === 'slightly' ? '8px' : preset.id === 'square' ? '0px' : `${settings.customRadiusPx}px`
                      }}
                      className="w-16 h-7 bg-gradient-to-r from-[#FF4E00] to-orange-400 border border-white/30 flex items-center justify-center text-[9px] font-bold text-white"
                    >
                      {preset.sampleRadius}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOM RADIUS & INDEPENDENT CORNERS */}
      {activeTab === 'custom' && (
        <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="text-xs font-extrabold text-white">Custom Radius & Asymmetric Geometry</h3>
              <p className="text-[10px] text-neutral-400">Set precise corner radius values in dp/px</p>
            </div>
            <button
              onClick={() => {
                triggerHaptic(10);
                updateSetting('cornerPreset', 'custom');
                showToast('Switched mode to Custom Radius');
              }}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all border ${
                settings.cornerPreset === 'custom'
                  ? 'bg-[#FF4E00] border-orange-400 text-white'
                  : 'bg-white/5 border-white/10 text-neutral-400'
              }`}
            >
              {settings.cornerPreset === 'custom' ? 'Custom Active' : 'Activate Custom'}
            </button>
          </div>

          {/* Uniform Custom Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Uniform Corner Radius</span>
              <span className="text-xs font-mono font-extrabold text-[#FF4E00]">
                {settings.customRadiusPx ?? 20} dp
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={48}
              step={1}
              value={settings.customRadiusPx ?? 20}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                updateSetting('cornerPreset', 'custom');
                updateSetting('customRadiusPx', val);
              }}
              className="w-full accent-[#FF4E00]"
            />
            <div className="flex justify-between text-[9px] font-mono text-neutral-500">
              <span>0dp (Square)</span>
              <span>24dp (Soft)</span>
              <span>48dp (Max Curve)</span>
            </div>
          </div>

          {/* Independent Corners Toggle */}
          <div className="flex items-center justify-between pt-3 border-t border-white/10">
            <div>
              <span className="text-xs font-bold text-white block">Independent Corner Control (TL, TR, BR, BL)</span>
              <span className="text-[10px] text-neutral-400">Configure distinct radius for each corner independently</span>
            </div>
            <button
              onClick={() => {
                triggerHaptic(10);
                updateSetting('cornerPreset', 'custom');
                updateSetting('independentCorners', !settings.independentCorners);
              }}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors border ${
                settings.independentCorners ? 'bg-[#FF4E00] border-orange-400' : 'bg-neutral-800 border-white/10'
              }`}
            >
              <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.independentCorners ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </button>
          </div>

          {/* 4 Independent Corner Sliders */}
          {settings.independentCorners && (
            <div className="space-y-4 pt-2 bg-white/5 p-3.5 rounded-2xl border border-white/10">
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block">
                Asymmetric Corner Controls
              </span>

              {/* Grid of 4 Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Top-Left */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-neutral-300">Top-Left Corner</span>
                    <span className="font-mono text-[#FF4E00] font-bold">{settings.topLeftRadiusPx ?? 24}dp</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={48}
                    value={settings.topLeftRadiusPx ?? 24}
                    onChange={(e) => updateSetting('topLeftRadiusPx', parseInt(e.target.value, 10))}
                    className="w-full accent-[#FF4E00]"
                  />
                </div>

                {/* Top-Right */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-neutral-300">Top-Right Corner</span>
                    <span className="font-mono text-[#FF4E00] font-bold">{settings.topRightRadiusPx ?? 24}dp</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={48}
                    value={settings.topRightRadiusPx ?? 24}
                    onChange={(e) => updateSetting('topRightRadiusPx', parseInt(e.target.value, 10))}
                    className="w-full accent-[#FF4E00]"
                  />
                </div>

                {/* Bottom-Right */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-neutral-300">Bottom-Right Corner</span>
                    <span className="font-mono text-[#FF4E00] font-bold">{settings.bottomRightRadiusPx ?? 24}dp</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={48}
                    value={settings.bottomRightRadiusPx ?? 24}
                    onChange={(e) => updateSetting('bottomRightRadiusPx', parseInt(e.target.value, 10))}
                    className="w-full accent-[#FF4E00]"
                  />
                </div>

                {/* Bottom-Left */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-neutral-300">Bottom-Left Corner</span>
                    <span className="font-mono text-[#FF4E00] font-bold">{settings.bottomLeftRadiusPx ?? 24}dp</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={48}
                    value={settings.bottomLeftRadiusPx ?? 24}
                    onChange={(e) => updateSetting('bottomLeftRadiusPx', parseInt(e.target.value, 10))}
                    className="w-full accent-[#FF4E00]"
                  />
                </div>
              </div>

              {/* Quick Asymmetric Presets */}
              <div className="pt-2 border-t border-white/10 space-y-2">
                <span className="text-[10px] text-neutral-400 font-bold block">Quick Asymmetric Presets:</span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => applyAsymmetricPreset(32, 4, 32, 4, 'Organic Leaf')}
                    className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-[10px] font-bold"
                  >
                    🍃 Leaf (32/4/32/4)
                  </button>
                  <button
                    onClick={() => applyAsymmetricPreset(28, 28, 4, 28, 'Teardrop')}
                    className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-[10px] font-bold"
                  >
                    💧 Teardrop (28/28/4/28)
                  </button>
                  <button
                    onClick={() => applyAsymmetricPreset(24, 24, 24, 0, 'Chat Bubble')}
                    className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-[10px] font-bold"
                  >
                    💬 Speech Bubble (24/24/24/0)
                  </button>
                  <button
                    onClick={() => applyAsymmetricPreset(0, 32, 0, 32, 'Stadium Slash')}
                    className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-[10px] font-bold"
                  >
                    ⚡ Slash (0/32/0/32)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PER-COMPONENT OVERRIDES */}
      {activeTab === 'components' && (
        <div className="p-4 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl space-y-4">
          <div className="border-b border-white/10 pb-2">
            <h3 className="text-xs font-extrabold text-white">Component Shape Overrides</h3>
            <p className="text-[10px] text-neutral-400">Override corner styles for individual components or inherit global shape</p>
          </div>

          <div className="space-y-3">
            {componentsList.map((comp) => {
              const currentOverride = (settings[comp.settingKey] as UiCornerPreset | 'inherit') || 'inherit';
              return (
                <div
                  key={comp.id}
                  className="p-3 bg-white/5 border border-white/10 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-xs font-bold text-white block">{comp.label}</span>
                    <span className="text-[10px] text-neutral-400 block">{comp.desc}</span>
                  </div>

                  {/* Override Selector Options */}
                  <div className="flex flex-wrap items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 shrink-0">
                    {(['inherit', 'pill', 'soft', 'medium', 'slightly', 'square'] as const).map((p) => (
                      <button
                        key={p}
                        onClick={() => handleComponentOverride(comp.settingKey, p)}
                        className={`px-2 py-1 rounded-lg text-[9px] font-bold capitalize transition-all ${
                          currentOverride === p
                            ? 'bg-[#FF4E00] text-white shadow-sm'
                            : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reset Section */}
      <div className="pt-2 flex justify-end">
        <button
          onClick={() => {
            triggerHaptic(15);
            updateSetting('cornerPreset', 'soft');
            updateSetting('customRadiusPx', 20);
            updateSetting('independentCorners', false);
            updateSetting('topLeftRadiusPx', 24);
            updateSetting('topRightRadiusPx', 24);
            updateSetting('bottomRightRadiusPx', 24);
            updateSetting('bottomLeftRadiusPx', 24);
            componentsList.forEach(c => updateSetting(c.settingKey, 'inherit' as any));
            showToast('Reset all UI corner shapes to default Soft curves');
          }}
          className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 text-neutral-400 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset UI Shapes to Soft Default
        </button>
      </div>
    </div>
  );
};
