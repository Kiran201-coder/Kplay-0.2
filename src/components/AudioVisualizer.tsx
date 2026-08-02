import React, { useEffect, useRef } from 'react';
import { useAudioPlayer } from '../context/AudioContext';

interface AudioVisualizerProps {
  height?: number;
  barCount?: number;
  interactive?: boolean;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  height = 120,
  barCount = 28,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { getFrequencyData, isPlaying } = useAudioPlayer();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      const width = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, width, h);

      const freqData = getFrequencyData();
      const step = Math.floor(freqData.length / barCount) || 1;
      const totalSpacing = 4 * (barCount - 1);
      const barWidth = Math.max(2, (width - totalSpacing) / barCount);

      for (let i = 0; i < barCount; i++) {
        const val = isPlaying ? (freqData[i * step] || 30) : 10;
        const barHeight = Math.max(4, (val / 255) * h * 0.85);

        const x = i * (barWidth + 4);
        const y = h - barHeight;

        // Gradient for each spectrum bar (Electric Orange to Cyber Violet)
        const gradient = ctx.createLinearGradient(0, y, 0, h);
        gradient.addColorStop(0, '#FF4E00');
        gradient.addColorStop(0.5, '#A855F7');
        gradient.addColorStop(1, '#312E81');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, barWidth, barHeight, [4, 4, 0, 0]);
        } else {
          ctx.rect(x, y, barWidth, barHeight);
        }
        ctx.fill();

        // Top glow cap on peak
        if (isPlaying && val > 40) {
          ctx.shadowColor = '#FF4E00';
          ctx.shadowBlur = 10;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(x, y - 2, barWidth, 2);
          ctx.shadowBlur = 0;
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isPlaying, getFrequencyData, barCount]);

  return (
    <div className="relative w-full flex justify-center items-center overflow-hidden rounded-2xl bg-black/40 border border-white/10 p-2">
      <canvas
        ref={canvasRef}
        width={360}
        height={height}
        className="w-full h-auto max-h-36 block"
      />
      {/* Background Ambient Glow */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#FF4E00]/10 via-transparent to-indigo-900/10 pointer-events-none" />
    </div>
  );
};
