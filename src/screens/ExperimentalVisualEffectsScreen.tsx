import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Sparkles, Sliders, Droplets, Image as ImageIcon, MessageSquare, RotateCcw } from 'lucide-react';
import { useSettings, KPlaySettings, DEFAULT_SETTINGS } from '../context/SettingsContext';
import { useAudioPlayer } from '../context/AudioContext';

export const ExperimentalVisualEffectsScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { settings, updateSetting } = useSettings();
  const { triggerHaptic } = useAudioPlayer();

  const handleToggle = (key: keyof KPlaySettings, currentVal: boolean) => {
    triggerHaptic(10);
    updateSetting(key, !currentVal);
  };

  const handleSlider = (key: keyof KPlaySettings, val: number) => {
    updateSetting(key, val);
  };

  const handleSelect = (key: keyof KPlaySettings, val: any) => {
    triggerHaptic(10);
    updateSetting(key, val);
  };

  const handleReset = () => {
    triggerHaptic(15);
    updateSetting('liquidGlassEnabled', DEFAULT_SETTINGS.liquidGlassEnabled);
    updateSetting('blurRadius', DEFAULT_SETTINGS.blurRadius);
    updateSetting('surfaceOpacity', DEFAULT_SETTINGS.surfaceOpacity);
    updateSetting('glassBorderIntensity', DEFAULT_SETTINGS.glassBorderIntensity);
    updateSetting('depthParallax', DEFAULT_SETTINGS.depthParallax);
    updateSetting('glassHighlightIntensity', DEFAULT_SETTINGS.glassHighlightIntensity);

    updateSetting('albumArtAmbientGlow', DEFAULT_SETTINGS.albumArtAmbientGlow);
    updateSetting('dynamicColors', DEFAULT_SETTINGS.dynamicColors);
    updateSetting('glowIntensityLevel', DEFAULT_SETTINGS.glowIntensityLevel);
    updateSetting('glowAnimationSpeed', DEFAULT_SETTINGS.glowAnimationSpeed);
    updateSetting('playerBackgroundStyle', DEFAULT_SETTINGS.playerBackgroundStyle);
    updateSetting('playerBackgroundAnimation', DEFAULT_SETTINGS.playerBackgroundAnimation);

    updateSetting('animatedLyrics', DEFAULT_SETTINGS.animatedLyrics);
    updateSetting('lyricsWordByWord', DEFAULT_SETTINGS.lyricsWordByWord);
    updateSetting('lyricsGlowEffect', DEFAULT_SETTINGS.lyricsGlowEffect);
    updateSetting('lyricsBgBlur', DEFAULT_SETTINGS.lyricsBgBlur);
    updateSetting('lyricsBlurIntensity', DEFAULT_SETTINGS.lyricsBlurIntensity);
    updateSetting('lyricsAnimationSpeed', DEFAULT_SETTINGS.lyricsAnimationSpeed);
    updateSetting('autoScrollLyrics', DEFAULT_SETTINGS.autoScrollLyrics);

    updateSetting('visualizerType', DEFAULT_SETTINGS.visualizerType);
    updateSetting('visualizerIntensity', DEFAULT_SETTINGS.visualizerIntensity);
    updateSetting('visualizerSensitivity', DEFAULT_SETTINGS.visualizerSensitivity);
    updateSetting('visualizerAnimationSpeed', DEFAULT_SETTINGS.visualizerAnimationSpeed);

    updateSetting('hapticMasterEnabled', DEFAULT_SETTINGS.hapticMasterEnabled);
    updateSetting('hapticIntensity', DEFAULT_SETTINGS.hapticIntensity);
    updateSetting('hapticPlaybackControls', DEFAULT_SETTINGS.hapticPlaybackControls);
    updateSetting('hapticSeekSliders', DEFAULT_SETTINGS.hapticSeekSliders);
    updateSetting('hapticUiNavigation', DEFAULT_SETTINGS.hapticUiNavigation);
    updateSetting('hapticLyricsGestures', DEFAULT_SETTINGS.hapticLyricsGestures);

    updateSetting('cornerPreset', DEFAULT_SETTINGS.cornerPreset);
    updateSetting('customRadiusPx', DEFAULT_SETTINGS.customRadiusPx);

    updateSetting('uiAnimations', DEFAULT_SETTINGS.uiAnimations);
    updateSetting('animationIntensity', DEFAULT_SETTINGS.animationIntensity);
    updateSetting('reduceMotion', DEFAULT_SETTINGS.reduceMotion);
    updateSetting('pageTransitionStyle', DEFAULT_SETTINGS.pageTransitionStyle);
    updateSetting('microInteractionIntensity', DEFAULT_SETTINGS.microInteractionIntensity);
  };

  const getBlurStyle = () => {
    if (!settings.liquidGlassEnabled) return {};
    return {
      backdropFilter: `blur(${settings.blurRadius}px)`,
      WebkitBackdropFilter: `blur(${settings.blurRadius}px)`,
      backgroundColor: `rgba(0,0,0,${settings.surfaceOpacity / 100})`,
      border: `1px solid rgba(255,255,255,${settings.glassBorderIntensity / 200})`,
      boxShadow: `inset 0 1px 0 rgba(255,255,255,${settings.glassHighlightIntensity / 200})`,
      borderRadius: settings.cornerPreset === 'custom' ? `${settings.customRadiusPx}px` : 
                     settings.cornerPreset === 'pill' ? '9999px' :
                     settings.cornerPreset === 'square' ? '0px' :
                     settings.cornerPreset === 'fully_rounded' ? '32px' :
                     settings.cornerPreset === 'soft' ? '24px' :
                     settings.cornerPreset === 'medium' ? '16px' : '8px'
    };
  };

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-y-auto overflow-x-hidden pb-28 animate-slideUp">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-white/10 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => { triggerHaptic(10); onBack(); }}
            className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-500" />
              Experimental Effects
            </h2>
            <p className="text-[10px] text-neutral-400">Visual tuning & interactions</p>
          </div>
        </div>
        <button
          onClick={handleReset}
          className="p-2 rounded-full bg-white/5 border border-white/10 hover:border-white/20 text-neutral-400 hover:text-white transition-all text-xs flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="p-4 space-y-6">
        {/* LIVE PREVIEW PANEL */}
        <div className="relative w-full h-40 rounded-3xl overflow-hidden flex items-center justify-center bg-neutral-900 border border-white/10">
          {/* Mock background based on settings */}
          <div className="absolute inset-0 transition-all duration-700" style={{
            background: settings.playerBackgroundStyle === 'ambient_gradient' ? 'linear-gradient(45deg, #FF4E00, #4A00E0)' :
                        settings.playerBackgroundStyle === 'pure_amoled' ? '#000000' :
                        settings.playerBackgroundStyle === 'frosted_glass' ? '#111111' :
                        'radial-gradient(circle at 50% 50%, #FF4E00 0%, #000 70%)',
            opacity: settings.playerBackgroundStyle === 'dynamic_album_art' ? (settings.glowIntensityLevel === 'low' ? 0.3 : settings.glowIntensityLevel === 'high' ? 1 : 0.6) : 1,
            animation: settings.playerBackgroundAnimation ? `pulse ${20 / settings.glowAnimationSpeed}s infinite alternate` : 'none'
          }} />
          
          <div className="relative z-10 w-4/5 h-2/3 flex items-center justify-center bg-neutral-800" style={getBlurStyle()}>
            <div className="flex flex-col items-center gap-2">
              <motion.div 
                animate={{ scale: settings.uiAnimations ? [1, 1.05, 1] : 1 }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-purple-500 shadow-lg"
                style={{
                  boxShadow: settings.albumArtAmbientGlow ? `0 0 ${settings.glowIntensityLevel === 'high' ? '30px' : '15px'} rgba(255, 78, 0, 0.5)` : 'none'
                }}
              />
              <div className="flex gap-1" style={{ opacity: settings.lyricsWordByWord ? 1 : 0.5 }}>
                <span className={`text-xs font-bold ${settings.lyricsGlowEffect ? 'text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]' : 'text-white'}`}>Live</span>
                <span className={`text-xs font-bold text-white/50`} style={{ filter: settings.lyricsBgBlur ? `blur(${settings.lyricsBlurIntensity / 20}px)` : 'none' }}>Preview</span>
              </div>
            </div>
          </div>
        </div>
        
        <p className="text-[10px] text-neutral-500 text-center uppercase tracking-widest font-bold">
          Experimental effects may affect performance or battery usage on some devices.
        </p>

        {/* 1. GLASS EFFECTS */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[#FF4E00] uppercase tracking-wider flex items-center gap-2">
            <Droplets className="w-3.5 h-3.5" /> 1. Glass Effects
          </h3>
          <div className="p-4 rounded-2xl bg-neutral-900 border border-white/5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white">Master Glass Effects</span>
              <button
                onClick={() => handleToggle('liquidGlassEnabled', settings.liquidGlassEnabled)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.liquidGlassEnabled ? 'bg-[#FF4E00]' : 'bg-neutral-700'}`}
              >
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.liquidGlassEnabled ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>
            
            <div className="space-y-2 opacity-80">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Blur Intensity</span>
                <span>{settings.blurRadius}px</span>
              </div>
              <input type="range" min="0" max="40" value={settings.blurRadius} onChange={(e) => handleSlider('blurRadius', Number(e.target.value))} className="w-full accent-[#FF4E00]" disabled={!settings.liquidGlassEnabled} />
            </div>

            <div className="space-y-2 opacity-80">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Opacity</span>
                <span>{settings.surfaceOpacity}%</span>
              </div>
              <input type="range" min="0" max="100" value={settings.surfaceOpacity} onChange={(e) => handleSlider('surfaceOpacity', Number(e.target.value))} className="w-full accent-[#FF4E00]" disabled={!settings.liquidGlassEnabled} />
            </div>

            <div className="space-y-2 opacity-80">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Border Intensity</span>
                <span>{settings.glassBorderIntensity}%</span>
              </div>
              <input type="range" min="0" max="100" value={settings.glassBorderIntensity} onChange={(e) => handleSlider('glassBorderIntensity', Number(e.target.value))} className="w-full accent-[#FF4E00]" disabled={!settings.liquidGlassEnabled} />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">Depth / Refraction</span>
              <button onClick={() => handleToggle('depthParallax', settings.depthParallax)} disabled={!settings.liquidGlassEnabled} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.depthParallax ? 'bg-orange-500' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.depthParallax ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="space-y-2 opacity-80">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Highlight Reflection</span>
                <span>{settings.glassHighlightIntensity}%</span>
              </div>
              <input type="range" min="0" max="100" value={settings.glassHighlightIntensity} onChange={(e) => handleSlider('glassHighlightIntensity', Number(e.target.value))} className="w-full accent-[#FF4E00]" disabled={!settings.liquidGlassEnabled} />
            </div>
          </div>
        </div>

        {/* 2. PLAYER VISUALS */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[#FF4E00] uppercase tracking-wider flex items-center gap-2">
            <ImageIcon className="w-3.5 h-3.5" /> 2. Player Visuals
          </h3>
          <div className="p-4 rounded-2xl bg-neutral-900 border border-white/5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white">Animated Player Glow</span>
              <button onClick={() => handleToggle('albumArtAmbientGlow', settings.albumArtAmbientGlow)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.albumArtAmbientGlow ? 'bg-[#FF4E00]' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.albumArtAmbientGlow ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white">Dynamic Colors</span>
              <button onClick={() => handleToggle('dynamicColors', settings.dynamicColors)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.dynamicColors ? 'bg-[#FF4E00]' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.dynamicColors ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs text-neutral-400">Glow Intensity</span>
              <div className="flex bg-black rounded-lg overflow-hidden border border-white/10">
                {(['low', 'medium', 'high'] as const).map(lvl => (
                  <button key={lvl} onClick={() => handleSelect('glowIntensityLevel', lvl)} className={`flex-1 py-1.5 text-xs font-bold capitalize ${settings.glowIntensityLevel === lvl ? 'bg-[#FF4E00] text-white' : 'text-neutral-500 hover:text-white'}`}>
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 opacity-80">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Glow Animation Speed</span>
                <span>{settings.glowAnimationSpeed}x</span>
              </div>
              <input type="range" min="1" max="10" value={settings.glowAnimationSpeed} onChange={(e) => handleSlider('glowAnimationSpeed', Number(e.target.value))} className="w-full accent-[#FF4E00]" disabled={!settings.albumArtAmbientGlow} />
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs text-neutral-400">Player Background Style</span>
              <select 
                value={settings.playerBackgroundStyle}
                onChange={(e) => handleSelect('playerBackgroundStyle', e.target.value)}
                className="w-full p-2.5 rounded-xl bg-black border border-white/10 text-white text-sm"
              >
                <option value="dynamic_album_art">Dynamic Album Art</option>
                <option value="ambient_gradient">Ambient Gradient</option>
                <option value="pure_amoled">Pure AMOLED</option>
                <option value="frosted_glass">Frosted Glass</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white">Player Bg Animation</span>
              <button onClick={() => handleToggle('playerBackgroundAnimation', settings.playerBackgroundAnimation)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.playerBackgroundAnimation ? 'bg-[#FF4E00]' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.playerBackgroundAnimation ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* 3. LYRICS EFFECTS */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[#FF4E00] uppercase tracking-wider flex items-center gap-2">
            <MessageSquare className="w-3.5 h-3.5" /> 3. Lyrics Effects
          </h3>
          <div className="p-4 rounded-2xl bg-neutral-900 border border-white/5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white">Lyrics Animation</span>
              <button onClick={() => handleToggle('animatedLyrics', settings.animatedLyrics)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.animatedLyrics ? 'bg-[#FF4E00]' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.animatedLyrics ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">Word-by-word animation</span>
              <button onClick={() => handleToggle('lyricsWordByWord', settings.lyricsWordByWord)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.lyricsWordByWord ? 'bg-orange-500' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.lyricsWordByWord ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">Active lyric glow</span>
              <button onClick={() => handleToggle('lyricsGlowEffect', settings.lyricsGlowEffect)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.lyricsGlowEffect ? 'bg-orange-500' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.lyricsGlowEffect ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">Inactive lyric blur</span>
              <button onClick={() => handleToggle('lyricsBgBlur', settings.lyricsBgBlur)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.lyricsBgBlur ? 'bg-orange-500' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.lyricsBgBlur ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="space-y-2 opacity-80">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Blur Intensity</span>
                <span>{settings.lyricsBlurIntensity}%</span>
              </div>
              <input type="range" min="0" max="100" value={settings.lyricsBlurIntensity} onChange={(e) => handleSlider('lyricsBlurIntensity', Number(e.target.value))} className="w-full accent-[#FF4E00]" disabled={!settings.lyricsBgBlur} />
            </div>

            <div className="space-y-2 opacity-80">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Animation Speed</span>
                <span>{settings.lyricsAnimationSpeed}x</span>
              </div>
              <input type="range" min="1" max="10" value={settings.lyricsAnimationSpeed} onChange={(e) => handleSlider('lyricsAnimationSpeed', Number(e.target.value))} className="w-full accent-[#FF4E00]" disabled={!settings.animatedLyrics} />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">Auto-scroll</span>
              <button onClick={() => handleToggle('autoScrollLyrics', settings.autoScrollLyrics)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.autoScrollLyrics ? 'bg-orange-500' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.autoScrollLyrics ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* 4. VISUALIZER */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[#FF4E00] uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5" /> 4. Visualizer
          </h3>
          <div className="p-4 rounded-2xl bg-neutral-900 border border-white/5 space-y-4">
            <div className="flex flex-col gap-2">
              <span className="text-xs text-neutral-400">Visualizer Style</span>
              <select 
                value={settings.visualizerType}
                onChange={(e) => handleSelect('visualizerType', e.target.value)}
                className="w-full p-2.5 rounded-xl bg-black border border-white/10 text-white text-sm"
              >
                <option value="off">Off</option>
                <option value="3d_waveform">Waveform</option>
                <option value="bands_spectrum">Bars</option>
                <option value="circular">Circular</option>
                <option value="minimal">Minimal</option>
              </select>
            </div>

            <div className="space-y-2 opacity-80">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Intensity</span>
                <span>{settings.visualizerIntensity}%</span>
              </div>
              <input type="range" min="0" max="100" value={settings.visualizerIntensity} onChange={(e) => handleSlider('visualizerIntensity', Number(e.target.value))} className="w-full accent-[#FF4E00]" disabled={settings.visualizerType === 'off'} />
            </div>

            <div className="space-y-2 opacity-80">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Sensitivity</span>
                <span>{settings.visualizerSensitivity}%</span>
              </div>
              <input type="range" min="0" max="100" value={settings.visualizerSensitivity} onChange={(e) => handleSlider('visualizerSensitivity', Number(e.target.value))} className="w-full accent-[#FF4E00]" disabled={settings.visualizerType === 'off'} />
            </div>
            
            <div className="space-y-2 opacity-80">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Animation Speed</span>
                <span>{settings.visualizerAnimationSpeed}x</span>
              </div>
              <input type="range" min="1" max="10" value={settings.visualizerAnimationSpeed} onChange={(e) => handleSlider('visualizerAnimationSpeed', Number(e.target.value))} className="w-full accent-[#FF4E00]" disabled={settings.visualizerType === 'off'} />
            </div>
          </div>
        </div>

        {/* 5. HAPTIC FEEDBACK */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[#FF4E00] uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" /> 5. Haptic Feedback
          </h3>
          <div className="p-4 rounded-2xl bg-neutral-900 border border-white/5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white">Master Haptic Feedback</span>
              <button onClick={() => handleToggle('hapticMasterEnabled', settings.hapticMasterEnabled)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.hapticMasterEnabled ? 'bg-[#FF4E00]' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.hapticMasterEnabled ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs text-neutral-400">Haptic Intensity</span>
              <div className="flex bg-black rounded-lg overflow-hidden border border-white/10">
                {(['light', 'medium', 'strong'] as const).map(lvl => (
                  <button key={lvl} onClick={() => handleSelect('hapticIntensity', lvl)} disabled={!settings.hapticMasterEnabled} className={`flex-1 py-1.5 text-xs font-bold capitalize ${settings.hapticIntensity === lvl ? 'bg-[#FF4E00] text-white' : 'text-neutral-500 hover:text-white'} disabled:opacity-50`}>
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">Buttons</span>
              <button onClick={() => handleToggle('hapticPlaybackControls', settings.hapticPlaybackControls)} disabled={!settings.hapticMasterEnabled} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.hapticPlaybackControls ? 'bg-orange-500' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.hapticPlaybackControls ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">Sliders</span>
              <button onClick={() => handleToggle('hapticSeekSliders', settings.hapticSeekSliders)} disabled={!settings.hapticMasterEnabled} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.hapticSeekSliders ? 'bg-orange-500' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.hapticSeekSliders ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">Navigation</span>
              <button onClick={() => handleToggle('hapticUiNavigation', settings.hapticUiNavigation)} disabled={!settings.hapticMasterEnabled} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.hapticUiNavigation ? 'bg-orange-500' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.hapticUiNavigation ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">Lyrics interaction</span>
              <button onClick={() => handleToggle('hapticLyricsGestures', settings.hapticLyricsGestures)} disabled={!settings.hapticMasterEnabled} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.hapticLyricsGestures ? 'bg-orange-500' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.hapticLyricsGestures ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* 6. SHAPE / CORNER CUSTOMIZATION */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[#FF4E00] uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5" /> 6. Shape & Corner Customization
          </h3>
          <div className="p-4 rounded-2xl bg-neutral-900 border border-white/5 space-y-4">
            <div className="flex flex-col gap-2">
              <span className="text-xs text-neutral-400">Global Corner Style</span>
              <select 
                value={settings.cornerPreset}
                onChange={(e) => handleSelect('cornerPreset', e.target.value)}
                className="w-full p-2.5 rounded-xl bg-black border border-white/10 text-white text-sm"
              >
                <option value="pill">Pill</option>
                <option value="fully_rounded">Fully Rounded</option>
                <option value="soft">Soft Rounded</option>
                <option value="medium">Medium Rounded</option>
                <option value="slightly_rounded">Slightly Rounded</option>
                <option value="square">Square</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            {settings.cornerPreset === 'custom' && (
              <div className="space-y-2 opacity-80">
                <div className="flex justify-between text-xs text-neutral-400">
                  <span>Custom Corner Radius</span>
                  <span>{settings.customRadiusPx}px</span>
                </div>
                <input type="range" min="0" max="64" value={settings.customRadiusPx} onChange={(e) => handleSlider('customRadiusPx', Number(e.target.value))} className="w-full accent-[#FF4E00]" />
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">Independent corners</span>
              <button onClick={() => handleToggle('independentCorners', settings.independentCorners)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.independentCorners ? 'bg-orange-500' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.independentCorners ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            {settings.independentCorners && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-neutral-400">Top-left</span>
                  <input type="range" min="0" max="64" value={settings.topLeftRadiusPx} onChange={(e) => handleSlider('topLeftRadiusPx', Number(e.target.value))} className="w-full accent-[#FF4E00]" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-neutral-400">Top-right</span>
                  <input type="range" min="0" max="64" value={settings.topRightRadiusPx} onChange={(e) => handleSlider('topRightRadiusPx', Number(e.target.value))} className="w-full accent-[#FF4E00]" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-neutral-400">Bottom-left</span>
                  <input type="range" min="0" max="64" value={settings.bottomLeftRadiusPx} onChange={(e) => handleSlider('bottomLeftRadiusPx', Number(e.target.value))} className="w-full accent-[#FF4E00]" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-neutral-400">Bottom-right</span>
                  <input type="range" min="0" max="64" value={settings.bottomRightRadiusPx} onChange={(e) => handleSlider('bottomRightRadiusPx', Number(e.target.value))} className="w-full accent-[#FF4E00]" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 7. ANIMATION */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[#FF4E00] uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" /> 7. Animation
          </h3>
          <div className="p-4 rounded-2xl bg-neutral-900 border border-white/5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white">Master Animations</span>
              <button onClick={() => handleToggle('uiAnimations', settings.uiAnimations)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.uiAnimations ? 'bg-[#FF4E00]' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.uiAnimations ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs text-neutral-400">Animation Intensity</span>
              <div className="flex bg-black rounded-lg overflow-hidden border border-white/10">
                {(['subtle', 'normal', 'expressive'] as const).map(lvl => (
                  <button key={lvl} onClick={() => handleSelect('animationIntensity', lvl)} disabled={!settings.uiAnimations} className={`flex-1 py-1.5 text-xs font-bold capitalize ${settings.animationIntensity === lvl ? 'bg-[#FF4E00] text-white' : 'text-neutral-500 hover:text-white'} disabled:opacity-50`}>
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">Reduce Motion</span>
              <button onClick={() => handleToggle('reduceMotion', settings.reduceMotion)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.reduceMotion ? 'bg-orange-500' : 'bg-neutral-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.reduceMotion ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs text-neutral-400">Page Transition Style</span>
              <select 
                value={settings.pageTransitionStyle}
                onChange={(e) => handleSelect('pageTransitionStyle', e.target.value)}
                disabled={!settings.uiAnimations}
                className="w-full p-2.5 rounded-xl bg-black border border-white/10 text-white text-sm disabled:opacity-50"
              >
                <option value="fade">Fade</option>
                <option value="slide">Slide</option>
                <option value="zoom">Zoom</option>
                <option value="none">None</option>
              </select>
            </div>

            <div className="space-y-2 opacity-80">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Micro-interaction Intensity</span>
                <span>{settings.microInteractionIntensity}%</span>
              </div>
              <input type="range" min="0" max="100" value={settings.microInteractionIntensity} onChange={(e) => handleSlider('microInteractionIntensity', Number(e.target.value))} className="w-full accent-[#FF4E00]" disabled={!settings.uiAnimations} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
