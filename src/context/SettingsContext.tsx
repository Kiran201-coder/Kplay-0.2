import React, { createContext, useContext, useState, useEffect } from 'react';
import { UiCornerPreset, applyCornerGeometryCSSVariables } from '../utils/cornerGeometry';

export interface KPlaySettings {
  // 1. APPEARANCE
  theme: 'amoled' | 'dark' | 'system';
  accentColor: 'orange' | 'purple' | 'cyan' | 'emerald';
  dynamicColors: boolean;
  appAppearance: 'glassmorphism' | 'flat' | 'neumorphic';
  uiAnimations: boolean;
  reduceMotion: boolean;
  blurGlassEffects: boolean;
  bgParticleEffects: boolean;
  albumArtAmbientGlow: boolean;
  animatedAmbientBackground: boolean;

  // UI CORNER SHAPES & GEOMETRY
  cornerPreset: UiCornerPreset;
  customRadiusPx: number;
  independentCorners: boolean;
  topLeftRadiusPx: number;
  topRightRadiusPx: number;
  bottomRightRadiusPx: number;
  bottomLeftRadiusPx: number;

  // Component Specific Corner Presets ('inherit' or specific preset)
  heroCardPreset: UiCornerPreset | 'inherit';
  musicCardPreset: UiCornerPreset | 'inherit';
  recentlyPlayedPreset: UiCornerPreset | 'inherit';
  playerPreset: UiCornerPreset | 'inherit';
  navBarPreset: UiCornerPreset | 'inherit';
  buttonPreset: UiCornerPreset | 'inherit';
  dialogPreset: UiCornerPreset | 'inherit';
  settingsCardPreset: UiCornerPreset | 'inherit';
  lyricsPreset: UiCornerPreset | 'inherit';
  searchBarPreset: UiCornerPreset | 'inherit';
  eqPanelPreset: UiCornerPreset | 'inherit';

  // LIQUID GLASS (BETA) & NAVIGATION BAR
  floatingNavBar: boolean;
  shrinkNavBarOnScroll: boolean;
  liquidGlassEnabled: boolean;
  vibrancy: number; // 100 - 250%
  blurRadius: number; // 0 - 40px
  lensRefractionHeight: number; // 0 - 100%
  lensRefractionAmount: number; // 0 - 100%
  chromaticAberration: number; // 0 - 100%
  depthEffect: number; // 0 - 100%
  surfaceTint: string; // Hex color
  surfaceOpacity: number; // 0 - 100%
  glassTextColor: 'white' | 'dark' | 'accent';
  
  // Per-component toggles
  glassMainPlayer: boolean;
  glassMiniPlayer: boolean;
  glassNavBar: boolean;
  glassSettingsCards: boolean;
  glassDialogs: boolean;
  glassLyricsScreen: boolean;
  glassSearchUI: boolean;

  // Dynamic Glass
  dynamicColor: boolean;
  adaptiveTransparency: boolean;
  depthParallax: boolean;

  // Performance Mode & Preset
  performanceMode: boolean;
  liquidGlassPreset: 'classic' | 'dark' | 'ultra' | 'amoled' | 'dynamic' | 'custom';

  // 2. PLAYBACK
  gaplessPlayback: boolean;
  crossfadeDurationSec: number;
  replayGainLoudness: boolean;
  rememberPosition: boolean;
  autoplayNext: boolean;
  resumePlaybackOnLaunch: boolean;
  playbackSpeed: number;
  pauseOnHeadphoneDisconnect: boolean;
  audioFocusBehavior: 'pause' | 'ducking' | 'ignore';

  // 3. AUDIO
  equalizerEnabled: boolean;
  bassBoostLevel: number;
  vocalBoostLevel: number;
  audioQuality: string;
  volumeNormalization: boolean;
  visualizerType: '3d_waveform' | 'bands_spectrum' | 'vinyl_spin' | 'off';

  // 4. LYRICS
  showLyrics: boolean;
  autoScrollLyrics: boolean;
  animatedLyrics: boolean;
  lyricsCenterText: boolean;
  viviFluidAnimation: boolean;
  lyricsGlowEffect: boolean;
  lyricsBlurMode: 'apple_music' | 'standard' | 'off';
  lyricsFontSize: 'small' | 'medium' | 'large' | 'xlarge';
  lyricsLineSpacing: 'tight' | 'normal' | 'relaxed' | 'loose';
  lyricsClickToSeek: boolean;
  lyricsAnimationStyle: 'smooth_flow' | 'karaoke_jump' | 'fade_in';
  lyricsTranslationBeta: boolean;
  lyricsBgBlur: boolean;
  lyricsTimingOffsetMs: number;

  // 5. LIBRARY
  showRecentlyPlayed: boolean;
  showFavorites: boolean;
  showMostPlayed: boolean;
  showRecentlyAdded: boolean;
  trackSortBy: 'title' | 'artist' | 'addedAt' | 'playsCount';
  hideUnavailableTracks: boolean;
  artworkSource: 'id3' | 'cloud' | 'folder';

  // 6. NOTIFICATIONS & ANDROID
  mediaNotification: boolean;
  lockscreenControls: boolean;
  notificationArtwork: boolean;
  prevNextQuickButtons: boolean;
  bluetoothHeadsetControls: boolean;
  backgroundPlaybackService: boolean;
  androidMediaSession: boolean;
  audioFocusManagement: boolean;

  // 7. AI & SMART
  masterAiEnabled: boolean;
  aiSmartMix: boolean;
  smartQueueAutoFlow: boolean;
  personalizedRecommendations: boolean;
  moodBasedMixes: boolean;
  aiRadioExperimental: boolean;

  // 8. PRIVACY
  strictLocalOnlyMode: boolean;

  // 9. HAPTIC FEEDBACK SYSTEM
  hapticMasterEnabled: boolean;
  hapticIntensity: 'light' | 'medium' | 'strong';
  hapticPlaybackControls: boolean;
  hapticUiNavigation: boolean;
  hapticSeekSliders: boolean;
  hapticLyricsGestures: boolean;
  hapticLongPressError: boolean;
  // 10. EXPERIMENTAL VISUAL EFFECTS
  glassBorderIntensity: number; // 0 - 100
  glassHighlightIntensity: number; // 0 - 100
  glowIntensityLevel: 'low' | 'medium' | 'high';
  glowAnimationSpeed: number; // 1 - 10
  playerBackgroundStyle: 'dynamic_album_art' | 'ambient_gradient' | 'pure_amoled' | 'frosted_glass';
  playerBackgroundAnimation: boolean;
  lyricsWordByWord: boolean;
  lyricsBlurIntensity: number; // 0 - 100
  lyricsAnimationSpeed: number; // 1 - 10
  visualizerIntensity: number; // 0 - 100
  visualizerSensitivity: number; // 0 - 100
  visualizerAnimationSpeed: number; // 1 - 10
  animationIntensity: 'subtle' | 'normal' | 'expressive';
  pageTransitionStyle: 'fade' | 'slide' | 'zoom' | 'none';
  microInteractionIntensity: number; // 0 - 100
}

export const DEFAULT_SETTINGS: KPlaySettings = {
  // 1. APPEARANCE
  theme: 'amoled',
  accentColor: 'orange',
  dynamicColors: true,
  appAppearance: 'glassmorphism',
  uiAnimations: true,
  reduceMotion: false,
  blurGlassEffects: true,
  bgParticleEffects: true,
  albumArtAmbientGlow: true,
  animatedAmbientBackground: true,

  // UI CORNER SHAPES & GEOMETRY
  cornerPreset: 'soft',
  customRadiusPx: 20,
  independentCorners: false,
  topLeftRadiusPx: 24,
  topRightRadiusPx: 24,
  bottomRightRadiusPx: 24,
  bottomLeftRadiusPx: 24,

  heroCardPreset: 'inherit',
  musicCardPreset: 'inherit',
  recentlyPlayedPreset: 'inherit',
  playerPreset: 'inherit',
  navBarPreset: 'inherit',
  buttonPreset: 'inherit',
  dialogPreset: 'inherit',
  settingsCardPreset: 'inherit',
  lyricsPreset: 'inherit',
  searchBarPreset: 'inherit',
  eqPanelPreset: 'inherit',

  // LIQUID GLASS (BETA)
  floatingNavBar: true,
  shrinkNavBarOnScroll: true,
  liquidGlassEnabled: true,
  vibrancy: 160,
  blurRadius: 20,
  lensRefractionHeight: 50,
  lensRefractionAmount: 50,
  chromaticAberration: 30,
  depthEffect: 50,
  surfaceTint: '#FFFFFF',
  surfaceOpacity: 10,
  glassTextColor: 'white',

  glassMainPlayer: true,
  glassMiniPlayer: true,
  glassNavBar: true,
  glassSettingsCards: true,
  glassDialogs: true,
  glassLyricsScreen: true,
  glassSearchUI: true,

  dynamicColor: true,
  adaptiveTransparency: true,
  depthParallax: true,

  performanceMode: false,
  liquidGlassPreset: 'classic',

  // 2. PLAYBACK
  gaplessPlayback: true,
  crossfadeDurationSec: 3,
  replayGainLoudness: true,
  rememberPosition: true,
  autoplayNext: true,
  resumePlaybackOnLaunch: true,
  playbackSpeed: 1.0,
  pauseOnHeadphoneDisconnect: true,
  audioFocusBehavior: 'pause',

  // 3. AUDIO
  equalizerEnabled: true,
  bassBoostLevel: 60,
  vocalBoostLevel: 30,
  audioQuality: 'High (320kbps / 48kHz)',
  volumeNormalization: true,
  visualizerType: '3d_waveform',

  // 4. LYRICS
  showLyrics: true,
  autoScrollLyrics: true,
  animatedLyrics: true,
  lyricsCenterText: true,
  viviFluidAnimation: true,
  lyricsGlowEffect: true,
  lyricsBlurMode: 'apple_music',
  lyricsFontSize: 'medium',
  lyricsLineSpacing: 'normal',
  lyricsClickToSeek: true,
  lyricsAnimationStyle: 'smooth_flow',
  lyricsTranslationBeta: false,
  lyricsBgBlur: true,
  lyricsTimingOffsetMs: 0,

  // 5. LIBRARY
  showRecentlyPlayed: true,
  showFavorites: true,
  showMostPlayed: true,
  showRecentlyAdded: true,
  trackSortBy: 'title',
  hideUnavailableTracks: true,
  artworkSource: 'id3',

  // 6. NOTIFICATIONS & ANDROID
  mediaNotification: true,
  lockscreenControls: true,
  notificationArtwork: true,
  prevNextQuickButtons: true,
  bluetoothHeadsetControls: true,
  backgroundPlaybackService: true,
  androidMediaSession: true,
  audioFocusManagement: true,

  // 7. AI & SMART
  masterAiEnabled: true,
  aiSmartMix: true,
  smartQueueAutoFlow: true,
  personalizedRecommendations: true,
  moodBasedMixes: true,
  aiRadioExperimental: false,

  // 8. PRIVACY
  strictLocalOnlyMode: true,

  // 9. HAPTIC FEEDBACK SYSTEM
  hapticMasterEnabled: true,
  hapticIntensity: 'medium',
  hapticPlaybackControls: true,
  hapticUiNavigation: true,
  hapticSeekSliders: true,
  hapticLyricsGestures: true,
  hapticLongPressError: true,

  // 10. EXPERIMENTAL VISUAL EFFECTS
  glassBorderIntensity: 30,
  glassHighlightIntensity: 20,
  glowIntensityLevel: 'medium',
  glowAnimationSpeed: 5,
  playerBackgroundStyle: 'dynamic_album_art',
  playerBackgroundAnimation: true,
  lyricsWordByWord: true,
  lyricsBlurIntensity: 50,
  lyricsAnimationSpeed: 5,
  visualizerIntensity: 50,
  visualizerSensitivity: 50,
  visualizerAnimationSpeed: 5,
  animationIntensity: 'normal',
  pageTransitionStyle: 'fade',
  microInteractionIntensity: 50,
};

interface SettingsContextType {
  settings: KPlaySettings;
  updateSetting: <K extends keyof KPlaySettings>(key: K, value: KPlaySettings[K]) => void;
  resetSettings: () => void;
  applyLiquidGlassPreset: (preset: 'classic' | 'dark' | 'ultra' | 'amoled' | 'dynamic') => void;
  resetLiquidGlassSettings: () => void;
  exportSettingsJSON: () => string;
  importSettingsJSON: (jsonStr: string) => boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const STORAGE_KEY = 'kplay_user_settings_v3';

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<KPlaySettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn('Failed to parse saved KPlay settings:', e);
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.warn('Failed to save KPlay settings:', e);
    }
    applyCornerGeometryCSSVariables(settings);
  }, [settings]);

  const updateSetting = <K extends keyof KPlaySettings>(key: K, value: KPlaySettings[K]) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  const applyLiquidGlassPreset = (preset: 'classic' | 'dark' | 'ultra' | 'amoled' | 'dynamic') => {
    setSettings(prev => {
      switch (preset) {
        case 'classic':
          return {
            ...prev,
            liquidGlassPreset: 'classic',
            vibrancy: 160,
            blurRadius: 20,
            lensRefractionHeight: 50,
            lensRefractionAmount: 50,
            chromaticAberration: 30,
            depthEffect: 50,
            surfaceTint: '#FFFFFF',
            surfaceOpacity: 10,
            glassTextColor: 'white',
            dynamicColor: true,
            adaptiveTransparency: true,
            depthParallax: true
          };
        case 'dark':
          return {
            ...prev,
            liquidGlassPreset: 'dark',
            vibrancy: 180,
            blurRadius: 28,
            lensRefractionHeight: 60,
            lensRefractionAmount: 70,
            chromaticAberration: 40,
            depthEffect: 70,
            surfaceTint: '#121212',
            surfaceOpacity: 30,
            glassTextColor: 'white',
            dynamicColor: true,
            adaptiveTransparency: false,
            depthParallax: true
          };
        case 'ultra':
          return {
            ...prev,
            liquidGlassPreset: 'ultra',
            vibrancy: 220,
            blurRadius: 36,
            lensRefractionHeight: 90,
            lensRefractionAmount: 90,
            chromaticAberration: 75,
            depthEffect: 90,
            surfaceTint: '#FF4E00',
            surfaceOpacity: 15,
            glassTextColor: 'white',
            dynamicColor: true,
            adaptiveTransparency: true,
            depthParallax: true
          };
        case 'amoled':
          return {
            ...prev,
            liquidGlassPreset: 'amoled',
            vibrancy: 120,
            blurRadius: 10,
            lensRefractionHeight: 25,
            lensRefractionAmount: 25,
            chromaticAberration: 10,
            depthEffect: 30,
            surfaceTint: '#000000',
            surfaceOpacity: 50,
            glassTextColor: 'white',
            dynamicColor: false,
            adaptiveTransparency: true,
            depthParallax: false
          };
        case 'dynamic':
          return {
            ...prev,
            liquidGlassPreset: 'dynamic',
            vibrancy: 200,
            blurRadius: 24,
            lensRefractionHeight: 70,
            lensRefractionAmount: 80,
            chromaticAberration: 50,
            depthEffect: 65,
            surfaceTint: '#A855F7',
            surfaceOpacity: 15,
            glassTextColor: 'white',
            dynamicColor: true,
            adaptiveTransparency: true,
            depthParallax: true
          };
        default:
          return prev;
      }
    });
  };

  const resetLiquidGlassSettings = () => {
    setSettings(prev => ({
      ...prev,
      floatingNavBar: DEFAULT_SETTINGS.floatingNavBar,
      shrinkNavBarOnScroll: DEFAULT_SETTINGS.shrinkNavBarOnScroll,
      liquidGlassEnabled: DEFAULT_SETTINGS.liquidGlassEnabled,
      vibrancy: DEFAULT_SETTINGS.vibrancy,
      blurRadius: DEFAULT_SETTINGS.blurRadius,
      lensRefractionHeight: DEFAULT_SETTINGS.lensRefractionHeight,
      lensRefractionAmount: DEFAULT_SETTINGS.lensRefractionAmount,
      chromaticAberration: DEFAULT_SETTINGS.chromaticAberration,
      depthEffect: DEFAULT_SETTINGS.depthEffect,
      surfaceTint: DEFAULT_SETTINGS.surfaceTint,
      surfaceOpacity: DEFAULT_SETTINGS.surfaceOpacity,
      glassTextColor: DEFAULT_SETTINGS.glassTextColor,
      glassMainPlayer: DEFAULT_SETTINGS.glassMainPlayer,
      glassMiniPlayer: DEFAULT_SETTINGS.glassMiniPlayer,
      glassNavBar: DEFAULT_SETTINGS.glassNavBar,
      glassSettingsCards: DEFAULT_SETTINGS.glassSettingsCards,
      glassDialogs: DEFAULT_SETTINGS.glassDialogs,
      glassLyricsScreen: DEFAULT_SETTINGS.glassLyricsScreen,
      glassSearchUI: DEFAULT_SETTINGS.glassSearchUI,
      dynamicColor: DEFAULT_SETTINGS.dynamicColor,
      adaptiveTransparency: DEFAULT_SETTINGS.adaptiveTransparency,
      depthParallax: DEFAULT_SETTINGS.depthParallax,
      performanceMode: DEFAULT_SETTINGS.performanceMode,
      liquidGlassPreset: DEFAULT_SETTINGS.liquidGlassPreset
    }));
  };

  const exportSettingsJSON = (): string => {
    return JSON.stringify(settings, null, 2);
  };

  const importSettingsJSON = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      return true;
    } catch {
      return false;
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSetting,
        resetSettings,
        applyLiquidGlassPreset,
        resetLiquidGlassSettings,
        exportSettingsJSON,
        importSettingsJSON
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
