import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Track, Album, Artist, Playlist, EQPreset, ScreenType, RepeatMode } from '../types';
import { INITIAL_TRACKS, INITIAL_ALBUMS, INITIAL_ARTISTS, INITIAL_PLAYLISTS } from '../data/mockData';
import { processAudioFiles, parseAudioMetadata, getAudioDuration } from '../utils/mediaScanner';
import { getAllAudioFiles } from '../utils/indexedDB';
import { useDownload } from './DownloadContext';
import { useSettings } from './SettingsContext';
import { OnlineStreamingService, StreamingProviderConfig, StreamQuality } from '../services/streamingService';

export type PermissionStatus = 'granted' | 'prompt' | 'denied';
export type HapticPreset = 'tap' | 'impact' | 'heavy' | 'tick' | 'long_press' | 'error';

interface AudioContextType {
  // Screen & Navigation
  currentScreen: ScreenType;
  setCurrentScreen: (screen: ScreenType) => void;

  // Queue & Active Track
  tracks: Track[];
  albums: Album[];
  artists: Artist[];
  playlists: Playlist[];
  queue: Track[];
  currentIndex: number;
  currentTrack: Track | null;
  isPlaying: boolean;
  isBuffering: boolean;
  audioError: string | null;
  streamQuality: 'auto' | 'high' | 'medium' | 'low';
  setStreamQuality: (quality: 'auto' | 'high' | 'medium' | 'low') => void;
  retryCurrentTrack: () => void;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;

  // Online Music Streaming API & Providers
  searchOnlineStreams: (query: string) => Promise<Track[]>;
  fetchTrendingStreams: () => Promise<Track[]>;
  streamingProviders: StreamingProviderConfig[];

  // Android Permissions & Scanner
  permissionStatus: PermissionStatus;
  requestAndroidPermission: () => Promise<void>;
  scanDeviceDirectory: () => Promise<void>;

  // Modals & Panels
  isNowPlayingOpen: boolean;
  setIsNowPlayingOpen: (open: boolean) => void;
  isLyricsOverlayOpen: boolean;
  setIsLyricsOverlayOpen: (open: boolean) => void;
  isEqOpen: boolean;
  setIsEqOpen: (open: boolean) => void;
  isCreatePlaylistOpen: boolean;
  setIsCreatePlaylistOpen: (open: boolean) => void;
  isSmartMixOpen: boolean;
  setIsSmartMixOpen: (open: boolean) => void;
  isSmartQueueOpen: boolean;
  setIsSmartQueueOpen: (open: boolean) => void;
  isAutoSmartQueueEnabled: boolean;
  setIsAutoSmartQueueEnabled: (enabled: boolean) => void;
  nowPlayingView: 'artwork' | 'vinyl' | 'visualizer' | 'lyrics';
  setNowPlayingView: (view: 'artwork' | 'vinyl' | 'visualizer' | 'lyrics') => void;


  // Playback Controls
  playTrack: (track: Track, newQueue?: Track[], index?: number) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrev: () => void;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  toggleFavorite: (trackId: string) => void;

  // Equalizer & Audio Processing
  eqGains: number[];
  setEqGain: (bandIndex: number, gain: number) => void;
  activePresetId: string;
  applyEqPreset: (preset: EQPreset) => void;
  bassBoost: number;
  setBassBoost: (val: number) => void;
  virtualizer3D: number;
  setVirtualizer3D: (val: number) => void;
  playbackSpeed: number;
  setPlaybackSpeed: (speed: number) => void;
  loudnessNormalization: boolean;
  setLoudnessNormalization: (enabled: boolean) => void;

  // Audio Frequency Visualizer Data
  getFrequencyData: () => Uint8Array;

  // Local File Upload / Scan
  importLocalFiles: (files: FileList | File[]) => Promise<void>;
  isScanning: boolean;
  scanProgress: number;
  rescanLocalLibrary: () => void;

  // Playlist Operations
  createPlaylist: (name: string, description: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  deletePlaylist: (playlistId: string) => void;

  // Settings & Customization
  glowIntensity: number;
  setGlowIntensity: (val: number) => void;
  glassTransparency: number;
  setGlassTransparency: (val: number) => void;
  crossfadeSec: number;
  setCrossfadeSec: (val: number) => void;
  colorSpillEnabled: boolean;
  setColorSpillEnabled: (val: boolean) => void;
  amoledPureBlack: boolean;
  setAmoledPureBlack: (val: boolean) => void;
  audioEngineDriver: string;
  setAudioEngineDriver: (driver: string) => void;

  // Search Filter
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Discovery & Stats Tracking
  recentlyPlayedIds: string[];
  playCounts: Record<string, number>;
  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  removeRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;

  // Global Detail View Selections
  selectedArtistForView: string | null;
  setSelectedArtistForView: (artistName: string | null) => void;
  selectedAlbumForView: string | null;
  setSelectedAlbumForView: (albumTitle: string | null) => void;
  selectedPlaylistForView: Playlist | null;
  setSelectedPlaylistForView: (playlist: Playlist | null) => void;
  openArtistInLibrary: (artistName: string) => void;
  openAlbumInLibrary: (albumTitle: string) => void;
  openPlaylistInLibrary: (playlist: Playlist) => void;

  // Queue Operations
  addToQueue: (track: Track) => void;
  playNextInQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  reorderQueue: (fromIndex: number, toIndex: number) => void;
  smartReorderQueue: () => void;


  // Sleep Timer
  sleepTimerMinutes: number | null;
  setSleepTimerMinutes: (mins: number | null) => void;
  sleepTimerRemainingSec: number | null;

  // Haptics
  triggerHaptic: (input?: HapticPreset | number | number[]) => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { getAudioSource } = useDownload();

  // Navigation
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('home');

  // Permission State
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>(() => {
    const saved = localStorage.getItem('kplay_permission_granted');
    return saved === 'true' ? 'granted' : 'prompt';
  });

  // Library State
  const [tracks, setTracks] = useState<Track[]>(() => {
    const saved = localStorage.getItem('kplay_tracks');
    return saved ? JSON.parse(saved) : INITIAL_TRACKS;
  });
  const [albums, setAlbums] = useState<Album[]>(INITIAL_ALBUMS);
  const [artists, setArtists] = useState<Artist[]>(INITIAL_ARTISTS);
  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    const saved = localStorage.getItem('kplay_playlists');
    return saved ? JSON.parse(saved) : INITIAL_PLAYLISTS;
  });

  // Playback State
  const [queue, setQueue] = useState<Track[]>(tracks);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [streamQuality, setStreamQuality] = useState<'auto' | 'high' | 'medium' | 'low'>('high');
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(300);
  const [volume, setVolumeState] = useState<number>(0.85);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');

  // Retry tracking for online audio streams
  const retryCountRef = useRef<number>(0);

  // Online Streaming Providers
  const [streamingProviders, setStreamingProviders] = useState<StreamingProviderConfig[]>(
    OnlineStreamingService.getProviders()
  );

  // Derived current track derived from queue & currentIndex
  const currentTrack = queue[currentIndex] || tracks[0] || null;

  // Modals
  const [isNowPlayingOpen, setIsNowPlayingOpen] = useState<boolean>(false);
  const [isLyricsOverlayOpen, setIsLyricsOverlayOpen] = useState<boolean>(false);
  const [isEqOpen, setIsEqOpen] = useState<boolean>(false);
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState<boolean>(false);
  const [isSmartMixOpen, setIsSmartMixOpen] = useState<boolean>(false);
  const [isSmartQueueOpen, setIsSmartQueueOpen] = useState<boolean>(false);
  const [isAutoSmartQueueEnabled, setIsAutoSmartQueueEnabled] = useState<boolean>(true);
  const [nowPlayingView, setNowPlayingView] = useState<'artwork' | 'vinyl' | 'visualizer' | 'lyrics'>('artwork');


  // Equalizer & Audio Processing State
  const [eqGains, setEqGains] = useState<number[]>([8, 7, 5, 2, 1, 3, 5, 7, 8, 9]); // 10 bands: 31Hz to 16kHz
  const [activePresetId, setActivePresetId] = useState<string>('cyberpunk');
  const [bassBoost, setBassBoost] = useState<number>(65);
  const [virtualizer3D, setVirtualizer3D] = useState<number>(40);
  const [playbackSpeed, setPlaybackSpeedState] = useState<number>(1.0);
  const [loudnessNormalization, setLoudnessNormalization] = useState<boolean>(true);

  const setPlaybackSpeed = (speed: number) => {
    setPlaybackSpeedState(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  // Settings
  const [glowIntensity, setGlowIntensity] = useState<number>(75);
  const [glassTransparency, setGlassTransparency] = useState<number>(85);
  const [crossfadeSec, setCrossfadeSec] = useState<number>(3);
  const [colorSpillEnabled, setColorSpillEnabled] = useState<boolean>(true);
  const [amoledPureBlack, setAmoledPureBlack] = useState<boolean>(true);
  const [audioEngineDriver, setAudioEngineDriver] = useState<string>('AAudio (High Latency Priority)');

  // Local Scan
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<number>(0);

  // Search
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Recently Played State
  const [recentlyPlayedIds, setRecentlyPlayedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('kplay_recently_played');
    return saved ? JSON.parse(saved) : ['tr-1', 'tr-2', 'tr-3'];
  });

  // Play Counts State
  const [playCounts, setPlayCounts] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('kplay_play_counts');
    return saved ? JSON.parse(saved) : { 'tr-1': 18, 'tr-2': 12, 'tr-3': 9, 'tr-4': 6 };
  });

  // Recent Searches State
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    const saved = localStorage.getItem('kplay_recent_searches');
    return saved ? JSON.parse(saved) : ['Synthwave 2099', 'CyberPulse', 'AMOLED Nights', '24-bit FLAC', 'Acoustic'];
  });

  // Sleep Timer State
  const [sleepTimerMinutes, setSleepTimerMinutesState] = useState<number | null>(null);
  const [sleepTimerRemainingSec, setSleepTimerRemainingSec] = useState<number | null>(null);

  const setSleepTimerMinutes = (mins: number | null) => {
    setSleepTimerMinutesState(mins);
    if (mins === null) {
      setSleepTimerRemainingSec(null);
    } else {
      setSleepTimerRemainingSec(mins * 60);
    }
  };

  useEffect(() => {
    if (sleepTimerRemainingSec === null || sleepTimerRemainingSec <= 0) return;
    const timer = setInterval(() => {
      setSleepTimerRemainingSec(prev => {
        if (prev === null || prev <= 1) {
          setIsPlaying(false);
          setSleepTimerMinutesState(null);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [sleepTimerRemainingSec]);

  // Haptic feedback helper
  const triggerHaptic = (pattern: number | number[] = 15) => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch (err) {
        // ignore
      }
    }
  };

  // Queue Operations
  const addToQueue = (track: Track) => {
    setQueue(prev => [...prev, track]);
    triggerHaptic(10);
  };

  const playNextInQueue = (track: Track) => {
    setQueue(prev => {
      const nextQueue = [...prev];
      nextQueue.splice(currentIndex + 1, 0, track);
      return nextQueue;
    });
    triggerHaptic(10);
  };

  const removeFromQueue = (index: number) => {
    setQueue(prev => {
      if (prev.length <= 1) return prev;
      const nextQueue = prev.filter((_, i) => i !== index);
      if (index < currentIndex) {
        setCurrentIndex(c => Math.max(0, c - 1));
      }
      return nextQueue;
    });
    triggerHaptic(10);
  };

  const clearQueue = () => {
    if (currentTrack) {
      setQueue([currentTrack]);
      setCurrentIndex(0);
    }
    triggerHaptic(10);
  };

  const reorderQueue = (fromIndex: number, toIndex: number) => {
    setQueue(prev => {
      const result = Array.from(prev);
      const [removed] = result.splice(fromIndex, 1);
      result.splice(toIndex, 0, removed);
      return result;
    });
    triggerHaptic(10);
  };

  // Save Last Playback Position
  useEffect(() => {
    if (currentTrack && currentTime > 0) {
      localStorage.setItem('kplay_last_position', JSON.stringify({
        trackId: currentTrack.id,
        time: currentTime
      }));
    }
  }, [currentTrack?.id, Math.floor(currentTime)]);

  // Global Detail Views
  const [selectedArtistForView, setSelectedArtistForView] = useState<string | null>(null);
  const [selectedAlbumForView, setSelectedAlbumForView] = useState<string | null>(null);
  const [selectedPlaylistForView, setSelectedPlaylistForView] = useState<Playlist | null>(null);

  const addRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecentSearches(prev => {
      const filtered = prev.filter(s => s.toLowerCase() !== trimmed.toLowerCase());
      const next = [trimmed, ...filtered].slice(0, 10);
      localStorage.setItem('kplay_recent_searches', JSON.stringify(next));
      return next;
    });
  };

  const removeRecentSearch = (term: string) => {
    setRecentSearches(prev => {
      const next = prev.filter(s => s !== term);
      localStorage.setItem('kplay_recent_searches', JSON.stringify(next));
      return next;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('kplay_recent_searches');
  };

  const openArtistInLibrary = (artistName: string) => {
    setSelectedArtistForView(artistName);
    setSelectedAlbumForView(null);
    setSelectedPlaylistForView(null);
    setCurrentScreen('library');
  };

  const openAlbumInLibrary = (albumTitle: string) => {
    setSelectedAlbumForView(albumTitle);
    setSelectedArtistForView(null);
    setSelectedPlaylistForView(null);
    setCurrentScreen('library');
  };

  const openPlaylistInLibrary = (playlist: Playlist) => {
    setSelectedPlaylistForView(playlist);
    setSelectedArtistForView(null);
    setSelectedAlbumForView(null);
    setCurrentScreen('library');
  };

  // Audio HTML Element & Web Audio API Refs
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const compressorRef = useRef<DynamicsCompressorNode | null>(null);
  const eqFiltersRef = useRef<BiquadFilterNode[]>([]);
  const synthOscRef = useRef<OscillatorNode | null>(null);
  const synthGainRef = useRef<GainNode | null>(null);
  const isSyntheticRef = useRef<boolean>(false);

  // Restore stored local audio files from IndexedDB on startup
  useEffect(() => {
    async function loadIndexedDBAudio() {
      try {
        const storedRecords = await getAllAudioFiles();
        if (storedRecords && storedRecords.length > 0) {
          const restoredTracks: Track[] = [];
          for (let i = 0; i < storedRecords.length; i++) {
            const rec = storedRecords[i];
            const file = rec.file;
            const objectUrl = URL.createObjectURL(file);
            const metadata = await parseAudioMetadata(file as File);
            const dur = await getAudioDuration(file);
            const cleanName = rec.name.replace(/\.[^/.]+$/, "");

            restoredTracks.push({
              id: rec.id,
              title: metadata.title || cleanName,
              artist: metadata.artist || 'Local Device Artist',
              album: metadata.album || 'Local Device Storage',
              coverUrl: metadata.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
              audioUrl: objectUrl,
              duration: dur || 180,
              genre: metadata.genre || 'Local',
              year: metadata.year || new Date().getFullYear(),
              bitrate: `LOCAL • ${Math.round(rec.size / (1024 * 1024) * 10) / 10} MB`,
              isFavorite: false,
              folderPath: '/storage/emulated/0/Music',
              addedAt: new Date(rec.addedAt).toISOString().split('T')[0],
              playsCount: 0,
              colorHex: '#FF4E00'
            });
          }

          if (restoredTracks.length > 0) {
            setTracks(prev => {
              const existingIds = new Set(prev.map(t => t.id));
              const newOnly = restoredTracks.filter(t => !existingIds.has(t.id));
              return [...newOnly, ...prev];
            });
            setQueue(prev => {
              const existingIds = new Set(prev.map(t => t.id));
              const newOnly = restoredTracks.filter(t => !existingIds.has(t.id));
              return [...newOnly, ...prev];
            });
          }
        }
      } catch (err) {
        console.warn('Could not restore audio files from IndexedDB:', err);
      }
    }

    loadIndexedDBAudio();
  }, []);

  // Update albums and artists whenever tracks change
  useEffect(() => {
    // Group albums
    const albumMap = new Map<string, Album>();
    const artistMap = new Map<string, Artist>();

    tracks.forEach(track => {
      if (!albumMap.has(track.album)) {
        albumMap.set(track.album, {
          id: `alb-${track.album}`,
          title: track.album,
          artist: track.artist,
          coverUrl: track.coverUrl,
          year: track.year || new Date().getFullYear(),
          trackCount: 1,
          genre: track.genre
        });
      } else {
        const existing = albumMap.get(track.album)!;
        existing.trackCount += 1;
      }

      if (!artistMap.has(track.artist)) {
        artistMap.set(track.artist, {
          id: `art-${track.artist}`,
          name: track.artist,
          avatarUrl: track.coverUrl,
          trackCount: 1,
          albumCount: 1,
          genre: track.genre
        });
      } else {
        const existing = artistMap.get(track.artist)!;
        existing.trackCount += 1;
      }
    });

    setAlbums(Array.from(albumMap.values()));
    setArtists(Array.from(artistMap.values()));

    localStorage.setItem('kplay_tracks', JSON.stringify(tracks));
  }, [tracks]);

  useEffect(() => {
    localStorage.setItem('kplay_playlists', JSON.stringify(playlists));
  }, [playlists]);

  // Refs for callbacks to prevent stale closures in event listeners and MediaSession
  const playNextRef = useRef<() => void>(() => {});
  const playPrevRef = useRef<() => void>(() => {});
  const playNextAutoRef = useRef<() => void>(() => {});
  const seekRef = useRef<(time: number) => void>(() => {});

  useEffect(() => {
    playNextRef.current = playNext;
    playPrevRef.current = playPrev;
    playNextAutoRef.current = playNextAuto;
    seekRef.current = seek;
  });

  // Initialize Audio & Web Audio Context with Android background playback configuration
  useEffect(() => {
    const audio = new Audio();
    audio.crossOrigin = 'anonymous';
    // Configure for Android background playback & media session
    audio.setAttribute('playsinline', 'true');
    audio.preload = 'auto';
    audioRef.current = audio;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
      // Update Media Session position state
      if ('mediaSession' in navigator && navigator.mediaSession.setPositionState) {
        try {
          if (audio.duration && !isNaN(audio.duration) && audio.duration > 0) {
            navigator.mediaSession.setPositionState({
              duration: Math.max(audio.duration, 1),
              playbackRate: audio.playbackRate || 1,
              position: Math.min(Math.max(audio.currentTime || 0, 0), audio.duration)
            });
          }
        } catch {}
      }
    };

    const handleWaiting = () => {
      setIsBuffering(true);
    };

    const handlePlaying = () => {
      setIsBuffering(false);
      setAudioError(null);
      retryCountRef.current = 0;
    };

    const handleCanPlay = () => {
      setIsBuffering(false);
    };

    const handleEnded = () => {
      setIsBuffering(false);
      playNextAutoRef.current();
    };

    const handlePause = () => {
      setIsPlaying(false);
      setIsBuffering(false);
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    const handleError = (e: Event) => {
      console.warn('HTML5 Audio playback error or stream restriction:', e);
      setIsBuffering(false);

      if (retryCountRef.current < 3) {
        retryCountRef.current += 1;
        const delay = Math.pow(2, retryCountRef.current - 1) * 1000;
        setAudioError(`Stream interrupted. Auto-retrying attempt ${retryCountRef.current}/3...`);
        setTimeout(() => {
          if (audioRef.current) {
            audioRef.current.load();
            audioRef.current.play().catch(() => {});
          }
        }, delay);
      } else {
        setAudioError('Unable to play online stream. Switching to synthetic fallback audio.');
        startSyntheticAudio();
      }
    };

    // Bluetooth/Headphone disconnection ("Becoming Noisy" audio focus handling)
    const handleDeviceChange = () => {
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('stalled', handleWaiting);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('canplaythrough', handleCanPlay);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('error', handleError);

    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', handleDeviceChange);
    }

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('stalled', handleWaiting);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('canplaythrough', handleCanPlay);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('error', handleError);
      if (navigator.mediaDevices && navigator.mediaDevices.removeEventListener) {
        navigator.mediaDevices.removeEventListener('devicechange', handleDeviceChange);
      }
      audio.pause();
    };
  }, []);

  // Sync Android / System Web Media Session API for Notification and Lock-Screen controls
  useEffect(() => {
    if ('mediaSession' in navigator && currentTrack) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: currentTrack.title,
          artist: currentTrack.artist,
          album: currentTrack.album || 'KPlay Collection',
          artwork: [
            { src: currentTrack.coverUrl, sizes: '96x96', type: 'image/jpeg' },
            { src: currentTrack.coverUrl, sizes: '128x128', type: 'image/jpeg' },
            { src: currentTrack.coverUrl, sizes: '192x192', type: 'image/jpeg' },
            { src: currentTrack.coverUrl, sizes: '256x256', type: 'image/jpeg' },
            { src: currentTrack.coverUrl, sizes: '384x384', type: 'image/jpeg' },
            { src: currentTrack.coverUrl, sizes: '512x512', type: 'image/jpeg' }
          ]
        });

        navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';

        navigator.mediaSession.setActionHandler('play', () => {
          setIsPlaying(true);
        });

        navigator.mediaSession.setActionHandler('pause', () => {
          setIsPlaying(false);
        });

        navigator.mediaSession.setActionHandler('previoustrack', () => {
          playPrevRef.current();
        });

        navigator.mediaSession.setActionHandler('nexttrack', () => {
          playNextRef.current();
        });

        navigator.mediaSession.setActionHandler('seekto', (details) => {
          if (details.seekTime !== undefined) {
            seekRef.current(details.seekTime);
          }
        });

        navigator.mediaSession.setActionHandler('seekbackward', (details) => {
          const skipTime = details.seekOffset || 10;
          seekRef.current(Math.max((audioRef.current?.currentTime || 0) - skipTime, 0));
        });

        navigator.mediaSession.setActionHandler('seekforward', (details) => {
          const skipTime = details.seekOffset || 10;
          seekRef.current(Math.min((audioRef.current?.currentTime || 0) + skipTime, audioRef.current?.duration || 300));
        });

        navigator.mediaSession.setActionHandler('stop', () => {
          setIsPlaying(false);
          if (audioRef.current) audioRef.current.currentTime = 0;
        });
      } catch (err) {
        console.warn('MediaSession configuration warning:', err);
      }
    }
  }, [currentTrack?.id, isPlaying]);

  // Web Audio Setup
  const initWebAudio = () => {
    if (audioCtxRef.current) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyserRef.current = analyser;

      // Dynamics Compressor Node for Loudness Normalization
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-24, ctx.currentTime);
      compressor.knee.setValueAtTime(30, ctx.currentTime);
      compressor.ratio.setValueAtTime(12, ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, ctx.currentTime);
      compressor.release.setValueAtTime(0.25, ctx.currentTime);
      compressorRef.current = compressor;

      // Create 10-band EQ filters (31Hz, 63Hz, 125Hz, 250Hz, 500Hz, 1kHz, 2kHz, 4kHz, 8kHz, 16kHz)
      const freqs = [31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
      const filters = freqs.map((freq, i) => {
        const filter = ctx.createBiquadFilter();
        if (i === 0) filter.type = 'lowshelf';
        else if (i === freqs.length - 1) filter.type = 'highshelf';
        else filter.type = 'peaking';

        filter.frequency.value = freq;
        filter.gain.value = eqGains[i] !== undefined ? eqGains[i] : 0;
        return filter;
      });

      eqFiltersRef.current = filters;

      if (audioRef.current) {
        try {
          const source = ctx.createMediaElementSource(audioRef.current);
          let prevNode: AudioNode = source;
          filters.forEach(filter => {
            prevNode.connect(filter);
            prevNode = filter;
          });
          prevNode.connect(compressor);
          compressor.connect(analyser);
          analyser.connect(ctx.destination);
        } catch {
          // Cross-origin audio or source already connected
        }
      }
    } catch (err) {
      console.error('Web Audio API init error:', err);
    }
  };

  // Synthetic Audio Generator Fallback
  const startSyntheticAudio = () => {
    initWebAudio();
    if (!audioCtxRef.current) return;

    stopSyntheticAudio();
    isSyntheticRef.current = true;

    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, ctx.currentTime);
    gain.gain.setValueAtTime(0.15 * volume, ctx.currentTime);

    if (analyserRef.current) {
      osc.connect(gain);
      gain.connect(analyserRef.current);
      analyserRef.current.connect(ctx.destination);
    } else {
      osc.connect(gain);
      gain.connect(ctx.destination);
    }

    osc.start();
    synthOscRef.current = osc;
    synthGainRef.current = gain;
  };

  const stopSyntheticAudio = () => {
    if (synthOscRef.current) {
      try {
        synthOscRef.current.stop();
        synthOscRef.current.disconnect();
      } catch {}
      synthOscRef.current = null;
    }
    isSyntheticRef.current = false;
  };

  // Sync Volume to HTML Audio & Synthetic Audio
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
    if (synthGainRef.current && audioCtxRef.current) {
      synthGainRef.current.gain.setValueAtTime(isMuted ? 0 : 0.15 * volume, audioCtxRef.current.currentTime);
    }
  }, [volume, isMuted]);

  // Sync Equalizer Filters & Sub-Bass Boost
  useEffect(() => {
    eqFiltersRef.current.forEach((filter, idx) => {
      if (filter && eqGains[idx] !== undefined) {
        let gain = eqGains[idx];
        // Apply extra sub-bass boost to 31Hz and 63Hz (bands 0 and 1)
        if (idx === 0 || idx === 1) {
          gain += (bassBoost / 100) * 8;
        }
        filter.gain.value = gain;
      }
    });
  }, [eqGains, bassBoost]);

  // Sync Loudness Normalization (Compressor)
  useEffect(() => {
    if (compressorRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      if (loudnessNormalization) {
        compressorRef.current.threshold.setValueAtTime(-24, now);
        compressorRef.current.ratio.setValueAtTime(12, now);
      } else {
        compressorRef.current.threshold.setValueAtTime(0, now);
        compressorRef.current.ratio.setValueAtTime(1, now);
      }
    }
  }, [loudnessNormalization]);

  // Sync Playback Speed
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed, currentTrack?.id]);

  // Track playback effect
  useEffect(() => {
    if (!currentTrack || !audioRef.current) return;

    retryCountRef.current = 0;
    setAudioError(null);
    setIsBuffering(true);

    initWebAudio();
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }

    const audio = audioRef.current;
    audio.src = getAudioSource(currentTrack);
    audio.load();

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          startSyntheticAudio();
        });
      }
    }
  }, [currentIndex, currentTrack?.id]);

  const retryCurrentTrack = () => {
    if (!currentTrack || !audioRef.current) return;
    retryCountRef.current = 0;
    setAudioError(null);
    setIsBuffering(true);
    audioRef.current.src = getAudioSource(currentTrack);
    audioRef.current.load();
    if (isPlaying) {
      audioRef.current.play().catch(() => {
        startSyntheticAudio();
      });
    }
  };

  const searchOnlineStreams = async (query: string): Promise<Track[]> => {
    return await OnlineStreamingService.searchOnlineStreams(query);
  };

  const fetchTrendingStreams = async (): Promise<Track[]> => {
    return await OnlineStreamingService.fetchTrendingStreams(12);
  };

  // Handle Play / Pause state sync
  useEffect(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      if (isSyntheticRef.current) {
        startSyntheticAudio();
      } else {
        audioRef.current.play().catch(() => {
          startSyntheticAudio();
        });
      }
    } else {
      audioRef.current.pause();
      stopSyntheticAudio();
    }
  }, [isPlaying]);

  // Playback Auto Next logic
  const playNextAuto = () => {
    if (repeatMode === 'one') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
      return;
    }
    playNext();
  };

  const playTrack = (track: Track, newQueue?: Track[], index?: number) => {
    const targetQueue = newQueue || queue;
    const targetIndex = index !== undefined ? index : targetQueue.findIndex(t => t.id === track.id);

    setQueue(targetQueue);
    setCurrentIndex(targetIndex >= 0 ? targetIndex : 0);
    setIsPlaying(true);

    // Track Recently Played
    setRecentlyPlayedIds(prev => {
      const filtered = prev.filter(id => id !== track.id);
      const next = [track.id, ...filtered].slice(0, 20);
      localStorage.setItem('kplay_recently_played', JSON.stringify(next));
      return next;
    });

    // Track Play Counts
    setPlayCounts(prev => {
      const current = prev[track.id] || track.playsCount || 0;
      const next = { ...prev, [track.id]: current + 1 };
      localStorage.setItem('kplay_play_counts', JSON.stringify(next));
      return next;
    });
  };

  const togglePlayPause = () => {
    setIsPlaying(prev => !prev);
  };

  const playNext = () => {
    if (queue.length === 0) return;
    let nextIdx = currentIndex + 1;
    if (isShuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else if (nextIdx >= queue.length) {
      if (isAutoSmartQueueEnabled) {
        // Auto-recommend and append matching track
        const unqueued = tracks.filter(t => !queue.some(q => q.id === t.id));
        if (unqueued.length > 0) {
          const recommendedTrack = unqueued[Math.floor(Math.random() * unqueued.length)];
          setQueue(prev => [...prev, recommendedTrack]);
          setCurrentIndex(queue.length);
          setIsPlaying(true);
          return;
        }
      }
      nextIdx = 0;
    }
    setCurrentIndex(nextIdx);
    setIsPlaying(true);
  };

  const smartReorderQueue = () => {
    if (queue.length <= 1) return;
    const current = queue[currentIndex];
    const rest = queue.filter((_, idx) => idx !== currentIndex);
    // Sort rest by matching genre of current or artist
    rest.sort((a, b) => {
      if (current) {
        if (a.genre === current.genre && b.genre !== current.genre) return -1;
        if (b.genre === current.genre && a.genre !== current.genre) return 1;
      }
      return 0;
    });
    const newQueue = current ? [current, ...rest] : rest;
    setQueue(newQueue);
    setCurrentIndex(0);
  };


  const playPrev = () => {
    if (queue.length === 0) return;
    if (currentTime > 4) {
      seek(0);
      return;
    }
    let prevIdx = currentIndex - 1;
    if (prevIdx < 0) {
      prevIdx = queue.length - 1;
    }
    setCurrentIndex(prevIdx);
    setIsPlaying(true);
  };

  const seek = (time: number) => {
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const setVolume = (vol: number) => {
    setVolumeState(vol);
    if (isMuted && vol > 0) setIsMuted(false);
  };

  const toggleMute = () => {
    setIsMuted(prev => !prev);
  };

  const toggleShuffle = () => {
    setIsShuffle(prev => !prev);
  };

  const toggleRepeat = () => {
    const modes: RepeatMode[] = ['off', 'all', 'one'];
    const currentIdx = modes.indexOf(repeatMode);
    const nextMode = modes[(currentIdx + 1) % modes.length];
    setRepeatMode(nextMode);
  };

  const toggleFavorite = (trackId: string) => {
    setTracks(prev => {
      const updated = prev.map(t => t.id === trackId ? { ...t, isFavorite: !t.isFavorite } : t);
      // Persist favorite IDs to localStorage
      const favIds = updated.filter(t => t.isFavorite).map(t => t.id);
      localStorage.setItem('kplay_favorites', JSON.stringify(favIds));
      return updated;
    });
    setQueue(prev => prev.map(t => t.id === trackId ? { ...t, isFavorite: !t.isFavorite } : t));
  };

  // Equalizer helpers
  const setEqGain = (bandIndex: number, gain: number) => {
    setEqGains(prev => {
      const next = [...prev];
      next[bandIndex] = gain;
      return next;
    });
    setActivePresetId('custom');
  };

  const applyEqPreset = (preset: EQPreset) => {
    setEqGains(preset.gains);
    setActivePresetId(preset.id);
  };

  // Frequency Data for Visualizer
  const getFrequencyData = (): Uint8Array => {
    if (!analyserRef.current) {
      const dummy = new Uint8Array(32);
      if (isPlaying) {
        const time = Date.now() / 100;
        for (let i = 0; i < 32; i++) {
          dummy[i] = Math.floor(80 + Math.sin(time + i * 0.4) * 60 + Math.random() * 40);
        }
      }
      return dummy;
    }
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);
    return dataArray;
  };

  // Android Permission Request
  const requestAndroidPermission = async () => {
    setPermissionStatus('granted');
    localStorage.setItem('kplay_permission_granted', 'true');
    await scanDeviceDirectory();
  };

  // Scan Device Directory (via Directory Picker or File Input)
  const scanDeviceDirectory = async () => {
    setIsScanning(true);
    setScanProgress(0);

    try {
      if ('showDirectoryPicker' in window) {
        const dirHandle = await (window as unknown as { showDirectoryPicker: () => Promise<FileSystemDirectoryHandle> }).showDirectoryPicker();
        const files: File[] = [];

        async function collectFiles(handle: FileSystemDirectoryHandle) {
          for await (const entry of (handle as unknown as AsyncIterable<FileSystemHandle>)) {
            if (entry.kind === 'file') {
              const fileHandle = entry as unknown as FileSystemFileHandle;
              const file = await fileHandle.getFile();
              if (file.type.startsWith('audio/') || file.name.match(/\.(mp3|wav|flac|m4a|ogg|aac|opus)$/i)) {
                files.push(file);
              }
            } else if (entry.kind === 'directory') {
              await collectFiles(entry as unknown as FileSystemDirectoryHandle);
            }
          }
        }

        await collectFiles(dirHandle);

        if (files.length > 0) {
          await importLocalFiles(files);
        }
      } else {
        // Fallback file input prompt
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'audio/*,.mp3,.flac,.wav,.m4a,.aac,.ogg';
        input.multiple = true;
        input.onchange = (e) => {
          const target = e.target as HTMLInputElement;
          if (target.files && target.files.length > 0) {
            importLocalFiles(target.files);
          }
        };
        input.click();
      }
    } catch (err) {
      console.warn('Directory scan cancelled or error:', err);
    } finally {
      setIsScanning(false);
      setScanProgress(100);
    }
  };

  // Import Local Audio Files with ID3 metadata parsing & IndexedDB storage
  const importLocalFiles = async (files: FileList | File[]) => {
    setIsScanning(true);
    setScanProgress(10);

    try {
      const newTracks = await processAudioFiles(files, (processed, total) => {
        setScanProgress(Math.round((processed / total) * 100));
      });

      if (newTracks.length > 0) {
        setTracks(prev => {
          const existingIds = new Set(prev.map(t => t.id));
          const uniqueNew = newTracks.filter(t => !existingIds.has(t.id));
          return [...uniqueNew, ...prev];
        });
        setQueue(prev => {
          const existingIds = new Set(prev.map(t => t.id));
          const uniqueNew = newTracks.filter(t => !existingIds.has(t.id));
          return [...uniqueNew, ...prev];
        });

        setPermissionStatus('granted');
        localStorage.setItem('kplay_permission_granted', 'true');
        playTrack(newTracks[0]);
      }
    } catch (err) {
      console.error('Error importing local audio files:', err);
    } finally {
      setIsScanning(false);
      setScanProgress(100);
    }
  };

  // Rescan Library
  const rescanLocalLibrary = () => {
    scanDeviceDirectory();
  };

  // Playlist handlers
  const createPlaylist = (name: string, description: string) => {
    const newPl: Playlist = {
      id: `pl-${Date.now()}`,
      name,
      description,
      coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
      trackIds: [],
      createdAt: new Date().toISOString().split('T')[0],
      isCustom: true
    };
    setPlaylists(prev => {
      const updated = [newPl, ...prev];
      localStorage.setItem('kplay_playlists', JSON.stringify(updated));
      return updated;
    });
  };

  const addTrackToPlaylist = (playlistId: string, trackId: string) => {
    setPlaylists(prev => {
      const updated = prev.map(pl => {
        if (pl.id === playlistId && !pl.trackIds.includes(trackId)) {
          return { ...pl, trackIds: [...pl.trackIds, trackId] };
        }
        return pl;
      });
      localStorage.setItem('kplay_playlists', JSON.stringify(updated));
      return updated;
    });
  };

  const removeTrackFromPlaylist = (playlistId: string, trackId: string) => {
    setPlaylists(prev => {
      const updated = prev.map(pl => {
        if (pl.id === playlistId) {
          return { ...pl, trackIds: pl.trackIds.filter(id => id !== trackId) };
        }
        return pl;
      });
      localStorage.setItem('kplay_playlists', JSON.stringify(updated));
      return updated;
    });
  };

  const deletePlaylist = (playlistId: string) => {
    setPlaylists(prev => {
      const updated = prev.filter(pl => pl.id !== playlistId);
      localStorage.setItem('kplay_playlists', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AudioContext.Provider value={{
      currentScreen,
      setCurrentScreen,
      tracks,
      albums,
      artists,
      playlists,
      queue,
      currentIndex,
      currentTrack,
      isPlaying,
      isBuffering,
      audioError,
      streamQuality,
      setStreamQuality,
      retryCurrentTrack,
      searchOnlineStreams,
      fetchTrendingStreams,
      streamingProviders,
      currentTime,
      duration,
      volume,
      isMuted,
      isShuffle,
      repeatMode,
      permissionStatus,
      requestAndroidPermission,
      scanDeviceDirectory,
      isNowPlayingOpen,
      setIsNowPlayingOpen,
      isLyricsOverlayOpen,
      setIsLyricsOverlayOpen,
      isEqOpen,
      setIsEqOpen,
      isCreatePlaylistOpen,
      setIsCreatePlaylistOpen,
      isSmartMixOpen,
      setIsSmartMixOpen,
      isSmartQueueOpen,
      setIsSmartQueueOpen,
      isAutoSmartQueueEnabled,
      setIsAutoSmartQueueEnabled,
      nowPlayingView,

      setNowPlayingView,
      playTrack,
      togglePlayPause,
      playNext,
      playPrev,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      toggleRepeat,
      toggleFavorite,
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
      getFrequencyData,
      importLocalFiles,
      isScanning,
      scanProgress,
      rescanLocalLibrary,
      createPlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      deletePlaylist,
      glowIntensity,
      setGlowIntensity,
      glassTransparency,
      setGlassTransparency,
      crossfadeSec,
      setCrossfadeSec,
      colorSpillEnabled,
      setColorSpillEnabled,
      amoledPureBlack,
      setAmoledPureBlack,
      audioEngineDriver,
      setAudioEngineDriver,
      searchQuery,
      setSearchQuery,
      recentlyPlayedIds,
      playCounts,
      recentSearches,
      addRecentSearch,
      removeRecentSearch,
      clearRecentSearches,
      selectedArtistForView,
      setSelectedArtistForView,
      selectedAlbumForView,
      setSelectedAlbumForView,
      selectedPlaylistForView,
      setSelectedPlaylistForView,
      openArtistInLibrary,
      openAlbumInLibrary,
      openPlaylistInLibrary,
      addToQueue,
      playNextInQueue,
      removeFromQueue,
      clearQueue,
      reorderQueue,
      smartReorderQueue,
      sleepTimerMinutes,
      setSleepTimerMinutes,
      sleepTimerRemainingSec,
      triggerHaptic
    }}>
      {children}
    </AudioContext.Provider>
  );
};

export const useAudioPlayer = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudioPlayer must be used within an AudioProvider');
  }
  return context;
};
