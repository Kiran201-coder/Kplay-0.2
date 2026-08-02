import React from 'react';
import { KPlaySettings } from '../context/SettingsContext';

export type UiCornerPreset = 'pill' | 'soft' | 'medium' | 'slightly' | 'square' | 'custom';

export type ComponentShapeKey =
  | 'heroCard'
  | 'musicCards'
  | 'recentlyPlayed'
  | 'player'
  | 'navBar'
  | 'buttons'
  | 'dialogs'
  | 'settingsCards'
  | 'lyrics'
  | 'searchBar'
  | 'eqPanel';

export function calculatePresetRadius(
  preset: UiCornerPreset,
  customRadiusPx: number,
  independentCorners: boolean,
  tl: number,
  tr: number,
  br: number,
  bl: number,
  isSmallElement: boolean = false
): string {
  switch (preset) {
    case 'square':
      return '0px';
    case 'slightly':
      return '8px';
    case 'medium':
      return '16px';
    case 'soft':
      return '24px';
    case 'pill':
      return isSmallElement ? '9999px' : '36px';
    case 'custom':
      if (independentCorners) {
        return `${tl}px ${tr}px ${br}px ${bl}px`;
      }
      return `${customRadiusPx}px`;
    default:
      return '24px';
  }
}

export function getComponentCornerRadius(
  settings: KPlaySettings,
  key: ComponentShapeKey
): string {
  const isSmall = key === 'buttons' || key === 'searchBar' || key === 'navBar';

  // Check component-specific preset override
  let compPreset: UiCornerPreset | 'inherit' = 'inherit';
  switch (key) {
    case 'heroCard':
      compPreset = settings.heroCardPreset || 'inherit';
      break;
    case 'musicCards':
      compPreset = settings.musicCardPreset || 'inherit';
      break;
    case 'recentlyPlayed':
      compPreset = settings.recentlyPlayedPreset || 'inherit';
      break;
    case 'player':
      compPreset = settings.playerPreset || 'inherit';
      break;
    case 'navBar':
      compPreset = settings.navBarPreset || 'inherit';
      break;
    case 'buttons':
      compPreset = settings.buttonPreset || 'inherit';
      break;
    case 'dialogs':
      compPreset = settings.dialogPreset || 'inherit';
      break;
    case 'settingsCards':
      compPreset = settings.settingsCardPreset || 'inherit';
      break;
    case 'lyrics':
      compPreset = settings.lyricsPreset || 'inherit';
      break;
    case 'searchBar':
      compPreset = settings.searchBarPreset || 'inherit';
      break;
    case 'eqPanel':
      compPreset = settings.eqPanelPreset || 'inherit';
      break;
  }

  const effectivePreset = compPreset === 'inherit' ? settings.cornerPreset : compPreset;

  return calculatePresetRadius(
    effectivePreset,
    settings.customRadiusPx ?? 20,
    settings.independentCorners ?? false,
    settings.topLeftRadiusPx ?? 24,
    settings.topRightRadiusPx ?? 24,
    settings.bottomRightRadiusPx ?? 24,
    settings.bottomLeftRadiusPx ?? 24,
    isSmall
  );
}

export function applyCornerGeometryCSSVariables(settings: KPlaySettings): void {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;

  const hero = getComponentCornerRadius(settings, 'heroCard');
  const music = getComponentCornerRadius(settings, 'musicCards');
  const recently = getComponentCornerRadius(settings, 'recentlyPlayed');
  const player = getComponentCornerRadius(settings, 'player');
  const nav = getComponentCornerRadius(settings, 'navBar');
  const buttons = getComponentCornerRadius(settings, 'buttons');
  const dialogs = getComponentCornerRadius(settings, 'dialogs');
  const settingsCards = getComponentCornerRadius(settings, 'settingsCards');
  const lyrics = getComponentCornerRadius(settings, 'lyrics');
  const search = getComponentCornerRadius(settings, 'searchBar');
  const eq = getComponentCornerRadius(settings, 'eqPanel');
  const globalDefault = calculatePresetRadius(
    settings.cornerPreset,
    settings.customRadiusPx ?? 20,
    settings.independentCorners ?? false,
    settings.topLeftRadiusPx ?? 24,
    settings.topRightRadiusPx ?? 24,
    settings.bottomRightRadiusPx ?? 24,
    settings.bottomLeftRadiusPx ?? 24
  );

  root.style.setProperty('--kplay-radius-hero', hero);
  root.style.setProperty('--kplay-radius-music-card', music);
  root.style.setProperty('--kplay-radius-recently-played', recently);
  root.style.setProperty('--kplay-radius-player', player);
  root.style.setProperty('--kplay-radius-nav', nav);
  root.style.setProperty('--kplay-radius-button', buttons);
  root.style.setProperty('--kplay-radius-dialog', dialogs);
  root.style.setProperty('--kplay-radius-settings', settingsCards);
  root.style.setProperty('--kplay-radius-lyrics', lyrics);
  root.style.setProperty('--kplay-radius-search', search);
  root.style.setProperty('--kplay-radius-eq', eq);
  root.style.setProperty('--kplay-radius-global', globalDefault);
}

/**
 * Returns React style object with `borderRadius` configured for component
 */
export function getCornerStyle(
  settings: KPlaySettings,
  key: ComponentShapeKey
): React.CSSProperties {
  return {
    borderRadius: getComponentCornerRadius(settings, key)
  };
}
