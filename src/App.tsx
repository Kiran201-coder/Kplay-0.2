import React from 'react';
import { AudioProvider, useAudioPlayer } from './context/AudioContext';
import { DownloadProvider } from './context/DownloadContext';
import { SettingsProvider } from './context/SettingsContext';
import { AndroidHeader } from './components/AndroidHeader';
import { BottomNav } from './components/BottomNav';
import { MiniPlayer } from './components/MiniPlayer';
import { NowPlayingModal } from './components/NowPlayingModal';
import { FullScreenLyricsOverlay } from './components/FullScreenLyricsOverlay';
import { EqualizerModal } from './components/EqualizerModal';
import { PlaylistModal } from './components/PlaylistModal';
import { AIMixModal } from './components/AIMixModal';
import { SmartQueueModal } from './components/SmartQueueModal';
import { CinematicAmbientBackground } from './components/CinematicAmbientBackground';
import { HomeScreen } from './screens/HomeScreen';

import { SearchScreen } from './screens/SearchScreen';
import { LibraryScreen } from './screens/LibraryScreen';
import { SettingsScreen } from './screens/SettingsScreen';

const MainContent: React.FC = () => {
  const { currentScreen, isPlaying, glowIntensity, currentTrack, colorSpillEnabled } = useAudioPlayer();

  return (
    <div className="relative min-h-screen bg-black text-white font-sans selection:bg-[#FF4E00] selection:text-white flex flex-col justify-between overflow-x-hidden">
      {/* Cinematic Animated Ambient Background */}
      <CinematicAmbientBackground
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        glowIntensity={glowIntensity}
        colorSpillEnabled={colorSpillEnabled}
        mode="global"
      />

      {/* Android Top Header */}
      <AndroidHeader />

      {/* Main Screen Content View */}
      <main className="flex-1 max-w-md w-full mx-auto px-4 pt-4">
        {currentScreen === 'home' && <HomeScreen />}
        {currentScreen === 'search' && <SearchScreen />}
        {currentScreen === 'library' && <LibraryScreen />}
        {currentScreen === 'settings' && <SettingsScreen />}
      </main>

      {/* Floating Mini Player Bar */}
      <MiniPlayer />

      {/* Android Bottom Navigation */}
      <BottomNav />

      {/* Modals & Overlays */}
      <NowPlayingModal />
      <FullScreenLyricsOverlay />
      <EqualizerModal />
      <PlaylistModal />
      <AIMixModal />
      <SmartQueueModal />
    </div>

  );
};

export default function App() {
  return (
    <SettingsProvider>
      <DownloadProvider>
        <AudioProvider>
          <MainContent />
        </AudioProvider>
      </DownloadProvider>
    </SettingsProvider>
  );
}

