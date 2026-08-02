import React from 'react';
import { KPlaySettings } from '../context/SettingsContext';
import { getComponentCornerRadius, ComponentShapeKey } from './cornerGeometry';

export interface LiquidGlassStyleResult {
  style: React.CSSProperties;
  className: string;
  isGlassActive: boolean;
}

export function getLiquidGlassStyle(
  settings: KPlaySettings,
  componentKey: 'mainPlayer' | 'miniPlayer' | 'navBar' | 'settingsCards' | 'dialogs' | 'lyricsScreen' | 'searchUI',
  accentColor: string = '#FF4E00'
): LiquidGlassStyleResult {
  // Map glass key to shape key
  let shapeKey: ComponentShapeKey = 'settingsCards';
  switch (componentKey) {
    case 'mainPlayer':
    case 'miniPlayer':
      shapeKey = 'player';
      break;
    case 'navBar':
      shapeKey = 'navBar';
      break;
    case 'settingsCards':
      shapeKey = 'settingsCards';
      break;
    case 'dialogs':
      shapeKey = 'dialogs';
      break;
    case 'lyricsScreen':
      shapeKey = 'lyrics';
      break;
    case 'searchUI':
      shapeKey = 'searchBar';
      break;
  }

  const borderRadius = getComponentCornerRadius(settings, shapeKey);

  // Check master switch
  if (!settings.liquidGlassEnabled) {
    return {
      style: { borderRadius },
      className: '',
      isGlassActive: false
    };
  }

  // Check component toggle
  let isComponentEnabled = false;
  switch (componentKey) {
    case 'mainPlayer':
      isComponentEnabled = settings.glassMainPlayer;
      break;
    case 'miniPlayer':
      isComponentEnabled = settings.glassMiniPlayer;
      break;
    case 'navBar':
      // Requires floating nav bar to be enabled as well
      isComponentEnabled = settings.floatingNavBar && settings.glassNavBar;
      break;
    case 'settingsCards':
      isComponentEnabled = settings.glassSettingsCards;
      break;
    case 'dialogs':
      isComponentEnabled = settings.glassDialogs;
      break;
    case 'lyricsScreen':
      isComponentEnabled = settings.glassLyricsScreen;
      break;
    case 'searchUI':
      isComponentEnabled = settings.glassSearchUI;
      break;
  }

  if (!isComponentEnabled) {
    return { style: {}, className: '', isGlassActive: false };
  }

  // Handle performance mode capping
  const isPerf = settings.performanceMode;

  const effectiveBlur = isPerf ? Math.min(settings.blurRadius, 8) : settings.blurRadius;
  const effectiveVibrancy = isPerf ? Math.min(settings.vibrancy, 120) : settings.vibrancy;
  const effectiveRefractionHeight = isPerf ? Math.min(settings.lensRefractionHeight, 20) : settings.lensRefractionHeight;
  const effectiveRefractionAmount = isPerf ? Math.min(settings.lensRefractionAmount, 20) : settings.lensRefractionAmount;
  const effectiveChromatic = isPerf ? 0 : settings.chromaticAberration;
  const effectiveDepth = isPerf ? Math.min(settings.depthEffect, 30) : settings.depthEffect;

  // Surface Tint handling
  let tintHex = settings.surfaceTint || '#FFFFFF';
  if (settings.dynamicColor && accentColor) {
    tintHex = accentColor;
  }

  // Convert Hex to RGBA
  let r = 255, g = 255, b = 255;
  if (tintHex && tintHex.startsWith('#')) {
    const hex = tintHex.replace('#', '');
    if (hex.length === 6) {
      r = parseInt(hex.substring(0, 2), 16);
      g = parseInt(hex.substring(2, 4), 16);
      b = parseInt(hex.substring(4, 6), 16);
    }
  }

  const opacityFrac = (settings.surfaceOpacity ?? 10) / 100;
  const bgRgba = `rgba(${r}, ${g}, ${b}, ${opacityFrac})`;

  // Backdrop filter
  const backdropFilter = `blur(${effectiveBlur}px) saturate(${effectiveVibrancy}%)`;

  // Box Shadows
  const depthShadow = `0 ${Math.round(effectiveDepth / 4)}px ${Math.round(effectiveDepth * 0.7)}px rgba(0, 0, 0, ${(0.4 + effectiveDepth / 250).toFixed(2)})`;
  const insetGlow = `inset 0 ${Math.round(effectiveRefractionHeight / 20)}px ${Math.round(effectiveRefractionAmount / 10)}px rgba(255, 255, 255, ${(0.05 + effectiveRefractionAmount / 300).toFixed(2)})`;

  let chromaticShadow = '';
  if (effectiveChromatic > 0) {
    const chrOffset = (effectiveChromatic / 25).toFixed(1);
    const chrSpread = (effectiveChromatic / 4).toFixed(1);
    chromaticShadow = `, -${chrOffset}px 0 ${chrSpread}px rgba(255, 78, 0, 0.25), ${chrOffset}px 0 ${chrSpread}px rgba(56, 189, 248, 0.25)`;
  }

  const boxShadow = `${depthShadow}, ${insetGlow}${chromaticShadow}`;

  // Border with lens refraction highlight
  const borderAlpha = (0.1 + (effectiveRefractionAmount / 300)).toFixed(2);
  const border = `1px solid rgba(255, 255, 255, ${borderAlpha})`;

  // Text Color
  let colorStyle: string | undefined = undefined;
  if (settings.glassTextColor === 'dark') {
    colorStyle = '#0F172A';
  } else if (settings.glassTextColor === 'accent') {
    colorStyle = accentColor;
  }

  return {
    style: {
      borderRadius,
      backdropFilter,
      WebkitBackdropFilter: backdropFilter,
      backgroundColor: bgRgba,
      boxShadow,
      border,
      ...(colorStyle ? { color: colorStyle } : {}),
      transition: settings.uiAnimations && !settings.performanceMode ? 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' : 'none'
    },
    className: 'liquid-glass-active',
    isGlassActive: true
  };
}
