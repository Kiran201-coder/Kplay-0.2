import React, { useState } from 'react';
import {
  Music,
  Disc,
  User,
  ListMusic,
  Folder,
  Layers,
  Shuffle,
  Play,
  Plus,
  FolderDown,
  ArrowUpDown,
  Grid,
  List,
  Heart,
  ChevronLeft,
  Trash2,
  FolderSearch,
  ArrowDownCircle,
  HardDrive,
  WifiOff,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  Loader2
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { useDownload } from '../context/DownloadContext';
import { TrackItem } from '../components/TrackItem';
import { LOCAL_FOLDERS } from '../data/mockData';
import { Playlist, Album, Artist } from '../types';

type LibraryTab = 'tracks' | 'downloads' | 'favorites' | 'playlists' | 'albums' | 'artists' | 'folders' | 'genres';

export const LibraryScreen: React.FC = () => {
  const {
    tracks,
    albums,
    artists,
    playlists,
    playTrack,
    setIsCreatePlaylistOpen,
    importLocalFiles,
    scanDeviceDirectory,
    deletePlaylist,
    removeTrackFromPlaylist,
    isScanning,
    scanProgress,
    selectedArtistForView,
    setSelectedArtistForView,
    selectedAlbumForView,
    setSelectedAlbumForView,
    selectedPlaylistForView,
    setSelectedPlaylistForView
  } = useAudioPlayer();

  const [activeTab, setActiveTab] = useState<LibraryTab>('tracks');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [sortBy, setSortBy] = useState<'title' | 'artist' | 'duration'>('title');

  // Active Detail View Selection States
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);

  React.useEffect(() => {
    if (selectedArtistForView) {
      const art = artists.find(a => a.name.toLowerCase() === selectedArtistForView.toLowerCase()) || {
        id: `art-${selectedArtistForView}`,
        name: selectedArtistForView,
        avatarUrl: tracks.find(t => t.artist.toLowerCase() === selectedArtistForView.toLowerCase())?.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80',
        trackCount: tracks.filter(t => t.artist.toLowerCase() === selectedArtistForView.toLowerCase()).length,
        albumCount: 1,
        genre: 'Local'
      };
      setSelectedArtist(art);
      setActiveTab('artists');
      setSelectedArtistForView(null);
    } else if (selectedAlbumForView) {
      const alb = albums.find(a => a.title.toLowerCase() === selectedAlbumForView.toLowerCase()) || {
        id: `alb-${selectedAlbumForView}`,
        title: selectedAlbumForView,
        artist: tracks.find(t => t.album.toLowerCase() === selectedAlbumForView.toLowerCase())?.artist || 'Various Artists',
        coverUrl: tracks.find(t => t.album.toLowerCase() === selectedAlbumForView.toLowerCase())?.coverUrl || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=500&auto=format&fit=crop&q=80',
        year: 2024,
        trackCount: tracks.filter(t => t.album.toLowerCase() === selectedAlbumForView.toLowerCase()).length,
        genre: 'Local'
      };
      setSelectedAlbum(alb);
      setActiveTab('albums');
      setSelectedAlbumForView(null);
    } else if (selectedPlaylistForView) {
      setSelectedPlaylist(selectedPlaylistForView);
      setActiveTab('playlists');
      setSelectedPlaylistForView(null);
    }
  }, [selectedArtistForView, selectedAlbumForView, selectedPlaylistForView, artists, albums, tracks]);

  const {
    downloadedTracks,
    totalStorageBytesFormatted,
    isOfflineMode,
    setIsOfflineMode,
    clearAllDownloads,
    downloadTasks
  } = useDownload();

  const tabs: { id: LibraryTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'tracks', label: 'Tracks', icon: Music },
    { id: 'downloads', label: 'Downloads', icon: ArrowDownCircle },
    { id: 'favorites', label: 'Liked Songs', icon: Heart },
    { id: 'playlists', label: 'Playlists', icon: ListMusic },
    { id: 'albums', label: 'Albums', icon: Disc },
    { id: 'artists', label: 'Artists', icon: User },
    { id: 'folders', label: 'Folders', icon: Folder },
    { id: 'genres', label: 'Genres', icon: Layers }
  ];

  const sortedTracks = [...tracks].sort((a, b) => {
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    if (sortBy === 'artist') return a.artist.localeCompare(b.artist);
    if (sortBy === 'duration') return b.duration - a.duration;
    return 0;
  });

  const likedTracks = tracks.filter(t => t.isFavorite);

  const handleShuffleAll = () => {
    const shuffled = [...tracks].sort(() => Math.random() - 0.5);
    if (shuffled.length > 0) {
      playTrack(shuffled[0], shuffled);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      importLocalFiles(e.target.files);
    }
  };

  // Switch tabs & clear detail selections
  const handleTabChange = (tabId: LibraryTab) => {
    setActiveTab(tabId);
    setSelectedPlaylist(null);
    setSelectedAlbum(null);
    setSelectedArtist(null);
  };

  return (
    <div className="space-y-5 pb-32">
      {/* Header & Local Audio Importer Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div>
          <h2 className="text-xl font-black text-white">Your Music Library</h2>
          <p className="text-xs text-neutral-400">
            {tracks.length} Songs • {likedTracks.length} Liked • {playlists.length} Playlists
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={scanDeviceDirectory}
            disabled={isScanning}
            className="px-3.5 py-2 rounded-2xl bg-white/10 text-white text-xs font-bold border border-white/10 hover:bg-white/20 transition-all flex items-center gap-1.5"
          >
            <FolderDown className="w-4 h-4 text-[#FF4E00]" /> Scan Storage
          </button>
          <label className="px-3.5 py-2 rounded-2xl bg-[#FF4E00] text-white text-xs font-bold shadow-lg shadow-orange-500/30 hover:bg-orange-600 transition-all cursor-pointer flex items-center gap-1.5">
            <FolderDown className="w-4 h-4" /> Import Audio
            <input
              type="file"
              accept="audio/*,.mp3,.flac,.wav,.m4a"
              multiple
              onChange={handleFileInputChange}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Library Tabs Row (Frosted Glass Theme Pills) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-white/10">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id && !selectedPlaylist && !selectedAlbum && !selectedArtist;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-1.5 shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                isActive
                  ? 'bg-white text-black shadow-md'
                  : 'bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${tab.id === 'favorites' ? 'text-[#FF4E00]' : ''}`} />
              {tab.label}
              {tab.id === 'favorites' && likedTracks.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-[#FF4E00]/20 text-[#FF4E00] text-[10px]">
                  {likedTracks.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Scan Status Notice if Scanning */}
      {isScanning && (
        <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-2xl p-3 flex items-center justify-between text-xs text-indigo-300">
          <div className="flex items-center gap-2">
            <FolderDown className="w-4 h-4 animate-bounce text-[#FF4E00]" />
            <span>Scanning local storage /storage/emulated/0/Music...</span>
          </div>
          <span className="font-mono font-bold text-white">{scanProgress}%</span>
        </div>
      )}

      {/* ------------------- DETAIL VIEW: PLAYLIST ------------------- */}
      {selectedPlaylist ? (
        <div className="space-y-4">
          <button
            onClick={() => setSelectedPlaylist(null)}
            className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Playlists
          </button>

          <div className="rounded-3xl bg-neutral-900/60 border border-white/10 p-5 flex flex-col sm:flex-row items-center gap-4">
            <img
              src={selectedPlaylist.coverUrl}
              alt={selectedPlaylist.name}
              className="w-28 h-28 rounded-2xl object-cover border border-white/15 shadow-xl"
            />
            <div className="flex-1 text-center sm:text-left space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF4E00]">PLAYLIST</span>
              <h3 className="text-xl font-extrabold text-white">{selectedPlaylist.name}</h3>
              <p className="text-xs text-neutral-400">{selectedPlaylist.description}</p>
              <p className="text-xs font-mono text-neutral-500">{selectedPlaylist.trackIds.length} Songs</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const plTracks = tracks.filter(t => selectedPlaylist.trackIds.includes(t.id));
                  if (plTracks.length > 0) playTrack(plTracks[0], plTracks);
                }}
                disabled={selectedPlaylist.trackIds.length === 0}
                className="px-4 py-2.5 rounded-2xl bg-[#FF4E00] text-white font-bold text-xs shadow-lg flex items-center gap-1.5 hover:bg-orange-600 disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-white" /> Play All
              </button>

              {selectedPlaylist.isCustom && (
                <button
                  onClick={() => {
                    deletePlaylist(selectedPlaylist.id);
                    setSelectedPlaylist(null);
                  }}
                  className="p-2.5 rounded-2xl bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30 text-xs font-bold transition-colors"
                  title="Delete Playlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            {tracks.filter(t => selectedPlaylist.trackIds.includes(t.id)).length > 0 ? (
              tracks.filter(t => selectedPlaylist.trackIds.includes(t.id)).map((track, idx) => (
                <TrackItem
                  key={track.id}
                  track={track}
                  index={idx}
                  showIndex
                  playlistId={selectedPlaylist.id}
                  onRemoveFromPlaylist={() => removeTrackFromPlaylist(selectedPlaylist.id, track.id)}
                  onSelect={() => {
                    const plTracks = tracks.filter(t => selectedPlaylist.trackIds.includes(t.id));
                    playTrack(track, plTracks, idx);
                  }}
                />
              ))
            ) : (
              <div className="text-center py-12 px-4 rounded-3xl bg-neutral-900/40 border border-white/10 space-y-3">
                <ListMusic className="w-10 h-10 text-neutral-500 mx-auto" />
                <h4 className="text-sm font-bold text-white">This playlist is empty</h4>
                <p className="text-xs text-neutral-400 max-w-xs mx-auto">
                  Use the three dots menu (•••) on any track in your library to add it to this playlist.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : selectedAlbum ? (
        /* ------------------- DETAIL VIEW: ALBUM ------------------- */
        <div className="space-y-4">
          <button
            onClick={() => setSelectedAlbum(null)}
            className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Albums
          </button>

          <div className="rounded-3xl bg-neutral-900/60 border border-white/10 p-5 flex flex-col sm:flex-row items-center gap-4">
            <img
              src={selectedAlbum.coverUrl}
              alt={selectedAlbum.title}
              className="w-28 h-28 rounded-2xl object-cover border border-white/15 shadow-xl"
            />
            <div className="flex-1 text-center sm:text-left space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">ALBUM</span>
              <h3 className="text-xl font-extrabold text-white">{selectedAlbum.title}</h3>
              <p className="text-xs text-neutral-300 font-semibold">{selectedAlbum.artist}</p>
              <p className="text-xs text-neutral-400 font-mono">{selectedAlbum.year} • {selectedAlbum.genre}</p>
            </div>

            <button
              onClick={() => {
                const albTracks = tracks.filter(t => t.album.toLowerCase() === selectedAlbum.title.toLowerCase() || t.artist.toLowerCase() === selectedAlbum.artist.toLowerCase());
                const targetList = albTracks.length > 0 ? albTracks : tracks;
                playTrack(targetList[0], targetList);
              }}
              className="px-4 py-2.5 rounded-2xl bg-[#FF4E00] text-white font-bold text-xs shadow-lg flex items-center gap-1.5 hover:bg-orange-600"
            >
              <Play className="w-4 h-4 fill-white" /> Play Album
            </button>
          </div>

          <div className="space-y-2">
            {tracks
              .filter(t => t.album.toLowerCase().includes(selectedAlbum.title.toLowerCase()) || t.artist.toLowerCase() === selectedAlbum.artist.toLowerCase())
              .map((track, idx) => (
                <TrackItem
                  key={track.id}
                  track={track}
                  index={idx}
                  showIndex
                  onSelect={() => {
                    const albTracks = tracks.filter(t => t.album.toLowerCase().includes(selectedAlbum.title.toLowerCase()) || t.artist.toLowerCase() === selectedAlbum.artist.toLowerCase());
                    playTrack(track, albTracks, idx);
                  }}
                />
              ))}
          </div>
        </div>
      ) : selectedArtist ? (
        /* ------------------- DETAIL VIEW: ARTIST ------------------- */
        <div className="space-y-4">
          <button
            onClick={() => setSelectedArtist(null)}
            className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Artists
          </button>

          <div className="rounded-3xl bg-neutral-900/60 border border-white/10 p-5 flex flex-col sm:flex-row items-center gap-4">
            <img
              src={selectedArtist.avatarUrl}
              alt={selectedArtist.name}
              className="w-24 h-24 rounded-full object-cover border-2 border-white/20 shadow-xl"
            />
            <div className="flex-1 text-center sm:text-left space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">ARTIST</span>
              <h3 className="text-xl font-extrabold text-white">{selectedArtist.name}</h3>
              <p className="text-xs text-neutral-400">{selectedArtist.genre} • {selectedArtist.trackCount} Local Songs</p>
            </div>

            <button
              onClick={() => {
                const artTracks = tracks.filter(t => t.artist.toLowerCase() === selectedArtist.name.toLowerCase());
                const targetList = artTracks.length > 0 ? artTracks : tracks;
                playTrack(targetList[0], targetList);
              }}
              className="px-4 py-2.5 rounded-2xl bg-[#FF4E00] text-white font-bold text-xs shadow-lg flex items-center gap-1.5 hover:bg-orange-600"
            >
              <Play className="w-4 h-4 fill-white" /> Play Songs
            </button>
          </div>

          <div className="space-y-2">
            {tracks
              .filter(t => t.artist.toLowerCase().includes(selectedArtist.name.toLowerCase()))
              .map((track, idx) => (
                <TrackItem
                  key={track.id}
                  track={track}
                  index={idx}
                  showIndex
                  onSelect={() => {
                    const artTracks = tracks.filter(t => t.artist.toLowerCase().includes(selectedArtist.name.toLowerCase()));
                    playTrack(track, artTracks, idx);
                  }}
                />
              ))}
          </div>
        </div>
      ) : (
        <>
          {/* ------------------- TAB 1: ALL TRACKS ------------------- */}
          {activeTab === 'tracks' && (
            <div className="space-y-3">
              {/* Action Toolbar */}
              <div className="flex items-center justify-between bg-neutral-900/40 border border-white/10 rounded-2xl p-2.5">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => sortedTracks.length > 0 && playTrack(sortedTracks[0], sortedTracks)}
                    disabled={sortedTracks.length === 0}
                    className="px-3 py-1.5 rounded-xl bg-white/10 text-white text-xs font-bold hover:bg-white/20 flex items-center gap-1 disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" /> Play All
                  </button>
                  <button
                    onClick={handleShuffleAll}
                    disabled={sortedTracks.length === 0}
                    className="px-3 py-1.5 rounded-xl bg-white/5 text-neutral-300 text-xs font-bold hover:bg-white/10 flex items-center gap-1 border border-white/10 disabled:opacity-50"
                  >
                    <Shuffle className="w-3.5 h-3.5 text-[#FF4E00]" /> Shuffle
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded-xl border border-white/10 text-xs text-neutral-400">
                    <ArrowUpDown className="w-3 h-3 text-[#FF4E00]" />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="bg-transparent text-white focus:outline-none text-xs font-semibold cursor-pointer"
                    >
                      <option value="title" className="bg-neutral-900">Name</option>
                      <option value="artist" className="bg-neutral-900">Artist</option>
                      <option value="duration" className="bg-neutral-900">Duration</option>
                    </select>
                  </div>

                  <button
                    onClick={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
                    className="p-1.5 rounded-xl bg-white/5 text-neutral-400 hover:text-white border border-white/10"
                  >
                    {viewMode === 'list' ? <Grid className="w-4 h-4" /> : <List className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Track List / Grid or Empty State */}
              {sortedTracks.length > 0 ? (
                viewMode === 'list' ? (
                  <div className="space-y-2">
                    {sortedTracks.map((track, idx) => (
                      <TrackItem
                        key={track.id}
                        track={track}
                        index={idx}
                        showIndex
                        onViewAlbum={(albName) => {
                          const matched = albums.find(a => a.title.toLowerCase() === albName.toLowerCase());
                          if (matched) setSelectedAlbum(matched);
                        }}
                        onViewArtist={(artName) => {
                          const matched = artists.find(a => a.name.toLowerCase() === artName.toLowerCase());
                          if (matched) setSelectedArtist(matched);
                        }}
                        onSelect={() => playTrack(track, sortedTracks, idx)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {sortedTracks.map((track) => (
                      <div
                        key={track.id}
                        onClick={() => playTrack(track, sortedTracks)}
                        className="p-2.5 rounded-2xl bg-neutral-900/60 border border-white/10 hover:border-[#FF4E00]/40 transition-all cursor-pointer group"
                      >
                        <div className="relative aspect-square rounded-xl overflow-hidden mb-2 border border-white/10">
                          <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        </div>
                        <h4 className="text-xs font-bold text-white truncate group-hover:text-[#FF4E00]">
                          {track.title}
                        </h4>
                        <p className="text-[10px] text-neutral-400 truncate">{track.artist}</p>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                /* Empty State: No Songs */
                <div className="text-center py-16 px-4 rounded-3xl bg-neutral-900/40 border border-white/10 space-y-4">
                  <FolderSearch className="w-12 h-12 text-[#FF4E00] mx-auto animate-pulse" />
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-white">No Local Audio Detected</h4>
                    <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                      Scan your Android device storage (/Music) or import audio files (MP3, FLAC, WAV) to start listening.
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      onClick={scanDeviceDirectory}
                      className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/10 flex items-center gap-1.5"
                    >
                      <FolderDown className="w-4 h-4 text-[#FF4E00]" /> Scan Storage
                    </button>
                    <label className="px-4 py-2 rounded-2xl bg-[#FF4E00] text-white font-bold text-xs shadow-lg hover:bg-orange-600 transition-all cursor-pointer flex items-center gap-1.5">
                      <FolderDown className="w-4 h-4" /> Import MP3/FLAC
                      <input
                        type="file"
                        accept="audio/*,.mp3,.flac,.wav,.m4a"
                        multiple
                        onChange={handleFileInputChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ------------------- TAB: DOWNLOADS (OFFLINE MUSIC) ------------------- */}
          {activeTab === 'downloads' && (
            <div className="space-y-4">
              {/* Storage Overview Card */}
              <div className="rounded-3xl bg-neutral-900/80 border border-white/10 p-4 space-y-3 shadow-xl backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-md">
                      <HardDrive className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-white">App Offline Storage</h3>
                      <p className="text-xs text-neutral-400">
                        {downloadedTracks.length} Songs Downloaded • <span className="text-emerald-400 font-semibold">{totalStorageBytesFormatted} Used</span>
                      </p>
                    </div>
                  </div>

                  {/* Offline Mode Toggle Pill */}
                  <button
                    onClick={() => setIsOfflineMode(!isOfflineMode)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all flex items-center gap-1.5 ${
                      isOfflineMode
                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                        : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <WifiOff className="w-3.5 h-3.5" />
                    {isOfflineMode ? 'Offline Mode ON' : 'Offline Mode'}
                  </button>
                </div>

                {/* Storage Path Indicator */}
                <div className="p-2 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-[10px] text-neutral-400 font-mono">
                  <span className="truncate max-w-[220px]">
                    /storage/emulated/0/Android/data/audio.kplay/files/Music
                  </span>
                  <span className="text-emerald-400 font-bold shrink-0">Native Storage</span>
                </div>

                {/* Active Pending Downloads Bar */}
                {Object.keys(downloadTasks).length > 0 && (
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <div className="text-[10px] uppercase font-bold text-[#FF4E00] tracking-wider flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" /> Active Downloads
                    </div>
                    {Object.values(downloadTasks).map(task => (
                      <div key={task.trackId} className="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0 flex-1">
                          <p className="text-white font-bold truncate">{task.track.title}</p>
                          <div className="w-full h-1.5 bg-white/10 rounded-full mt-1 overflow-hidden">
                            <div className="h-full bg-[#FF4E00] transition-all" style={{ width: `${task.progress}%` }} />
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#FF4E00] font-mono shrink-0">{task.progress}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Toolbar */}
              {downloadedTracks.length > 0 ? (
                <>
                  <div className="flex items-center justify-between bg-neutral-900/40 border border-white/10 rounded-2xl p-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => playTrack(downloadedTracks[0], downloadedTracks)}
                        className="px-4 py-2 rounded-xl bg-[#FF4E00] text-white text-xs font-bold hover:bg-orange-600 flex items-center gap-1.5 shadow-md"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" /> Play All Offline ({downloadedTracks.length})
                      </button>
                      <button
                        onClick={() => {
                          const shuffled = [...downloadedTracks].sort(() => Math.random() - 0.5);
                          playTrack(shuffled[0], shuffled);
                        }}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold border border-white/10"
                        title="Shuffle Offline Tracks"
                      >
                        <Shuffle className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        if (confirm("Are you sure you want to remove all downloaded music from offline storage?")) {
                          clearAllDownloads();
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/25 text-xs font-bold flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Clear Downloads
                    </button>
                  </div>

                  {/* List of Downloaded Tracks */}
                  <div className="space-y-2">
                    {downloadedTracks.map((track, idx) => (
                      <TrackItem
                        key={track.id}
                        track={track}
                        index={idx}
                        showIndex
                        onSelect={() => playTrack(track, downloadedTracks, idx)}
                      />
                    ))}
                  </div>
                </>
              ) : (
                /* Empty Downloads State */
                <div className="text-center py-16 px-4 rounded-3xl bg-neutral-900/40 border border-white/10 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
                    <ArrowDownCircle className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-white">No Offline Downloads Yet</h4>
                    <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                      Save your favorite songs to local app storage for high-quality offline listening without internet.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('tracks')}
                    className="px-5 py-2.5 rounded-2xl bg-[#FF4E00] text-white font-bold text-xs hover:bg-orange-600 shadow-lg shadow-[#FF4E00]/25"
                  >
                    Explore & Download Music
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ------------------- TAB 2: LIKED SONGS (FAVORITES) ------------------- */}
          {activeTab === 'favorites' && (
            <div className="space-y-3">
              {likedTracks.length > 0 ? (
                <>
                  <div className="flex items-center justify-between bg-neutral-900/40 border border-white/10 rounded-2xl p-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => playTrack(likedTracks[0], likedTracks)}
                        className="px-4 py-2 rounded-xl bg-[#FF4E00] text-white text-xs font-bold hover:bg-orange-600 flex items-center gap-1.5 shadow-md"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" /> Play Liked Songs ({likedTracks.length})
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {likedTracks.map((track, idx) => (
                      <TrackItem
                        key={track.id}
                        track={track}
                        index={idx}
                        showIndex
                        onSelect={() => playTrack(track, likedTracks, idx)}
                      />
                    ))}
                  </div>
                </>
              ) : (
                /* Empty State: No Favorites */
                <div className="text-center py-16 px-4 rounded-3xl bg-neutral-900/40 border border-white/10 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#FF4E00]/10 border border-[#FF4E00]/30 flex items-center justify-center mx-auto">
                    <Heart className="w-7 h-7 text-[#FF4E00]" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-white">No Liked Songs Yet</h4>
                    <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                      Tap the heart icon on any track while browsing or listening to build your custom collection of favorites.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('tracks')}
                    className="px-4 py-2 rounded-2xl bg-white/10 text-white font-bold text-xs hover:bg-white/20 border border-white/10"
                  >
                    Browse All Songs
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ------------------- TAB 3: PLAYLISTS ------------------- */}
          {activeTab === 'playlists' && (
            <div className="space-y-3">
              <button
                onClick={() => setIsCreatePlaylistOpen(true)}
                className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#FF4E00]/20 to-indigo-950/40 border border-[#FF4E00]/40 text-[#FF4E00] font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#FF4E00]/30 transition-all shadow-md"
              >
                <Plus className="w-4 h-4" /> Create Custom Local Playlist
              </button>

              {playlists.length > 0 ? (
                <div className="grid grid-cols-1 gap-2.5">
                  {playlists.map((pl) => (
                    <div
                      key={pl.id}
                      onClick={() => setSelectedPlaylist(pl)}
                      className="flex items-center justify-between p-3 rounded-2xl bg-neutral-900/60 border border-white/10 hover:border-white/20 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <img src={pl.coverUrl} alt={pl.name} className="w-12 h-12 rounded-xl object-cover border border-white/10" />
                        <div>
                          <h4 className="text-sm font-bold text-white group-hover:text-[#FF4E00] transition-colors">
                            {pl.name}
                          </h4>
                          <p className="text-xs text-neutral-400">{pl.trackIds.length} Songs • {pl.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {pl.isCustom && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deletePlaylist(pl.id);
                            }}
                            className="p-1.5 text-neutral-500 hover:text-rose-400"
                            title="Delete Playlist"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                        <Play className="w-5 h-5 text-neutral-400 group-hover:text-[#FF4E00] transition-colors" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Empty State: No Playlists */
                <div className="text-center py-16 px-4 rounded-3xl bg-neutral-900/40 border border-white/10 space-y-4">
                  <ListMusic className="w-12 h-12 text-[#FF4E00] mx-auto" />
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-white">No Custom Playlists</h4>
                    <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                      Create playlists to group sub-bass, FLAC, or workout tracks for easy access.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsCreatePlaylistOpen(true)}
                    className="px-4 py-2 rounded-2xl bg-[#FF4E00] text-white font-bold text-xs shadow-lg hover:bg-orange-600"
                  >
                    Create Playlist Now
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ------------------- TAB 4: ALBUMS ------------------- */}
          {activeTab === 'albums' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {albums.map((alb) => (
                <div
                  key={alb.id}
                  onClick={() => setSelectedAlbum(alb)}
                  className="p-3 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/20 transition-all cursor-pointer group"
                >
                  <div className="relative aspect-square rounded-xl overflow-hidden mb-2 border border-white/10">
                    <img src={alb.coverUrl} alt={alb.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Play className="w-8 h-8 text-white fill-white" />
                    </div>
                  </div>
                  <h4 className="text-xs font-bold text-white truncate group-hover:text-[#FF4E00]">
                    {alb.title}
                  </h4>
                  <p className="text-[10px] text-white/40 truncate">
                    {alb.artist} • {alb.year}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* ------------------- TAB 5: ARTISTS ------------------- */}
          {activeTab === 'artists' && (
            <div className="grid grid-cols-2 gap-3">
              {artists.map((art) => (
                <div
                  key={art.id}
                  onClick={() => setSelectedArtist(art)}
                  className="p-4 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 flex flex-col items-center text-center cursor-pointer hover:border-white/20 transition-all group"
                >
                  <img src={art.avatarUrl} alt={art.name} className="w-20 h-20 rounded-full object-cover mb-2 border-2 border-white/15 group-hover:border-[#FF4E00]" />
                  <h4 className="text-sm font-bold text-white truncate group-hover:text-[#FF4E00]">
                    {art.name}
                  </h4>
                  <p className="text-xs text-white/40">{art.trackCount} Local Tracks</p>
                </div>
              ))}
            </div>
          )}

          {/* ------------------- TAB 6: FOLDERS ------------------- */}
          {activeTab === 'folders' && (
            <div className="space-y-2">
              <div className="text-xs text-neutral-400 font-mono mb-2 px-1">
                Path: /storage/emulated/0/Music
              </div>
              {LOCAL_FOLDERS.map((fld) => (
                <div
                  key={fld.path}
                  className="flex items-center justify-between p-3 rounded-2xl bg-neutral-900/60 border border-white/10 hover:border-white/20 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-white/5 text-[#FF4E00] border border-white/10">
                      <Folder className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{fld.name}</h4>
                      <p className="text-xs text-neutral-400 font-mono">{fld.path}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-white block">{fld.trackCount} Tracks</span>
                    <span className="text-[10px] text-neutral-500 font-mono">{fld.size}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ------------------- TAB 7: GENRES ------------------- */}
          {activeTab === 'genres' && (
            <div className="grid grid-cols-2 gap-3">
              {['Synthwave', 'Chill Lofi', 'Cyberpunk', 'Ambient', 'Electronic', 'EDM'].map((genre) => (
                <div
                  key={genre}
                  onClick={() => {
                    setActiveTab('tracks');
                  }}
                  className="p-4 rounded-2xl bg-neutral-900/60 border border-white/10 hover:border-[#FF4E00]/40 transition-all cursor-pointer"
                >
                  <Layers className="w-6 h-6 text-[#FF4E00] mb-2" />
                  <h4 className="text-sm font-bold text-white">{genre}</h4>
                  <p className="text-xs text-neutral-400">High Resolution Audio</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
