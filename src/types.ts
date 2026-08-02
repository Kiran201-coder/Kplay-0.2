export type ScreenType = 'home' | 'search' | 'library' | 'settings';

export type RepeatMode = 'off' | 'all' | 'one';

export interface LyricLine {
  time: number; // in seconds
  text: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  audioUrl: string;
  duration: number; // in seconds
  genre: string;
  year?: number;
  bitrate?: string; // e.g. "320 kbps" or "FLAC 24-bit"
  isFavorite?: boolean;
  folderPath?: string;
  lyrics?: LyricLine[];
  addedAt?: string;
  playsCount?: number;
  colorHex?: string; // Ambient accent color extracted from album art
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  year: number;
  trackCount: number;
  genre: string;
}

export interface Artist {
  id: string;
  name: string;
  avatarUrl: string;
  trackCount: number;
  albumCount: number;
  genre: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  trackIds: string[];
  createdAt: string;
  isCustom?: boolean;
}

export interface EQBand {
  frequency: string; // e.g. "60Hz", "230Hz", "910Hz", "4kHz", "14kHz"
  gain: number; // -12dB to +12dB
}

export interface EQPreset {
  id: string;
  name: string;
  gains: number[];
}

export interface MoodMix {
  id: 'chill' | 'focus' | 'workout' | 'nightdrive';
  name: string;
  subtitle: string;
  gradient: string;
  iconName: string;
  genres: string[];
  description: string;
  coverUrl: string;
}

export interface SmartRecommendation {
  track: Track;
  matchScore: number; // e.g. 98 for 98%
  reason: string; // e.g. "Based on your frequent Electronic listening"
}

export interface LocalFolder {
  name: string;
  path: string;
  trackCount: number;
  size: string;
}

