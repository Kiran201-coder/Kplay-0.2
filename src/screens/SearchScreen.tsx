import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  X,
  Mic,
  Disc,
  User,
  ListMusic,
  Music,
  Trash2,
  Sparkles,
  ChevronRight,
  FolderDown,
  Layers,
  Globe,
  Radio,
  Loader2,
  Play
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { useSettings } from '../context/SettingsContext';
import { getCornerStyle } from '../utils/cornerGeometry';
import { TrackItem } from '../components/TrackItem';
import { Track } from '../types';
import { motion, AnimatePresence } from 'motion/react';

type ResultCategory = 'all' | 'online' | 'songs' | 'artists' | 'albums' | 'playlists';

export const SearchScreen: React.FC = () => {
  const { settings } = useSettings();
  const {
    searchQuery,
    setSearchQuery,
    tracks,
    albums,
    artists,
    playlists,
    playTrack,
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
    openArtistInLibrary,
    openAlbumInLibrary,
    openPlaylistInLibrary,
    rescanLocalLibrary,
    importLocalFiles,
    isScanning,
    searchOnlineStreams,
    fetchTrendingStreams
  } = useAudioPlayer();

  const [activeCategory, setActiveCategory] = useState<ResultCategory>('all');
  const [onlineResults, setOnlineResults] = useState<Track[]>([]);
  const [trendingOnlineStreams, setTrendingOnlineStreams] = useState<Track[]>([]);
  const [isSearchingOnline, setIsSearchingOnline] = useState<boolean>(false);

  const query = searchQuery.trim().toLowerCase();

  // Load trending online tracks on mount
  useEffect(() => {
    let isMounted = true;
    fetchTrendingStreams().then(res => {
      if (isMounted) setTrendingOnlineStreams(res);
    });
    return () => { isMounted = false; };
  }, []);

  // Search Online Streams when query changes
  useEffect(() => {
    if (!query) {
      setOnlineResults([]);
      return;
    }
    let isMounted = true;
    setIsSearchingOnline(true);
    const timer = setTimeout(() => {
      searchOnlineStreams(query).then(res => {
        if (isMounted) {
          setOnlineResults(res);
          setIsSearchingOnline(false);
        }
      });
    }, 350);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [query]);

  // Fast Memoized Search Calculations
  const filteredSongs = useMemo(() => {
    if (!query) return tracks;
    return tracks.filter(
      t =>
        t.title.toLowerCase().includes(query) ||
        t.artist.toLowerCase().includes(query) ||
        t.album.toLowerCase().includes(query) ||
        t.genre.toLowerCase().includes(query)
    );
  }, [tracks, query]);

  const filteredArtists = useMemo(() => {
    if (!query) return artists;
    return artists.filter(
      a =>
        a.name.toLowerCase().includes(query) ||
        a.genre.toLowerCase().includes(query)
    );
  }, [artists, query]);

  const filteredAlbums = useMemo(() => {
    if (!query) return albums;
    return albums.filter(
      al =>
        al.title.toLowerCase().includes(query) ||
        al.artist.toLowerCase().includes(query) ||
        al.genre.toLowerCase().includes(query)
    );
  }, [albums, query]);

  const filteredPlaylists = useMemo(() => {
    if (!query) return playlists;
    return playlists.filter(
      p =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
    );
  }, [playlists, query]);

  const totalResultsCount =
    (query ? onlineResults.length : 0) +
    (query ? filteredSongs.length : 0) +
    (query ? filteredArtists.length : 0) +
    (query ? filteredAlbums.length : 0) +
    (query ? filteredPlaylists.length : 0);

  const handleSelectSearchTerm = (term: string) => {
    setSearchQuery(term);
    addRecentSearch(term);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      addRecentSearch(searchQuery.trim());
    }
  };

  const categories: { id: ResultCategory; label: string; count: number }[] = [
    { id: 'all', label: 'All Results', count: query ? totalResultsCount : tracks.length + trendingOnlineStreams.length },
    { id: 'online', label: 'Online Streams', count: query ? onlineResults.length : trendingOnlineStreams.length },
    { id: 'songs', label: 'Local Songs', count: filteredSongs.length },
    { id: 'artists', label: 'Artists', count: filteredArtists.length },
    { id: 'albums', label: 'Albums', count: filteredAlbums.length },
    { id: 'playlists', label: 'Playlists', count: filteredPlaylists.length }
  ];

  return (
    <div className="space-y-6 pb-32">
      {/* Search Bar Bar Header */}
      <div className="space-y-3">
        <div className="relative flex items-center">
          <div className="absolute left-4 text-white/40">
            <Search className="w-5 h-5 text-[#FF4E00]" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            style={getCornerStyle(settings, 'searchBar')}
            placeholder="Search tracks, artists, albums, or FLAC..."
            className="w-full bg-neutral-900/80 border border-white/10 pl-12 pr-24 py-3.5 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#FF4E00] focus:ring-1 focus:ring-[#FF4E00] shadow-2xl backdrop-blur-3xl transition-all"
          />
          <div className="absolute right-3 flex items-center gap-1.5">
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="p-1 text-white/40 hover:text-white transition-colors"
                title="Clear query"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => handleSelectSearchTerm('CyberPulse')}
              className="px-2.5 py-1 rounded-full bg-[#FF4E00]/20 border border-[#FF4E00]/30 text-[#FF4E00] text-[10px] font-extrabold uppercase hover:bg-[#FF4E00] hover:text-white transition-all"
              title="Voice Search Simulation"
            >
              <Mic className="w-3 h-3 inline mr-1" /> Quick
            </button>
          </div>
        </div>

        {/* Category Pills Header when query typed */}
        {query && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#FF4E00] text-white shadow-lg shadow-orange-950'
                      : 'bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-black/30 text-white' : 'bg-white/10 text-neutral-300'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 1. RECENT SEARCHES (When Search Empty) */}
      {!query && (
        <div className="space-y-4">
          {recentSearches.length > 0 && (
            <div className="space-y-2.5 bg-neutral-900/50 border border-white/10 rounded-3xl p-4 backdrop-blur-2xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF4E00]" /> Recent Searches
                </span>
                <button
                  onClick={clearRecentSearches}
                  className="text-xs font-bold text-neutral-500 hover:text-[#FF4E00] flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear All
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {recentSearches.map((term) => (
                  <div
                    key={term}
                    className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#FF4E00]/40 text-xs text-neutral-200 transition-all cursor-pointer"
                  >
                    <span onClick={() => handleSelectSearchTerm(term)} className="hover:text-white">
                      {term}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeRecentSearch(term);
                      }}
                      className="text-neutral-500 hover:text-[#FF4E00] transition-colors p-0.5"
                      title="Delete search"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Category Discovery & Trending Online Streams */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#FF4E00]" /> Trending Online Streams
              </h3>
              <span className="text-[10px] font-mono font-bold text-neutral-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full">
                Legal & Authorized Streams
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {trendingOnlineStreams.slice(0, 6).map((track, idx) => (
                <TrackItem
                  key={`trending-${track.id}`}
                  track={track}
                  index={idx}
                  onSelect={() => playTrack(track, trendingOnlineStreams, idx)}
                />
              ))}
            </div>

            <h3 className="text-sm font-extrabold text-white flex items-center gap-2 pt-2">
              <Layers className="w-4 h-4 text-[#FF4E00]" /> Explore Audio Genres & Formats
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { name: 'Synthwave 2099', desc: 'Analog neon leads', color: 'from-orange-600/30 border-orange-500/30 text-orange-400' },
                { name: 'Chill Lofi', desc: 'Midnight vinyl warmth', color: 'from-indigo-600/30 border-indigo-500/30 text-indigo-400' },
                { name: 'Cyberpunk', desc: 'Aggressive sub-bass', color: 'from-purple-600/30 border-purple-500/30 text-purple-400' },
                { name: 'Ambient FLAC', desc: 'High resolution 24-bit', color: 'from-emerald-600/30 border-emerald-500/30 text-emerald-400' },
                { name: 'Electronic', desc: 'Crystal frequency', color: 'from-cyan-600/30 border-cyan-500/30 text-cyan-400' },
                { name: 'Acoustic', desc: 'Natural soundstage', color: 'from-amber-600/30 border-amber-500/30 text-amber-400' }
              ].map((g) => (
                <div
                  key={g.name}
                  onClick={() => handleSelectSearchTerm(g.name)}
                  className={`p-3.5 rounded-2xl bg-gradient-to-br ${g.color} via-neutral-900 to-black border cursor-pointer hover:border-white/40 transition-all shadow-md group`}
                >
                  <h4 className="text-xs font-extrabold text-white group-hover:text-[#FF4E00] transition-colors truncate">
                    {g.name}
                  </h4>
                  <p className="text-[10px] text-neutral-400 truncate mt-0.5">{g.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. NO LOCAL MUSIC AVAILABLE EMPTY STATE */}
      {tracks.length === 0 && !query && (
        <div className="text-center py-12 bg-neutral-900/60 border border-white/10 rounded-3xl p-6 backdrop-blur-2xl space-y-3">
          <FolderDown className="w-12 h-12 text-[#FF4E00] mx-auto animate-bounce" />
          <h3 className="text-base font-bold text-white">No Local Tracks in Library</h3>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            Scan your Android device storage or import MP3 / FLAC files to search your offline audio collection.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={rescanLocalLibrary}
              disabled={isScanning}
              className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs transition-all"
            >
              {isScanning ? 'Scanning Storage...' : 'Scan Storage'}
            </button>
            <label className="px-4 py-2 rounded-2xl bg-[#FF4E00] hover:bg-orange-600 text-white font-bold text-xs transition-all cursor-pointer">
              Import Audio
              <input
                type="file"
                accept="audio/*,.mp3,.flac,.wav,.m4a"
                multiple
                onChange={(e) => e.target.files && importLocalFiles(e.target.files)}
                className="hidden"
              />
            </label>
          </div>
        </div>
      )}

      {/* 3. SEARCH RESULTS FOUND */}
      {query && (
        <div className="space-y-6">
          {/* Online Streams Section */}
          {(activeCategory === 'all' || activeCategory === 'online') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#FF4E00]" /> Online Music Streams ({onlineResults.length})
                </h3>
                {isSearchingOnline && (
                  <span className="text-xs text-[#FF4E00] font-bold flex items-center gap-1">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Searching Web...
                  </span>
                )}
              </div>

              {onlineResults.length > 0 ? (
                <div className="space-y-2">
                  {onlineResults.slice(0, activeCategory === 'all' ? 6 : 50).map((track, idx) => (
                    <TrackItem
                      key={track.id}
                      track={track}
                      index={idx}
                      showIndex
                      onSelect={() => playTrack(track, onlineResults, idx)}
                    />
                  ))}
                </div>
              ) : isSearchingOnline ? (
                <div className="p-4 text-center text-xs text-neutral-400 bg-white/5 rounded-2xl border border-white/10">
                  Fetching authorized streams...
                </div>
              ) : (
                <div className="p-4 text-center text-xs text-neutral-500 bg-white/5 rounded-2xl border border-white/10">
                  No online streams matching "{searchQuery}"
                </div>
              )}
            </div>
          )}
          {/* Songs Section */}
          {(activeCategory === 'all' || activeCategory === 'songs') && filteredSongs.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <Music className="w-4 h-4 text-[#FF4E00]" /> Songs ({filteredSongs.length})
                </h3>
              </div>
              <div className="space-y-2">
                {filteredSongs.slice(0, activeCategory === 'all' ? 5 : 50).map((track, idx) => (
                  <TrackItem
                    key={track.id}
                    track={track}
                    index={idx}
                    showIndex
                    onSelect={() => playTrack(track, filteredSongs, idx)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Artists Section */}
          {(activeCategory === 'all' || activeCategory === 'artists') && filteredArtists.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-indigo-400" /> Artists ({filteredArtists.length})
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredArtists.map((art) => (
                  <div
                    key={art.id}
                    onClick={() => openArtistInLibrary(art.name)}
                    className="p-3 rounded-2xl bg-neutral-900/60 border border-white/10 hover:border-[#FF4E00]/50 transition-all cursor-pointer flex items-center gap-3 group"
                  >
                    <img
                      src={art.avatarUrl}
                      alt={art.name}
                      className="w-12 h-12 rounded-full object-cover shrink-0 border border-white/10"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold text-white group-hover:text-[#FF4E00] transition-colors truncate">
                        {art.name}
                      </h4>
                      <p className="text-[10px] text-neutral-400 truncate">{art.trackCount} Tracks</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Albums Section */}
          {(activeCategory === 'all' || activeCategory === 'albums') && filteredAlbums.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <Disc className="w-4 h-4 text-emerald-400" /> Albums ({filteredAlbums.length})
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredAlbums.map((alb) => (
                  <div
                    key={alb.id}
                    onClick={() => openAlbumInLibrary(alb.title)}
                    className="p-3 rounded-2xl bg-neutral-900/60 border border-white/10 hover:border-[#FF4E00]/50 transition-all cursor-pointer group"
                  >
                    <div className="relative w-full h-28 rounded-xl overflow-hidden mb-2 border border-white/10">
                      <img src={alb.coverUrl} alt={alb.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <h4 className="text-xs font-bold text-white group-hover:text-[#FF4E00] transition-colors truncate">
                      {alb.title}
                    </h4>
                    <p className="text-[10px] text-neutral-400 truncate">{alb.artist} • {alb.year}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Playlists Section */}
          {(activeCategory === 'all' || activeCategory === 'playlists') && filteredPlaylists.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <ListMusic className="w-4 h-4 text-amber-400" /> Playlists ({filteredPlaylists.length})
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {filteredPlaylists.map((pl) => (
                  <div
                    key={pl.id}
                    onClick={() => openPlaylistInLibrary(pl)}
                    className="p-3 rounded-2xl bg-neutral-900/60 border border-white/10 hover:border-[#FF4E00]/50 transition-all cursor-pointer group"
                  >
                    <div className="relative w-full h-24 rounded-xl overflow-hidden mb-2 border border-white/10">
                      <img src={pl.coverUrl} alt={pl.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <span className="absolute bottom-1.5 left-2 text-[10px] font-mono text-neutral-300 bg-black/60 px-2 py-0.5 rounded-full">
                        {pl.trackIds.length} Tracks
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-white group-hover:text-[#FF4E00] transition-colors truncate">
                      {pl.name}
                    </h4>
                    <p className="text-[10px] text-neutral-400 truncate">{pl.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. NO SEARCH RESULTS FOUND EMPTY STATE */}
      {query && totalResultsCount === 0 && (
        <div className="text-center py-12 bg-neutral-900/60 border border-white/10 rounded-3xl p-8 backdrop-blur-2xl space-y-3">
          <Search className="w-10 h-10 text-neutral-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No results found for "{searchQuery}"</h3>
          <p className="text-xs text-neutral-400 max-w-xs mx-auto">
            Check the spelling, or try searching by artist, album, or genre tag.
          </p>
          <button
            onClick={() => setSearchQuery('')}
            className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs text-white font-bold transition-all"
          >
            Clear Search Filter
          </button>
        </div>
      )}
    </div>
  );
};
