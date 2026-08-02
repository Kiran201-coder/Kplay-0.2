import React from 'react';
import {
  Play,
  Sparkles,
  FolderDown,
  Zap,
  Heart,
  Disc,
  Music,
  ChevronRight,
  History,
  TrendingUp,
  Clock,
  Radio,
  User,
  ListMusic
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { useSettings } from '../context/SettingsContext';
import { getCornerStyle } from '../utils/cornerGeometry';
import { TrackItem } from '../components/TrackItem';
import { MadeForYouSection } from '../components/MadeForYouSection';
import { Track } from '../types';
import { motion } from 'motion/react';

export const HomeScreen: React.FC = () => {
  const { settings } = useSettings();
  const {
    tracks,
    albums,
    artists,
    playlists,
    playTrack,
    setCurrentScreen,
    setIsCreatePlaylistOpen,
    setIsSmartMixOpen,
    setIsSmartQueueOpen,
    isScanning,
    scanProgress,
    rescanLocalLibrary,
    permissionStatus,
    requestAndroidPermission,
    importLocalFiles,
    recentlyPlayedIds,
    playCounts,
    openArtistInLibrary,
    openAlbumInLibrary,
    openPlaylistInLibrary
  } = useAudioPlayer();

  const [homeTab, setHomeTab] = React.useState<'overview' | 'made_for_you'>('overview');


  // Compute Recently Played Tracks from context
  const recentlyPlayedTracks = React.useMemo(() => {
    const found: Track[] = [];
    for (const id of recentlyPlayedIds) {
      const t = tracks.find(tr => tr.id === id);
      if (t) found.push(t);
    }
    return found.length > 0 ? found : tracks.slice(0, 6);
  }, [recentlyPlayedIds, tracks]);

  // Compute Most Played Tracks from playCounts
  const mostPlayedTracks = React.useMemo(() => {
    return [...tracks].sort((a, b) => {
      const countA = playCounts[a.id] ?? a.playsCount ?? 0;
      const countB = playCounts[b.id] ?? b.playsCount ?? 0;
      return countB - countA;
    }).slice(0, 6);
  }, [tracks, playCounts]);

  // Compute Recently Added Tracks
  const recentlyAddedTracks = React.useMemo(() => {
    return [...tracks].slice(-6).reverse();
  }, [tracks]);

  const favoriteTracks = React.useMemo(() => {
    return tracks.filter(t => t.isFavorite);
  }, [tracks]);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      importLocalFiles(e.target.files);
    }
  };

  return (
    <div className="space-y-6 pb-32">
      {/* Hero Greeting Banner */}
      <div
        style={getCornerStyle(settings, 'heroCard')}
        className="relative overflow-hidden bg-white/5 backdrop-blur-2xl border border-white/10 p-6 shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#FF4E00]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF4E00] bg-[#FF4E00]/10 border border-[#FF4E00]/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Zap className="w-3 h-3" /> Hi-Fi Audio Engine
            </span>
            <span className="text-xs text-white/40 font-mono">
              {tracks.length} Local Tracks
            </span>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-white">
            KPlay Discovery
          </h2>
          <p className="text-xs text-white/60 leading-relaxed max-w-xs">
            Pure AMOLED frosted glassmorphism local audio player with 3D spatial equalizer.
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsSmartMixOpen(true)}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-[#FF4E00] text-white font-bold text-xs shadow-lg hover:opacity-90 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-200" /> AI Smart Mix
            </motion.button>
            <button
              onClick={() => setIsSmartQueueOpen(true)}
              className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-white font-semibold text-xs hover:bg-white/20 transition-all flex items-center gap-1.5"
            >
              <ListMusic className="w-3.5 h-3.5 text-indigo-300" /> Smart Queue
            </button>
            <button
              onClick={rescanLocalLibrary}
              disabled={isScanning}
              className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/70 hover:text-white font-medium text-xs flex items-center gap-1.5 transition-colors"
            >
              <FolderDown className="w-3.5 h-3.5" />
              {isScanning ? `Scanning ${scanProgress}%` : 'Scan'}
            </button>
          </div>
        </div>
      </div>

      {/* Top Section View Tabs */}
      <div className="flex items-center gap-2 p-1 bg-white/5 border border-white/10 rounded-2xl">
        <button
          onClick={() => setHomeTab('overview')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            homeTab === 'overview'
              ? 'bg-[#FF4E00] text-white shadow-lg shadow-orange-500/30'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Zap className="w-3.5 h-3.5" /> Discovery Home
        </button>
        <button
          onClick={() => setHomeTab('made_for_you')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            homeTab === 'made_for_you'
              ? 'bg-gradient-to-r from-purple-600 to-[#FF4E00] text-white shadow-lg shadow-purple-600/30'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-300" /> Made For You & Moods
        </button>
      </div>

      {/* Android Storage Permission Prompt */}
      {permissionStatus !== 'granted' && (
        <div className="rounded-3xl bg-indigo-950/40 border border-indigo-500/30 p-5 backdrop-blur-xl flex items-center justify-between">
          <div className="space-y-1 max-w-xs">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Android Storage Access</span>
            <h4 className="text-sm font-bold text-white">Grant Access to Local Audio</h4>
            <p className="text-xs text-white/60">Allow KPlay to scan /Music and audio directories on your device for local MP3/FLAC music.</p>
          </div>
          <button
            onClick={requestAndroidPermission}
            className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shrink-0 transition-colors"
          >
            Grant Access
          </button>
        </div>
      )}

      {/* View Content Switcher */}
      {homeTab === 'made_for_you' ? (
        <MadeForYouSection />
      ) : (
        <>


      {/* 1. RECENTLY PLAYED */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-[#FF4E00]" /> Recently Played
          </h3>
          <button
            onClick={() => setCurrentScreen('library')}
            className="text-xs font-semibold text-white/40 hover:text-[#FF4E00] flex items-center transition-colors"
          >
            See All <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {recentlyPlayedTracks.map((track) => (
            <div
              key={track.id}
              onClick={() => playTrack(track, recentlyPlayedTracks)}
              className="group relative flex items-center gap-2.5 p-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#FF4E00]/50 backdrop-blur-lg transition-all cursor-pointer overflow-hidden shadow-sm"
            >
              <img
                src={track.coverUrl}
                alt={track.title}
                className="w-10 h-10 rounded-xl object-cover shrink-0 border border-white/10"
              />
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-bold text-white truncate group-hover:text-[#FF4E00] transition-colors">
                  {track.title}
                </h4>
                <p className="text-[10px] text-white/40 truncate">{track.artist}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. MOST PLAYED */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" /> Most Played Tracks
          </h3>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          {mostPlayedTracks.map((track) => {
            const count = playCounts[track.id] ?? track.playsCount ?? 0;
            return (
              <div
                key={track.id}
                onClick={() => playTrack(track, mostPlayedTracks)}
                className="shrink-0 w-36 group cursor-pointer"
              >
                <div className="relative w-36 h-36 rounded-2xl overflow-hidden border border-white/15 shadow-xl group-hover:border-[#FF4E00]/50 transition-all">
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[9px] font-mono font-bold text-emerald-400 border border-emerald-500/30">
                    {count} Plays
                  </div>
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-[#FF4E00] text-white flex items-center justify-center shadow-lg">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </div>
                  </div>
                </div>
                <h4 className="text-xs font-bold text-white truncate mt-2 group-hover:text-[#FF4E00] transition-colors">
                  {track.title}
                </h4>
                <p className="text-[10px] text-neutral-400 truncate">{track.artist}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. YOUR PLAYLISTS */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <ListMusic className="w-4 h-4 text-amber-400" /> Your Playlists
          </h3>
          <button
            onClick={() => setIsCreatePlaylistOpen(true)}
            className="text-xs font-bold text-[#FF4E00] hover:underline"
          >
            + New Playlist
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {playlists.map((pl) => (
            <div
              key={pl.id}
              onClick={() => openPlaylistInLibrary(pl)}
              className="p-3 rounded-2xl bg-neutral-900/60 border border-white/10 hover:border-[#FF4E00]/50 transition-all cursor-pointer group"
            >
              <div className="relative w-full h-24 rounded-xl overflow-hidden mb-2 border border-white/10">
                <img src={pl.coverUrl} alt={pl.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <span className="absolute bottom-1.5 left-2 text-[10px] font-mono text-neutral-300">
                  {pl.trackIds.length} Tracks
                </span>
              </div>
              <h4 className="text-xs font-bold text-white truncate group-hover:text-[#FF4E00] transition-colors">
                {pl.name}
              </h4>
              <p className="text-[10px] text-neutral-400 truncate">{pl.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. RECENTLY ADDED */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" /> Recently Added Tracks
          </h3>
        </div>
        <div className="space-y-2">
          {recentlyAddedTracks.slice(0, 4).map((track, idx) => (
            <TrackItem
              key={track.id}
              track={track}
              index={idx}
              showIndex
              onSelect={() => playTrack(track, recentlyAddedTracks, idx)}
            />
          ))}
        </div>
      </div>

      {/* 5. FAVORITE ARTISTS */}
      <div>
        <h3 className="text-sm font-extrabold text-white mb-3 px-1 flex items-center gap-2">
          <User className="w-4 h-4 text-purple-400" /> Favorite Artists
        </h3>
        <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-none">
          {artists.map((art) => (
            <div
              key={art.id}
              onClick={() => openArtistInLibrary(art.name)}
              className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer"
            >
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white/15 group-hover:border-[#FF4E00] transition-all p-0.5">
                <img src={art.avatarUrl} alt={art.name} className="w-full h-full object-cover rounded-full" />
              </div>
              <span className="text-xs font-semibold text-neutral-200 group-hover:text-white truncate max-w-[70px]">
                {art.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 6. LIKED SONGS */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#FF4E00] fill-[#FF4E00]" /> Liked Songs ({favoriteTracks.length})
          </h3>
        </div>
        <div className="space-y-2">
          {favoriteTracks.slice(0, 4).map((track, idx) => (
            <TrackItem
              key={track.id}
              track={track}
              index={idx}
              showIndex
              onSelect={() => playTrack(track, favoriteTracks, idx)}
            />
          ))}
        </div>
      </div>
        </>
      )}
    </div>
  );
};

