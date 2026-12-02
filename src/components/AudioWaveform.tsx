import React, { useEffect, useState } from 'react';

interface AudioWaveformProps {
  isActive: boolean;
  type: 'speaking' | 'listening' | 'thinking' | 'idle';
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({ isActive, type }) => {
  const [bars, setBars] = useState<number[]>([15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15]);

  useEffect(() => {
    if (!isActive) {
      setBars(Array(15).fill(6));
      return;
    }

    const interval = setInterval(() => {
      setBars((prev) =>
        prev.map(() => {
          if (type === 'speaking') {
            return Math.floor(Math.random() * 28) + 6;
          } else if (type === 'listening') {
            return Math.floor(Math.random() * 16) + 4;
          } else if (type === 'thinking') {
            // Slower, smooth wave
            const time = Date.now() * 0.003;
            return Math.floor(Math.sin(time) * 10) + 12;
          }
          return 6;
        })
      );
    }, 100);

    return () => clearInterval(interval);
  }, [isActive, type]);

  const getColorClass = () => {
    switch (type) {
      case 'speaking':
        return 'bg-pink-500';
      case 'listening':
        return 'bg-emerald-500';
      case 'thinking':
        return 'bg-blue-400';
      case 'idle':
      default:
        return 'bg-slate-400 opacity-40';
    }
  };

  return (
    <div className="flex items-center justify-center gap-1.5 h-12 px-4 rounded-xl bg-black/20 backdrop-blur-sm max-w-[200px] mx-auto transition-all duration-300">
      {type === 'listening' && isActive && (
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping mr-1" />
      )}
      <div className="flex items-end gap-[3px] h-10">
        {bars.map((height, idx) => (
          <div
            key={idx}
            className={`w-[4px] rounded-full transition-all duration-100 ${getColorClass()}`}
            style={{ height: `${height}px` }}
          />
        ))}
      </div>
    </div>
  );
};
