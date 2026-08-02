import React, { useState } from 'react';
import { X, Plus, ListMusic } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { motion, AnimatePresence } from 'motion/react';

export const PlaylistModal: React.FC = () => {
  const { isCreatePlaylistOpen, setIsCreatePlaylistOpen, createPlaylist } = useAudioPlayer();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  if (!isCreatePlaylistOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createPlaylist(name.trim(), description.trim() || 'Custom local playlist');
    setName('');
    setDescription('');
    setIsCreatePlaylistOpen(false);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative w-full max-w-sm bg-neutral-900/95 border border-white/15 rounded-3xl p-5 shadow-2xl"
        >
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-[#FF4E00]/20 text-[#FF4E00]">
                <ListMusic className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Create New Playlist</h3>
            </div>
            <button
              onClick={() => setIsCreatePlaylistOpen(false)}
              className="p-1.5 text-neutral-400 hover:text-white rounded-full bg-white/5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
            <div>
              <label className="text-xs font-semibold text-neutral-300 block mb-1">Playlist Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Night Cruiser FLAC"
                required
                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF4E00]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-300 block mb-1">Description (Optional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Sub-bass heavy tracks for workout"
                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF4E00]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setIsCreatePlaylistOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/5 text-xs text-neutral-300 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#FF4E00] text-xs font-bold text-white shadow-lg shadow-orange-500/30 hover:bg-orange-600"
              >
                Create Playlist
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
