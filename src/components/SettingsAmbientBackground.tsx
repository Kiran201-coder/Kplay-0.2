import React from 'react';
import { useSettings } from '../context/SettingsContext';
import { motion } from 'motion/react';

export const SettingsAmbientBackground: React.FC = () => {
  const { settings } = useSettings();
  
  if (!settings.animatedAmbientBackground) {
    return null;
  }

  const reduceMotion = settings.reduceMotion;

  return (
    <div className="fixed inset-0 pointer-events-none z-[-5] overflow-hidden bg-black select-none">
      {/* Base AMOLED layer */}
      <div className="absolute inset-0 bg-black" />

      {/* Animated fluid shapes */}
      <div className="absolute inset-0 w-full h-full transform-gpu opacity-40">
        <motion.div
          animate={reduceMotion ? {} : {
            x: ['-5%', '5%', '-2%', '-5%'],
            y: ['-5%', '2%', '5%', '-5%'],
            scale: [1, 1.05, 0.95, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] min-w-[500px] min-h-[500px] rounded-full blur-[120px] mix-blend-screen"
          style={{ background: 'radial-gradient(circle, rgba(255, 78, 0, 0.4) 0%, rgba(0,0,0,0) 70%)' }} // Flame Orange
        />

        <motion.div
          animate={reduceMotion ? {} : {
            x: ['5%', '-5%', '2%', '5%'],
            y: ['5%', '-2%', '-5%', '5%'],
            scale: [0.95, 1.05, 1, 0.95],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute bottom-[-10%] right-[-20%] w-[80vw] h-[80vw] min-w-[600px] min-h-[600px] rounded-full blur-[140px] mix-blend-screen"
          style={{ background: 'radial-gradient(circle, rgba(75, 0, 130, 0.4) 0%, rgba(0,0,0,0) 70%)' }} // Deep Indigo
        />
        
        <motion.div
          animate={reduceMotion ? {} : {
            x: ['0%', '8%', '-4%', '0%'],
            y: ['0%', '-6%', '4%', '0%'],
            scale: [1, 0.9, 1.1, 1],
          }}
          transition={{
            duration: 35,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-[30%] left-[20%] w-[60vw] h-[60vw] min-w-[400px] min-h-[400px] rounded-full blur-[100px] mix-blend-screen"
          style={{ background: 'radial-gradient(circle, rgba(168, 85, 247, 0.25) 0%, rgba(0,0,0,0) 70%)' }} // Soft purple hint
        />
      </div>

      {/* Dimming overlay to keep text readable */}
      <div className="absolute inset-0 bg-black/60" />
    </div>
  );
};
