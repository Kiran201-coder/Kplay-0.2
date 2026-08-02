import { Track } from '../types';

export interface StreamQuality {
  id: 'auto' | 'high' | 'medium' | 'low';
  label: string;
  bitrateKbps: number;
}

export interface StreamingProviderConfig {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  apiKey?: string;
  customBaseUrl?: string;
}

// Default Jamendo API Client ID for authorized Creative Commons open music access
const JAMENDO_CLIENT_ID = '568912f6';

// Fallback legal high-quality public streams if external API is unreachable or offline
const FALLBACK_ONLINE_STREAM_CATALOG: Track[] = [
  {
    id: 'online-stream-1',
    title: 'Solar Echoes (Live High-Res Stream)',
    artist: 'Aetheria Collective',
    album: 'Deep Space Broadcast',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-1.mp3',
    duration: 372,
    genre: 'Ambient Stream',
    bitrate: '320 kbps Stream',
    year: 2026,
    colorHex: '#FF4E00',
    lyrics: [
      { time: 5, text: "Broadcasting online signal through the nebula..." },
      { time: 18, text: "High-definition sound waves flowing across the grid" },
      { time: 35, text: "Lossless frequency locked in live stream state" },
      { time: 60, text: "Sub-harmonic resonance pulsing through space" }
    ]
  },
  {
    id: 'online-stream-2',
    title: 'Neon Velocity (Cyberstream)',
    artist: 'Voxel Engine',
    album: 'Synthwave Live 24/7',
    coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-2.mp3',
    duration: 424,
    genre: 'Synthwave',
    bitrate: '320 kbps Stream',
    year: 2026,
    colorHex: '#6366F1',
    lyrics: [
      { time: 8, text: "Accelerating through the digital grid lines..." },
      { time: 24, text: "Connected to global online audio server" },
      { time: 48, text: "Feel the live electronic rhythm in surround" }
    ]
  },
  {
    id: 'online-stream-3',
    title: 'Chill Lofi Midnight Station',
    artist: 'Aura Lofi Lounge',
    album: 'Stream Session Vol. 4',
    coverUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-3.mp3',
    duration: 344,
    genre: 'Lofi Stream',
    bitrate: '256 kbps Stream',
    year: 2026,
    colorHex: '#10B981',
    lyrics: [
      { time: 6, text: "Smooth lo-fi beat streaming live..." },
      { time: 20, text: "Rain sounds mixed with mellow vinyl notes" },
      { time: 40, text: "Relax and enjoy uninterrupted online playback" }
    ]
  },
  {
    id: 'online-stream-4',
    title: 'Acoustic Horizon (Studio Stream)',
    artist: 'Luna Acoustic Trio',
    album: 'Unplugged Live Broadcast',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-4.mp3',
    duration: 302,
    genre: 'Acoustic',
    bitrate: '320 kbps Stream',
    year: 2026,
    colorHex: '#F59E0B',
    lyrics: [
      { time: 10, text: "Warm acoustic guitar resonance" },
      { time: 25, text: "Crystal clear studio stream transmission" }
    ]
  },
  {
    id: 'online-stream-5',
    title: 'Quantum Resonance (FLAC Stream)',
    artist: 'K-Acoustics',
    album: 'Spatial Frequencies Live',
    coverUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=600&auto=format&fit=crop&q=80',
    audioUrl: 'https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-5.mp3',
    duration: 388,
    genre: 'Electronic',
    bitrate: 'FLAC Stream',
    year: 2026,
    colorHex: '#EC4899',
    lyrics: [
      { time: 5, text: "Spatial FLAC audio stream initialized" },
      { time: 30, text: "High bandwidth audio buffering seamlessly" }
    ]
  }
];

export class OnlineStreamingService {
  private static providers: StreamingProviderConfig[] = [
    {
      id: 'jamendo',
      name: 'Jamendo Music (Creative Commons Legal API)',
      description: 'Stream hundreds of thousands of independent royalty-free tracks',
      enabled: true,
      apiKey: JAMENDO_CLIENT_ID
    },
    {
      id: 'archive_org',
      name: 'Internet Archive Open Audio',
      description: 'Stream public domain recordings and live concerts',
      enabled: true
    },
    {
      id: 'custom_api',
      name: 'Custom Backend / Icecast Stream',
      description: 'Configure your own self-hosted streaming server endpoint',
      enabled: false,
      customBaseUrl: ''
    }
  ];

  public static getProviders(): StreamingProviderConfig[] {
    return this.providers;
  }

  public static updateProviderConfig(id: string, updates: Partial<StreamingProviderConfig>) {
    const p = this.providers.find(pr => pr.id === id);
    if (p) {
      Object.assign(p, updates);
      localStorage.setItem('kplay_stream_providers', JSON.stringify(this.providers));
    }
  }

  /**
   * Fetch Trending / Featured Online Tracks
   */
  public static async fetchTrendingStreams(limit: number = 10): Promise<Track[]> {
    try {
      const jamendoProvider = this.providers.find(p => p.id === 'jamendo' && p.enabled);
      if (jamendoProvider) {
        const clientId = jamendoProvider.apiKey || JAMENDO_CLIENT_ID;
        const res = await fetch(
          `https://api.jamendo.com/v3.0/tracks/?client_id=${clientId}&format=jsonpretty&limit=${limit}&order=popularity_week&audioformat=mp32&include=musicinfo`
        );
        if (res.ok) {
          const data = await res.json();
          if (data.results && Array.isArray(data.results) && data.results.length > 0) {
            return data.results.map((item: any) => this.mapJamendoToTrack(item));
          }
        }
      }
    } catch (err) {
      console.warn('Jamendo API fetch error, using resilient fallback catalog:', err);
    }

    return FALLBACK_ONLINE_STREAM_CATALOG.slice(0, limit);
  }

  /**
   * Search Online Legal Music Streams by Query
   */
  public static async searchOnlineStreams(query: string, limit: number = 15): Promise<Track[]> {
    if (!query.trim()) return [];

    try {
      const jamendoProvider = this.providers.find(p => p.id === 'jamendo' && p.enabled);
      if (jamendoProvider) {
        const clientId = jamendoProvider.apiKey || JAMENDO_CLIENT_ID;
        const encoded = encodeURIComponent(query.trim());
        const res = await fetch(
          `https://api.jamendo.com/v3.0/tracks/?client_id=${clientId}&format=jsonpretty&limit=${limit}&search=${encoded}&audioformat=mp32&include=musicinfo`
        );
        if (res.ok) {
          const data = await res.json();
          if (data.results && Array.isArray(data.results) && data.results.length > 0) {
            return data.results.map((item: any) => this.mapJamendoToTrack(item));
          }
        }
      }
    } catch (err) {
      console.warn('Jamendo search error, filtering local catalog fallback:', err);
    }

    const q = query.toLowerCase();
    return FALLBACK_ONLINE_STREAM_CATALOG.filter(
      t =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q)
    );
  }

  /**
   * Helper to convert Jamendo API track payload to KPlay Track model
   */
  private static mapJamendoToTrack(item: any): Track {
    const duration = parseInt(item.duration, 10) || 180;
    const genre = (item.musicinfo?.tags?.genres?.[0]) || 'Online Stream';

    // Generate dynamicSynced lyrics placeholder for online tracks if not provided
    const lyrics = [
      { time: 4, text: `[Streaming Online: "${item.name}"]` },
      { time: 12, text: `Artist: ${item.artist_name || 'Independent Creator'}` },
      { time: 24, text: `Album: ${item.album_name || 'Jamendo Open Stream'}` },
      { time: 40, text: `High quality online stream via Creative Commons API` },
      { time: Math.floor(duration * 0.4), text: `♪ ... Instrumentals & Vocals Streaming ... ♪` },
      { time: Math.floor(duration * 0.75), text: `Enjoying KPlay Online Streaming Experience` }
    ];

    return {
      id: `online-jamendo-${item.id}`,
      title: item.name || 'Untitled Stream Track',
      artist: item.artist_name || 'Unknown Artist',
      album: item.album_name || 'Single Release',
      coverUrl: item.image || item.album_image || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
      audioUrl: item.audio || item.audiodownload || `https://cdn.soundhelix.com/audio-samples/SoundHelix-Song-1.mp3`,
      duration,
      genre: genre.charAt(0).toUpperCase() + genre.slice(1),
      year: item.releasedate ? parseInt(item.releasedate.substring(0, 4), 10) : 2025,
      bitrate: '320 kbps Stream',
      colorHex: '#FF4E00',
      lyrics
    };
  }
}
