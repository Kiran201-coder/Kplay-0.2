import { Track, Album, Artist, Playlist, EQPreset, LocalFolder } from '../types';

export const INITIAL_TRACKS: Track[] = [
  {
    id: 'track-1',
    title: 'Neon Horizon',
    artist: 'CyberPulse',
    album: 'Vision City 2099',
    coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-1.mp3',
    duration: 372,
    genre: 'Synthwave',
    year: 2025,
    bitrate: '24-bit / 96kHz FLAC',
    isFavorite: true,
    folderPath: '/storage/emulated/0/Music/Lossless/Synthwave',
    colorHex: '#FF4E00',
    addedAt: '2026-07-28',
    playsCount: 142,
    lyrics: [
      { time: 5, text: "Blinking neon lights in the glass metropolis..." },
      { time: 14, text: "Shadows dance across the translucent dark" },
      { time: 24, text: "Fading through the spatial pulse of night" },
      { time: 36, text: "We collide in high frequency colors" },
      { time: 48, text: "[Synth Solo - Spatial FX Audio Active]" },
      { time: 65, text: "Echoes of tomorrow call from the horizon" },
      { time: 82, text: "Infinite velocity beneath the AMOLED sky" },
      { time: 105, text: "Hold the electric glow inside your soul" },
      { time: 130, text: "Until dawn breaking into crystal sound..." }
    ]
  },
  {
    id: 'track-2',
    title: 'Midnight Glass Drive',
    artist: 'Aura Soundscapes',
    album: 'AMOLED Nights',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-2.mp3',
    duration: 424,
    genre: 'Chill Lofi',
    year: 2026,
    bitrate: '320 kbps MP3',
    isFavorite: true,
    folderPath: '/storage/emulated/0/Music/Lofi',
    colorHex: '#6366F1',
    addedAt: '2026-07-29',
    playsCount: 98,
    lyrics: [
      { time: 4, text: "Raindrops dripping on the tinted glass frame..." },
      { time: 15, text: "Lo-fi vinyl hiss warm inside the ambient car" },
      { time: 28, text: "Cruising down empty urban expressways" },
      { time: 42, text: "Deep bass frequency soothing the mind" },
      { time: 60, text: "Take a breath, slow down time..." },
      { time: 85, text: "Midnight static and gentle piano chords" }
    ]
  },
  {
    id: 'track-3',
    title: 'Quantum Resonance',
    artist: 'K-Acoustics',
    album: 'Spatial Frequencies',
    coverUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-3.mp3',
    duration: 344,
    genre: 'Ambient',
    year: 2026,
    bitrate: 'FLAC 16-bit / 44.1kHz',
    isFavorite: false,
    folderPath: '/storage/emulated/0/Music/Ambient',
    colorHex: '#10B981',
    addedAt: '2026-07-25',
    playsCount: 64,
    lyrics: [
      { time: 6, text: "(Harmonic overtone frequencies rising)" },
      { time: 22, text: "Resonating crystal glass spheres in 3D" },
      { time: 45, text: "Pure spatial audio dimension unlocked" },
      { time: 70, text: "Sub-bass immersion floating in vacuum" }
    ]
  },
  {
    id: 'track-4',
    title: 'Cybernetic Heartbeat',
    artist: 'Voxel Engine',
    album: 'Neural Drift',
    coverUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-4.mp3',
    duration: 302,
    genre: 'Cyberpunk',
    year: 2025,
    bitrate: '320 kbps MP3',
    isFavorite: true,
    folderPath: '/storage/emulated/0/Music/Lossless/Cyberpunk',
    colorHex: '#EC4899',
    addedAt: '2026-07-30',
    playsCount: 210,
    lyrics: [
      { time: 8, text: "Digital pulse racing through fiber optic veins" },
      { time: 20, text: "Heavy analog synth distortion tearing through" },
      { time: 35, text: "System overload... core temperature rising" },
      { time: 55, text: "Break the firewall and feel the rhythm take control" }
    ]
  },
  {
    id: 'track-5',
    title: 'Solar Odyssey',
    artist: 'Helios Sphere',
    album: 'Starlight Audio',
    coverUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-5.mp3',
    duration: 388,
    genre: 'Electronic',
    year: 2024,
    bitrate: '24-bit / 192kHz DSD',
    isFavorite: false,
    folderPath: '/storage/emulated/0/Music/HiRes',
    colorHex: '#F59E0B',
    addedAt: '2026-07-20',
    playsCount: 88,
    lyrics: [
      { time: 10, text: "Drifting past orbital rings of gold..." },
      { time: 30, text: "Solar flare radiating orange energy" },
      { time: 60, text: "Gravitational pulse pulling into the rhythm" }
    ]
  },
  {
    id: 'track-6',
    title: 'Prism Velocity',
    artist: 'CyberPulse',
    album: 'Vision City 2099',
    coverUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-8.mp3',
    duration: 290,
    genre: 'Synthwave',
    year: 2025,
    bitrate: '24-bit / 96kHz FLAC',
    isFavorite: true,
    folderPath: '/storage/emulated/0/Music/Lossless/Synthwave',
    colorHex: '#FF4E00',
    addedAt: '2026-07-27',
    playsCount: 176,
    lyrics: [
      { time: 5, text: "Refracting light inside translucent prism" },
      { time: 25, text: "Accelerating past 120 beats per minute" },
      { time: 50, text: "Pure velocity carrying us beyond gravity" }
    ]
  },
  {
    id: 'track-7',
    title: 'Velvet Raindrops',
    artist: 'Aura Soundscapes',
    album: 'AMOLED Nights',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-7.mp3',
    duration: 315,
    genre: 'Chill Lofi',
    year: 2026,
    bitrate: '320 kbps MP3',
    isFavorite: false,
    folderPath: '/storage/emulated/0/Music/Lofi',
    colorHex: '#8B5CF6',
    addedAt: '2026-07-22',
    playsCount: 52
  },
  {
    id: 'track-8',
    title: 'Deep Ocean Sub-Bass',
    artist: 'Abyssal Beats',
    album: 'Hydro Dynamics',
    coverUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-9.mp3',
    duration: 410,
    genre: 'EDM',
    year: 2025,
    bitrate: 'FLAC 24-bit',
    isFavorite: true,
    folderPath: '/storage/emulated/0/Music/EDM',
    colorHex: '#06B6D4',
    addedAt: '2026-07-31',
    playsCount: 310
  }
];

export const INITIAL_ALBUMS: Album[] = [
  {
    id: 'alb-1',
    title: 'Vision City 2099',
    artist: 'CyberPulse',
    coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    year: 2025,
    trackCount: 12,
    genre: 'Synthwave'
  },
  {
    id: 'alb-2',
    title: 'AMOLED Nights',
    artist: 'Aura Soundscapes',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
    year: 2026,
    trackCount: 9,
    genre: 'Chill Lofi'
  },
  {
    id: 'alb-3',
    title: 'Neural Drift',
    artist: 'Voxel Engine',
    coverUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=600&auto=format&fit=crop&q=80',
    year: 2025,
    trackCount: 14,
    genre: 'Cyberpunk'
  },
  {
    id: 'alb-4',
    title: 'Spatial Frequencies',
    artist: 'K-Acoustics',
    coverUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    year: 2026,
    trackCount: 8,
    genre: 'Ambient'
  }
];

export const INITIAL_ARTISTS: Artist[] = [
  {
    id: 'art-1',
    name: 'CyberPulse',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
    trackCount: 18,
    albumCount: 2,
    genre: 'Synthwave'
  },
  {
    id: 'art-2',
    name: 'Aura Soundscapes',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80',
    trackCount: 24,
    albumCount: 3,
    genre: 'Chill Lofi'
  },
  {
    id: 'art-3',
    name: 'Voxel Engine',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&auto=format&fit=crop&q=80',
    trackCount: 14,
    albumCount: 1,
    genre: 'Cyberpunk'
  },
  {
    id: 'art-4',
    name: 'K-Acoustics',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80',
    trackCount: 10,
    albumCount: 1,
    genre: 'Ambient'
  }
];

export const INITIAL_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-fav',
    name: 'Favorites',
    description: 'Your liked high-fidelity tracks',
    coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    trackIds: ['track-1', 'track-2', 'track-4', 'track-6', 'track-8'],
    createdAt: '2026-07-01',
    isCustom: false
  },
  {
    id: 'pl-1',
    name: 'AMOLED Night Drive',
    description: 'Deep spatial synths & neon lighting beats',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
    trackIds: ['track-1', 'track-2', 'track-6'],
    createdAt: '2026-07-15',
    isCustom: true
  },
  {
    id: 'pl-2',
    name: 'Lossless Focus FLAC',
    description: 'Ultra high-definition audio session',
    coverUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    trackIds: ['track-1', 'track-3', 'track-5', 'track-8'],
    createdAt: '2026-07-20',
    isCustom: true
  },
  {
    id: 'pl-3',
    name: 'Cyberpunk Workout',
    description: 'Aggressive electronic sub-bass and fast tempo',
    coverUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=600&auto=format&fit=crop&q=80',
    trackIds: ['track-4', 'track-6', 'track-8'],
    createdAt: '2026-07-22',
    isCustom: true
  }
];

export const LOCAL_FOLDERS: LocalFolder[] = [
  {
    name: 'Lossless',
    path: '/storage/emulated/0/Music/Lossless',
    trackCount: 14,
    size: '1.2 GB'
  },
  {
    name: 'Lofi',
    path: '/storage/emulated/0/Music/Lofi',
    trackCount: 8,
    size: '320 MB'
  },
  {
    name: 'Downloads',
    path: '/storage/emulated/0/Download',
    trackCount: 22,
    size: '890 MB'
  },
  {
    name: 'HiRes_DSD',
    path: '/storage/emulated/0/Music/HiRes',
    trackCount: 5,
    size: '2.4 GB'
  }
];

export const EQ_PRESETS: EQPreset[] = [
  { id: 'flat', name: 'Flat / Studio', gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'bassboost', name: 'Bass Boost', gains: [10, 8, 6, 3, 1, 0, 0, 0, 0, 0] },
  { id: 'vocal', name: 'Vocal', gains: [-2, -1, 1, 4, 7, 6, 4, 2, 1, 0] },
  { id: 'rock', name: 'Rock', gains: [7, 5, 3, 1, -1, 1, 3, 5, 7, 6] },
  { id: 'pop', name: 'Pop', gains: [-1, 2, 5, 6, 4, 1, -1, 2, 4, 3] },
  { id: 'classical', name: 'Classical', gains: [5, 4, 3, 2, -1, -1, 1, 3, 4, 5] },
  { id: 'electronic', name: 'Electronic', gains: [6, 5, 3, 1, 0, 2, 4, 6, 8, 7] },
  { id: 'cyberpunk', name: 'Cyberpunk Bass', gains: [8, 7, 5, 2, 1, 3, 5, 7, 8, 9] },
  { id: 'acoustic', name: 'Acoustic', gains: [3, 2, 2, 4, 5, 6, 5, 4, 3, 2] }
];

export const MOOD_MIXES: {
  id: 'chill' | 'focus' | 'workout' | 'nightdrive';
  name: string;
  subtitle: string;
  gradient: string;
  iconName: string;
  genres: string[];
  description: string;
  coverUrl: string;
}[] = [
  {
    id: 'chill',
    name: 'Chill & Ambient',
    subtitle: 'Lo-fi, Acoustic & Gentle Synths',
    gradient: 'from-sky-500/30 via-indigo-600/30 to-purple-800/40',
    iconName: 'Coffee',
    genres: ['Ambient', 'Lofi', 'Acoustic', 'Chill'],
    description: 'Calm acoustic acoustics, ambient pads & relaxed tempos for unwinding.',
    coverUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'focus',
    name: 'Deep Focus & Flow',
    subtitle: 'Instrumental & Binaural Resonance',
    gradient: 'from-emerald-500/30 via-teal-600/30 to-cyan-900/40',
    iconName: 'Brain',
    genres: ['Ambient', 'Electronic', 'Classical', 'Instrumental'],
    description: 'Steady rhythm, zero lyric distraction & crystal-clear audio clarity.',
    coverUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'workout',
    name: 'Power Workout',
    subtitle: 'Aggressive Sub-Bass & Fast BPM',
    gradient: 'from-[#FF4E00]/30 via-red-600/30 to-amber-700/40',
    iconName: 'Dumbbell',
    genres: ['Cyberpunk', 'Electronic', 'Synthwave', 'Rock'],
    description: 'High energy, heavy basslines & motivating rhythms to maximize performance.',
    coverUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'nightdrive',
    name: 'AMOLED Night Drive',
    subtitle: 'Neon Retrowave & Dark Synths',
    gradient: 'from-purple-600/30 via-pink-600/30 to-blue-900/40',
    iconName: 'Car',
    genres: ['Synthwave', 'Cyberpunk', 'Electronic', 'Retrowave'],
    description: 'Cinematic dark synth textures designed for midnight driving.',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80'
  }
];

