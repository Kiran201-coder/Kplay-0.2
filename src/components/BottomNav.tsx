import React, { useState, useEffect } from 'react';
import { Home, Search, Library, SlidersHorizontal } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioContext';
import { useSettings } from '../context/SettingsContext';
import { getLiquidGlassStyle } from '../utils/liquidGlass';
import { ScreenType } from '../types';
import { motion } from 'motion/react';

export const BottomNav: React.FC = () => {
  const { currentScreen, setCurrentScreen, currentTrack } = useAudioPlayer();
  const { settings } = useSettings();
  const [isScrolled, setIsScrolled] = useState(false);

  // Shrink subtly on scroll
  useEffect(() => {
    if (!settings.shrinkNavBarOnScroll) {
      setIsScrolled(false);
      return;
    }
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [settings.shrinkNavBarOnScroll]);

  const navItems: { id: ScreenType; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'library', label: 'Library', icon: Library },
    { id: 'settings', label: 'Settings', icon: SlidersHorizontal }
  ];

  const accentColor = currentTrack?.colorHex || '#FF4E00';
  const glass = getLiquidGlassStyle(settings, 'navBar', accentColor);

  const isFloating = settings.floatingNavBar;

  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 z-40 pointer-events-none transition-all duration-300 ${
        isFloating ? 'px-4 pb-4 pt-2' : 'px-0 pb-0 pt-0 bg-neutral-950 border-t border-white/10'
      }`}
    >
      <div className={`${isFloating ? 'max-w-md mx-auto' : 'w-full'} pointer-events-auto`}>
        <motion.div
          animate={{
            scale: isFloating && isScrolled ? 0.95 : 1,
            y: isFloating && isScrolled ? 2 : 0
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          style={glass.isGlassActive ? glass.style : {}}
          className={`relative flex items-center justify-around transition-all duration-300 ${
            isFloating
              ? 'rounded-3xl p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.8)] ring-1 ring-white/10 bg-white/5 backdrop-blur-2xl'
              : 'p-2 bg-neutral-950'
          }`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentScreen(item.id)}
                className={`relative flex flex-col items-center justify-center flex-1 py-2 px-3 rounded-2xl transition-all duration-300 ${
                  isActive ? 'text-white' : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavPill"
                    className="absolute inset-0 bg-gradient-to-r from-[#FF4E00]/30 to-indigo-900/40 border border-[#FF4E00]/40 rounded-2xl shadow-[0_0_15px_rgba(255,78,0,0.25)]"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <div className="relative z-10 flex flex-col items-center gap-1">
                  <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110 text-[#FF4E00]' : ''}`} />
                  <span className={`text-[11px] font-semibold tracking-wide ${isActive ? 'text-white font-bold' : 'text-neutral-400'}`}>
                    {item.label}
                  </span>
                </div>
              </button>
            );
          })}
        </motion.div>
      </div>
    </nav>
  );
};
