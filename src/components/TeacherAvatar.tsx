import React, { useEffect, useState } from 'react';

interface TeacherAvatarProps {
  teacherId: string;
  expression: 'neutral' | 'happy' | 'thinking' | 'praising' | 'correcting' | 'surprised';
  isSpeaking: boolean;
  isThinking: boolean;
  isListening: boolean;
}

export const TeacherAvatar: React.FC<TeacherAvatarProps> = ({
  teacherId,
  expression,
  isSpeaking,
  isThinking,
  isListening
}) => {
  const [blink, setBlink] = useState(false);
  const [mouthPhase, setMouthPhase] = useState(0);

  // Periodic blinking eyes
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 4000);
    return () => clearInterval(blinkInterval);
  }, []);

  // Oscillation for mouth movement when speaking
  useEffect(() => {
    if (!isSpeaking) {
      setMouthPhase(0);
      return;
    }
    const mouthInterval = setInterval(() => {
      setMouthPhase((prev) => (prev + 1) % 4);
    }, 120);
    return () => clearInterval(mouthInterval);
  }, [isSpeaking]);

  // Gradient themes for teachers
  const getTheme = () => {
    switch (teacherId) {
      case 'sofia':
        return {
          bg: 'from-pink-500 via-purple-600 to-indigo-700',
          skin: '#FCD34D', // Warm peach
          hair: '#7C2D12', // Rich brown
          accent: '#EC4899',
        };
      case 'emma':
        return {
          bg: 'from-teal-400 via-emerald-500 to-cyan-600',
          skin: '#FDE047', // Sunlit yellow
          hair: '#B45309', // Ginger orange
          accent: '#10B981',
        };
      case 'john':
      default:
        return {
          bg: 'from-blue-600 via-slate-700 to-indigo-900',
          skin: '#FBCFE8', // Light rosy peach
          hair: '#1E293B', // Dark charcoal slate
          accent: '#3B82F6',
        };
    }
  };

  const theme = getTheme();

  // Eyebrow and eye transformations based on expressions
  const getFacialPaths = () => {
    let eyebrowLeftY = 42;
    let eyebrowRightY = 42;
    let eyeHeight = 6;
    let mouthPath = '';
    let cheekColor = 'opacity-20';

    // Base mouth curves
    const mouthOpenOffset = isSpeaking ? (mouthPhase === 1 ? 12 : mouthPhase === 2 ? 8 : mouthPhase === 3 ? 14 : 5) : 0;

    switch (expression) {
      case 'happy':
      case 'praising':
        // High eyebrows, big smile
        eyebrowLeftY = 38;
        eyebrowRightY = 38;
        cheekColor = 'opacity-40';
        if (isSpeaking) {
          mouthPath = `M 40 68 Q 50 ${76 + mouthOpenOffset} 60 68 Z`;
        } else {
          mouthPath = 'M 42 66 Q 50 78 58 66 Q 50 71 42 66';
        }
        break;

      case 'thinking':
        // One eyebrow raised, mouth tiny puckered
        eyebrowLeftY = 36;
        eyebrowRightY = 43;
        if (isSpeaking) {
          mouthPath = `M 44 68 Q 50 ${70 + mouthOpenOffset} 56 68 Z`;
        } else {
          mouthPath = 'M 46 68 Q 50 70 54 68 Q 50 67 46 68';
        }
        break;

      case 'correcting':
        // Focused eyebrows, small understanding smile
        eyebrowLeftY = 41;
        eyebrowRightY = 41;
        if (isSpeaking) {
          mouthPath = `M 41 68 Q 50 ${73 + mouthOpenOffset} 59 68 Z`;
        } else {
          mouthPath = 'M 44 68 Q 50 73 56 68';
        }
        break;

      case 'surprised':
        // High eyebrows, wide open mouth
        eyebrowLeftY = 35;
        eyebrowRightY = 35;
        if (isSpeaking) {
          mouthPath = `M 42 66 Q 50 ${80 + mouthOpenOffset} 58 66 Z`;
        } else {
          mouthPath = 'M 45 65 Q 50 82 55 65 Z';
        }
        break;

      case 'neutral':
      default:
        // Normal state
        eyebrowLeftY = 42;
        eyebrowRightY = 42;
        if (isSpeaking) {
          mouthPath = `M 40 68 Q 50 ${75 + mouthOpenOffset} 60 68 Z`;
        } else {
          mouthPath = 'M 43 68 Q 50 74 57 68';
        }
        break;
    }

    return { eyebrowLeftY, eyebrowRightY, eyeHeight, mouthPath, cheekColor };
  };

  const face = getFacialPaths();

  return (
    <div className="relative w-full aspect-square max-w-[200px] md:max-w-[280px] mx-auto flex items-center justify-center">
      {/* Dynamic Radar Glows when speaking or listening */}
      {isSpeaking && (
        <div className="absolute inset-0 rounded-full bg-pink-500/15 animate-ping" />
      )}
      {isListening && (
        <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-pulse duration-1000" />
      )}
      {isThinking && (
        <div className="absolute inset-0 rounded-full bg-blue-500/10 border-2 border-blue-400/30 animate-spin duration-3000" />
      )}

      {/* Main Avatar Container */}
      <div className={`relative w-full h-full rounded-full overflow-hidden shadow-2xl border-4 border-white/20 bg-gradient-to-tr ${theme.bg} transition-all duration-500`}>
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full select-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="faceShadow" cx="50%" cy="50%" r="50%">
              <stop offset="60%" stopColor={theme.skin} />
              <stop offset="100%" stopColor="#D97706" stopOpacity="0.25" />
            </radialGradient>
          </defs>

          {/* BACKGROUND AMBIENCE SHADOW */}
          <circle cx="50" cy="50" r="46" fill="black" opacity="0.1" />

          {/* HAIR BACK */}
          {teacherId === 'sofia' && (
            <path d="M 18 50 Q 15 80 20 95 Q 50 100 80 95 Q 85 80 82 50 C 85 20 15 20 18 50 Z" fill={theme.hair} />
          )}
          {teacherId === 'emma' && (
            <path d="M 22 45 Q 12 70 20 85 Q 50 90 80 85 Q 88 70 78 45 Z" fill={theme.hair} />
          )}

          {/* HEAD / SKIN */}
          <circle cx="50" cy="55" r="23" fill="url(#faceShadow)" />

          {/* NECK */}
          <path d="M 44 75 L 44 88 L 56 88 L 56 75 Z" fill={theme.skin} opacity="0.9" />
          <path d="M 44 75 Q 50 80 56 75 L 50 82 Z" fill="#B45309" opacity="0.15" />

          {/* CHEEKS */}
          <circle cx="37" cy="63" r="3" fill="#EF4444" className={`${face.cheekColor} transition-all duration-300`} />
          <circle cx="63" cy="63" r="3" fill="#EF4444" className={`${face.cheekColor} transition-all duration-300`} />

          {/* NOSE */}
          <path d="M 49 57 Q 50 63 52 61" stroke="#B45309" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.4" />

          {/* EYES (With blinking) */}
          {blink ? (
            <>
              {/* Closed eyes */}
              <line x1="33" y1="52" x2="41" y2="52" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
              <line x1="59" y1="52" x2="67" y2="52" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
            </>
          ) : (
            <>
              {/* Open eyes */}
              <ellipse cx="37" cy="52" rx="3.5" ry={isThinking ? 4 : 4.5} fill="#1F2937" />
              <ellipse cx="63" cy="52" rx="3.5" ry={isThinking ? 4 : 4.5} fill="#1F2937" />
              {/* Eye highlights */}
              <circle cx="38.5" cy="50.5" r="1" fill="white" />
              <circle cx="64.5" cy="50.5" r="1" fill="white" />
            </>
          )}

          {/* EYEBROWS */}
          <path d={`M 32 ${face.eyebrowLeftY} Q 37 ${face.eyebrowLeftY - 3} 42 ${face.eyebrowLeftY}`} stroke="#1F2937" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d={`M 58 ${face.eyebrowRightY} Q 63 ${face.eyebrowRightY - 3} 68 ${face.eyebrowRightY}`} stroke="#1F2937" strokeWidth="1.8" strokeLinecap="round" fill="none" />

          {/* MOUTH */}
          <path d={face.mouthPath} fill={isSpeaking ? '#991B1B' : 'none'} stroke="#991B1B" strokeWidth="2" strokeLinecap="round" className="transition-all duration-150" />
          {isSpeaking && (
            // Tiny tongue inside mouth
            <path d="M 46 72 Q 50 69 54 72 Q 50 76 46 72" fill="#F43F5E" />
          )}

          {/* HAIR FRONT / SPECIAL STYLES */}
          {teacherId === 'sofia' && (
            <>
              {/* Sofia's elegant hair bangs */}
              <path d="M 27 38 C 22 45 23 55 24 60 C 27 40 40 33 50 36 C 60 33 73 40 76 60 C 77 55 78 45 73 38 C 65 30 35 30 27 38 Z" fill={theme.hair} />
              {/* Sofia's chic round glasses */}
              <circle cx="37" cy="52" r="7" stroke="#F59E0B" strokeWidth="1.5" fill="none" opacity="0.8" />
              <circle cx="63" cy="52" r="7" stroke="#F59E0B" strokeWidth="1.5" fill="none" opacity="0.8" />
              <line x1="44" y1="52" x2="56" y2="52" stroke="#F59E0B" strokeWidth="1.5" opacity="0.8" />
              <line x1="27" y1="50" x2="30" y2="50" stroke="#F59E0B" strokeWidth="1" opacity="0.6" />
              <line x1="70" y1="50" x2="73" y2="50" stroke="#F59E0B" strokeWidth="1" opacity="0.6" />
            </>
          )}

          {teacherId === 'emma' && (
            <>
              {/* Emma's sporty short hair bang */}
              <path d="M 25 36 Q 38 24 53 33 Q 65 24 75 36 Q 63 35 50 36 Q 37 35 25 36" fill={theme.hair} />
              <path d="M 22 42 L 25 50 L 28 42 Z" fill={theme.hair} />
              <path d="M 78 42 L 75 50 L 72 42 Z" fill={theme.hair} />
              {/* Emma's tech learning headphones */}
              <path d="M 24 55 A 26 26 0 0 1 76 55" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              {/* Headphone ear pads */}
              <rect x="20" y="47" width="5" height="12" rx="2" fill="#1E2937" />
              <rect x="75" y="47" width="5" height="12" rx="2" fill="#1E2937" />
              <path d="M 22 59 Q 18 63 20 67" stroke="#10B981" strokeWidth="1.2" fill="none" /> {/* Mic stem */}
              <circle cx="21" cy="68" r="1.5" fill="#10B981" />
            </>
          )}

          {teacherId === 'john' && (
            <>
              {/* John's clean modern comb-over hairstyle */}
              <path d="M 25 38 Q 50 20 75 30 Q 77 48 74 52 Q 60 33 48 35 Q 35 34 25 40 Z" fill={theme.hair} />
              {/* John's neat beard shadow / stubble */}
              <path d="M 27 58 Q 28 78 50 81 Q 72 78 73 58 Q 68 74 50 74 Q 32 74 27 58 Z" fill="#1E2937" opacity="0.75" />
              {/* Mustache */}
              <path d="M 39 65 Q 50 63 61 65 Q 50 70 39 65" fill="#1E2937" opacity="0.8" />
            </>
          )}

          {/* CLOTHES / COLLARS */}
          {teacherId === 'sofia' && (
            <path d="M 22 95 Q 50 82 78 95 L 75 100 L 25 100 Z" fill="#4F46E5" />
          )}
          {teacherId === 'emma' && (
            <>
              <path d="M 22 95 Q 50 82 78 95 L 75 100 L 25 100 Z" fill="#14B8A6" />
              <path d="M 44 82 L 50 92 L 56 82 Z" fill="#FDE047" /> {/* Yellow collar v */}
            </>
          )}
          {teacherId === 'john' && (
            <>
              <path d="M 22 95 Q 50 84 78 95 L 75 100 L 25 100 Z" fill="#475569" />
              <path d="M 44 84 L 50 95 L 56 84 Z" fill="white" /> {/* Shirt collar */}
              <path d="M 48 95 L 50 100 L 52 95 Z" fill="#EF4444" /> {/* Red tie */}
            </>
          )}
        </svg>

        {/* Expression Badge Overlay */}
        <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-md text-[10px] font-mono text-white tracking-widest uppercase scale-90">
          {expression}
        </div>
      </div>
    </div>
  );
};
