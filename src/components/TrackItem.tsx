import React from 'react';
import { Play, Pause, Heart, MoreVertical, Disc, User, Trash2, Plus, ArrowDownCircle, CheckCircle2, Loader2, PauseCircle, PlayCircle } from 'lucide-react';
import { Track } from '../types';
import { useAudioPlayer } from '../context/AudioContext';
import { useDownload } from '../context/DownloadContext';
import { useSettings } from '../context/SettingsContext';
import { getCornerStyle } from '../utils/cornerGeometry';

interface TrackItemProps {
  track: Track;
  index?: number;
  showIndex?: boolean;
  onSelect?: () => void;
  playlistId?: string;
  onViewAlbum?: (albumName: string) => void;
  onViewArtist?: (artistName: string) => void;
  onRemoveFromPlaylist?: () => void;
}

export const TrackItem: React.FC<TrackItemProps> = ({
  track,
  index,
  showIndex = false,
  onSelect,
  playlistId,
  onViewAlbum,
  onViewArtist,
  onRemoveFromPlaylist,
}) => {
  const {
    currentTrack,
    isPlaying,
    playTrack,
    togglePlayPause,
    toggleFavorite,
    playlists,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    addToQueue,
    playNextInQueue,
    triggerHaptic
  } = useAudioPlayer();

  const {
    downloadTrack,
    pauseDownload,
    resumeDownload,
    deleteDownload,
    getDownloadTask,
    isDownloaded
  } = useDownload();

  const { settings } = useSettings();
  const [showOptions, setShowOptions] = React.useState(false);

  const isCurrent = currentTrack?.id === track.id;
  const task = getDownloadTask(track.id);
  const downloaded = isDownloaded(track.id);

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrent) {
      togglePlayPause();
    } else {
      if (onSelect) {
        onSelect();
      } else {
        playTrack(track);
      }
    }
  };

  const handleDownloadToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic(10);
    if (downloaded) {
      deleteDownload(track.id);
    } else if (task?.status === 'downloading') {
      pauseDownload(track.id);
    } else if (task?.status === 'paused') {
      resumeDownload(track.id);
    } else {
      downloadTrack(track);
    }
  };

  return (
    <div
      onClick={handlePlayClick}
      style={getCornerStyle(settings, 'musicCards')}
      className={`group relative flex items-center justify-between p-2.5 border transition-all duration-300 cursor-pointer backdrop-blur-md ${
        isCurrent
          ? 'bg-white/10 border-[#FF4E00]/60 shadow-[0_4px_20px_rgba(255,78,0,0.2)]'
          : 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/20'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {showIndex && (
          <span className="w-5 text-center text-xs font-semibold text-neutral-400 font-mono">
            {index !== undefined ? index + 1 : ''}
          </span>
        )}

        {/* Artwork Thumbnail */}
        <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-white/10 group-hover:border-white/20">
          <img
            src={track.coverUrl}
            alt={track.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          {/* Overlay Play / Playing State */}
          <div className={`absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity ${
            isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}>
            {isCurrent && isPlaying ? (
              <div className="flex items-end gap-0.5 h-4">
                <span className="w-1 bg-[#FF4E00] rounded-full animate-[bounce_0.6s_infinite]" />
                <span className="w-1 bg-white rounded-full animate-[bounce_0.8s_infinite_0.1s]" />
                <span className="w-1 bg-[#FF4E00] rounded-full animate-[bounce_0.5s_infinite_0.2s]" />
              </div>
            ) : (
              <Play className="w-5 h-5 text-white fill-white ml-0.5" />
            )}
          </div>
        </div>

        {/* Track Title, Artist, & Metadata */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className={`text-sm font-bold truncate ${isCurrent ? 'text-[#FF4E00]' : 'text-white'}`}>
              {track.title}
            </h4>
            {track.bitrate && (
              <span className="shrink-0 text-[9px] font-bold px-1.5 py-0.2 bg-white/10 text-neutral-300 rounded border border-white/10">
                {track.bitrate.includes('FLAC') ? 'FLAC' : 'HI-RES'}
              </span>
            )}
            {downloaded && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-2.5 h-2.5" /> Offline
              </span>
            )}
            {task?.status === 'downloading' && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-[#FF4E00]/20 text-[#FF4E00] border border-[#FF4E00]/40 animate-pulse">
                <Loader2 className="w-2.5 h-2.5 animate-spin" /> {task.progress}%
              </span>
            )}
            {task?.status === 'paused' && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <PauseCircle className="w-2.5 h-2.5" /> Paused ({task.progress}%)
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-400 truncate mt-0.5">
            {track.artist} • <span className="text-neutral-500">{track.album}</span>
          </p>
        </div>
      </div>

      {/* Right Details & Action Buttons */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Quick Download Indicator Button */}
        <button
          onClick={handleDownloadToggle}
          title={
            downloaded
              ? "Downloaded for offline play"
              : task?.status === 'downloading'
              ? `Downloading ${task.progress}% - Click to pause`
              : task?.status === 'paused'
              ? `Paused at ${task.progress}% - Click to resume`
              : "Download track"
          }
          className="p-1.5 rounded-full transition-all text-neutral-400 hover:text-white"
        >
          {downloaded ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 fill-emerald-400/20" />
          ) : task?.status === 'downloading' ? (
            <div className="relative w-4 h-4 flex items-center justify-center">
              <Loader2 className="w-4 h-4 text-[#FF4E00] animate-spin" />
            </div>
          ) : task?.status === 'paused' ? (
            <PauseCircle className="w-4 h-4 text-amber-400" />
          ) : (
            <ArrowDownCircle className="w-4 h-4 text-neutral-400 hover:text-[#FF4E00]" />
          )}
        </button>

        <span className="text-xs font-mono text-neutral-400 hidden sm:inline">
          {formatDuration(track.duration)}
        </span>

        {/* Favorite Heart Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(track.id);
          }}
          className="p-1.5 text-neutral-400 hover:text-[#FF4E00] transition-colors"
          aria-label="Favorite"
        >
          <Heart className={`w-4 h-4 ${track.isFavorite ? 'text-[#FF4E00] fill-[#FF4E00]' : ''}`} />
        </button>

        {/* More Options Button */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowOptions(!showOptions);
            }}
            className="p-1.5 text-neutral-400 hover:text-white transition-colors"
            aria-label="Options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {/* Context Options Dropdown */}
          {showOptions && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-8 z-50 w-56 bg-neutral-900/95 border border-white/20 rounded-2xl p-2 shadow-2xl backdrop-blur-2xl text-xs space-y-1"
            >
              <div className="px-2 py-1 border-b border-white/10 font-bold text-neutral-300">
                Track Actions
              </div>

              {/* Download for Offline Menu Option */}
              {downloaded ? (
                <button
                  onClick={() => {
                    triggerHaptic(15);
                    deleteDownload(track.id);
                    setShowOptions(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" /> Remove Download
                </button>
              ) : task?.status === 'downloading' ? (
                <button
                  onClick={() => {
                    triggerHaptic(10);
                    pauseDownload(track.id);
                    setShowOptions(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-white/10 text-amber-300 flex items-center gap-2"
                >
                  <PauseCircle className="w-3.5 h-3.5 text-amber-300" /> Pause Download ({task.progress}%)
                </button>
              ) : task?.status === 'paused' ? (
                <button
                  onClick={() => {
                    triggerHaptic(10);
                    resumeDownload(track.id);
                    setShowOptions(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-white/10 text-emerald-400 flex items-center gap-2"
                >
                  <PlayCircle className="w-3.5 h-3.5 text-emerald-400" /> Resume Download ({task.progress}%)
                </button>
              ) : (
                <button
                  onClick={() => {
                    triggerHaptic(15);
                    downloadTrack(track);
                    setShowOptions(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-white/10 text-[#FF4E00] flex items-center gap-2 font-bold"
                >
                  <ArrowDownCircle className="w-3.5 h-3.5 text-[#FF4E00]" /> Download for Offline
                </button>
              )}

              <button
                onClick={() => {
                  triggerHaptic(15);
                  playTrack(track);
                  setShowOptions(false);
                }}
                className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-white/10 text-white flex items-center gap-2"
              >
                <Play className="w-3.5 h-3.5 text-[#FF4E00]" /> Play Track
              </button>

              <button
                onClick={() => {
                  triggerHaptic(10);
                  playNextInQueue(track);
                  setShowOptions(false);
                }}
                className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-white/10 text-white flex items-center gap-2"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" /> Play Next
              </button>

              <button
                onClick={() => {
                  triggerHaptic(10);
                  addToQueue(track);
                  setShowOptions(false);
                }}
                className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-white/10 text-white flex items-center gap-2"
              >
                <Plus className="w-3.5 h-3.5 text-indigo-400" /> Add to Queue
              </button>

              <button
                onClick={() => {
                  toggleFavorite(track.id);
                  setShowOptions(false);
                }}
                className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-white/10 text-white flex items-center gap-2"
              >
                <Heart className={`w-3.5 h-3.5 ${track.isFavorite ? 'text-[#FF4E00] fill-[#FF4E00]' : 'text-neutral-400'}`} />
                {track.isFavorite ? 'Remove from Liked' : 'Add to Liked Songs'}
              </button>

              {onViewAlbum && (
                <button
                  onClick={() => {
                    onViewAlbum(track.album);
                    setShowOptions(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-white/10 text-white flex items-center gap-2"
                >
                  <Disc className="w-3.5 h-3.5 text-indigo-400" /> View Album
                </button>
              )}

              {onViewArtist && (
                <button
                  onClick={() => {
                    onViewArtist(track.artist);
                    setShowOptions(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-white/10 text-white flex items-center gap-2"
                >
                  <User className="w-3.5 h-3.5 text-emerald-400" /> View Artist
                </button>
              )}

              <div className="pt-1.5 mt-1 border-t border-white/10 text-[10px] uppercase font-bold text-neutral-400 px-2">
                Add to Playlist
              </div>
              {playlists.length > 0 ? (
                playlists.map(pl => (
                  <button
                    key={pl.id}
                    onClick={() => {
                      addTrackToPlaylist(pl.id, track.id);
                      setShowOptions(false);
                    }}
                    className="w-full text-left px-2 py-1 rounded-lg hover:bg-white/10 text-neutral-300 truncate flex items-center gap-1.5"
                  >
                    <Plus className="w-3 h-3 text-[#FF4E00]" /> {pl.name}
                  </button>
                ))
              ) : (
                <div className="px-2 py-1 text-[11px] text-neutral-500 italic">No playlists created</div>
              )}

              {(playlistId || onRemoveFromPlaylist) && (
                <div className="pt-1 mt-1 border-t border-white/10">
                  <button
                    onClick={() => {
                      if (onRemoveFromPlaylist) {
                        onRemoveFromPlaylist();
                      } else if (playlistId) {
                        removeTrackFromPlaylist(playlistId, track.id);
                      }
                      setShowOptions(false);
                    }}
                    className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-400" /> Remove from Playlist
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

