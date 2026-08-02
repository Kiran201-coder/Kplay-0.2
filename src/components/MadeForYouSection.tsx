import React, { useMemo } from 'react';
import {
  Sparkles,
  Play,
  Zap,
  Coffee,
  Brain,
  Dumbbell,
  Car,
  History,
  TrendingUp,
  ListMusic,
  ChevronRight,
  Flame,
  Radio,
  Sliders,
  Clock
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { MOOD_MIXES } from '../data/mockData';
import { TrackItem } from './TrackItem';
import { Track } from '../types';
import { motion } from 'motion/react';

export const MadeForYouSection: React.FC = () => {
  const {
    tracks,
    playTrack,
    playCounts,
    recentlyPlayedIds,
    setIsSmartMixOpen,
    setIsSmartQueueOpen,
    triggerHaptic
  } = useAudioPlayer();

  // Mood Icon Mapper
  const getMoodIcon = (iconName: string) => {
    switch (iconName) {
      case 'Coffee': return <Coffee className="w-5 h-5 text-sky-300" />;
      case 'Brain': return <Brain className="w-5 h-5 text-emerald-300" />;
      case 'Dumbbell': return <Dumbbell className="w-5 h-5 text-[#FF4E00]" />;
      case 'Car': return <Car className="w-5 h-5 text-purple-300" />;
      default: return <Sparkles className="w-5 h-5 text-amber-300" />;
    }
  };

  // Compute Recently Played Tracks
  const recentlyPlayedTracks = useMemo(() => {
    const found: Track[] = [];
    for (const id of recentlyPlayedIds) {
      const t = tracks.find(tr => tr.id === id);
      if (t) found.push(t);
    }
    return found.length > 0 ? found : tracks.slice(0, 6);
  }, [recentlyPlayedIds, tracks]);

  // Compute Most Played Tracks from playCounts
  const mostPlayedTracks = useMemo(() => {
    return [...tracks].sort((a, b) => {
      const countA = playCounts[a.id] ?? a.playsCount ?? 0;
      const countB = playCounts[b.id] ?? b.playsCount ?? 0;
      return countB - countA;
    }).slice(0, 6);
  }, [tracks, playCounts]);

  // Compute Top User Genre based on play counts and listening history
  const topGenre = useMemo(() => {
    const genreScores: Record<string, number> = {};
    tracks.forEach(t => {
      const count = playCounts[t.id] ?? t.playsCount ?? 0;
      genreScores[t.genre] = (genreScores[t.genre] || 0) + count + 1;
    });
    let bestGenre = 'Electronic';
    let maxScore = -1;
    Object.entries(genreScores).forEach(([genre, score]) => {
      if (score > maxScore) {
        maxScore = score;
        bestGenre = genre;
      }
    });
    return bestGenre;
  }, [tracks, playCounts]);

  // Personalized Recommendations ("Made for You")
  const personalizedRecommendations = useMemo(() => {
    return tracks.map((track, idx) => {
      let score = 85;
      if (track.genre.toLowerCase() === topGenre.toLowerCase()) score += 10;
      if (track.isFavorite) score += 4;
      score = Math.min(99, score - (idx % 3));
      return {
        track,
        matchScore: score,
        reason: track.genre.toLowerCase() === topGenre.toLowerCase()
          ? `Top Genre Match (${topGenre})`
          : `Based on your recent listening trends`
      };
    }).sort((a, b) => b.matchScore - a.matchScore).slice(0, 6);
  }, [tracks, topGenre]);

  // Handle Mood Mix Playback
  const handlePlayMoodMix = (moodId: string, genres: string[]) => {
    triggerHaptic(15);
    const matchingTracks = tracks.filter(t =>
      genres.some(g => g.toLowerCase() === t.genre.toLowerCase())
    );
    const targetQueue = matchingTracks.length > 0 ? matchingTracks : tracks;
    playTrack(targetQueue[0], targetQueue, 0);
  };

  return (
    <div className="space-y-6 pb-6">
      {/* AI Mix Generator Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-950/80 via-neutral-900 to-indigo-950/80 border border-purple-500/30 p-5 shadow-2xl">
        <div className="absolute top-0 right-0 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-300 bg-purple-500/20 border border-purple-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-purple-400" /> KPlay AI Mix Studio
            </span>
            <button
              onClick={() => {
                triggerHaptic(10);
                setIsSmartQueueOpen(true);
              }}
              className="text-xs text-indigo-300 font-bold hover:underline flex items-center gap-1"
            >
              <ListMusic className="w-3.5 h-3.5" /> Smart Queue
            </button>
          </div>

          <h3 className="text-xl font-black text-white tracking-tight">
            Personalized Moods & Smart Audio DSP
          </h3>
          <p className="text-xs text-neutral-300 leading-relaxed max-w-sm">
            On-device algorithmic recommendation engine tuned to your local listening history and genre preferences.
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <button
              onClick={() => {
                triggerHaptic(15);
                setIsSmartMixOpen(true);
              }}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-[#FF4E00] text-white font-bold text-xs shadow-lg shadow-purple-600/30 hover:opacity-90 transition-all flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" /> Generate Custom AI Mix
            </button>
            <button
              onClick={() => handlePlayMoodMix('nightdrive', ['Synthwave', 'Cyberpunk', 'Electronic'])}
              className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-white font-semibold text-xs hover:bg-white/20 transition-all flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-white" /> Quick Night Mix
            </button>
          </div>
        </div>
      </div>

      {/* 1. MOOD-BASED MIXES (Chill, Focus, Workout, Night Drive) */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#FF4E00]" /> Mood-Based Mixes
          </h3>
          <span className="text-[10px] font-mono text-neutral-400">4 Active DSP Profiles</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {MOOD_MIXES.map((mood) => {
            const matchingCount = tracks.filter(t =>
              mood.genres.some(g => g.toLowerCase() === t.genre.toLowerCase())
            ).length;

            return (
              <div
                key={mood.id}
                onClick={() => handlePlayMoodMix(mood.id, mood.genres)}
                className={`group relative p-3.5 rounded-3xl bg-gradient-to-br ${mood.gradient} border border-white/15 hover:border-[#FF4E00]/60 transition-all cursor-pointer overflow-hidden shadow-xl flex flex-col justify-between min-h-[130px]`}
              >
                <div className="flex items-start justify-between relative z-10">
                  <div className="p-2 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10">
                    {getMoodIcon(mood.iconName)}
                  </div>
                  <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-black/60 text-neutral-300 border border-white/10">
                    {matchingCount > 0 ? `${matchingCount} Tracks` : 'Local Auto'}
                  </span>
                </div>

                <div className="relative z-10 mt-3">
                  <h4 className="text-sm font-bold text-white group-hover:text-[#FF4E00] transition-colors leading-tight">
                    {mood.name}
                  </h4>
                  <p className="text-[10px] text-neutral-300 line-clamp-1 mt-0.5">{mood.subtitle}</p>
                </div>

                {/* Hover Play Button */}
                <div className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-[#FF4E00] text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-lg">
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. PERSONALIZED RECOMMENDATIONS BASED ON LISTENING HISTORY */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" /> Recommended For You
            </h3>
            <p className="text-[10px] text-neutral-400">Based on your top genre preference: <span className="text-purple-300 font-semibold">{topGenre}</span></p>
          </div>
        </div>

        <div className="space-y-2">
          {personalizedRecommendations.map(({ track, matchScore, reason }, idx) => (
            <div key={track.id} className="relative group">
              <TrackItem
                track={track}
                index={idx}
                showIndex
                onSelect={() => playTrack(track, personalizedRecommendations.map(r => r.track), idx)}
              />
              <div className="absolute right-12 top-1/2 -translate-y-1/2 hidden sm:block pointer-events-none">
                <span className="text-[9px] font-mono font-extrabold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {matchScore}% Vibe Match
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. RECENTLY PLAYED */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-sky-400" /> Recently Played
          </h3>
          <span className="text-[10px] font-mono text-neutral-400">{recentlyPlayedTracks.length} Saved</span>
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

      {/* 4. MOST PLAYED */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" /> Most Played Local Tracks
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
    </div>
  );
};
