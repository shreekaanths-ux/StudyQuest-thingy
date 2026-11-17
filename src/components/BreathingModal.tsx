import React, { useState, useEffect } from 'react';
import { X, Sparkles, Heart } from 'lucide-react';
import { sound } from '../utils/audio';

interface BreathingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

export const BreathingModal: React.FC<BreathingModalProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(10);
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');

  useEffect(() => {
    if (!isOpen) {
      setSecondsLeft(10);
      setPhase('Inhale');
      return;
    }

    sound.playBreathBell('in');

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          sound.playTaskComplete();
          if (onComplete) onComplete();
          return 0;
        }
        const next = prev - 1;
        // 10s breakdown:
        // 10 -> 7 (4s): Inhale
        // 6 -> 5 (2s): Hold
        // 4 -> 1 (4s): Exhale
        if (next >= 7) {
          setPhase('Inhale');
        } else if (next >= 5) {
          setPhase('Hold');
        } else {
          setPhase('Exhale');
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, onComplete]);

  // Phase sound triggers
  useEffect(() => {
    if (!isOpen) return;
    if (phase === 'Exhale' && secondsLeft === 4) {
      sound.playBreathBell('out');
    }
  }, [phase, secondsLeft, isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="breathing-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-sm bg-[#1a172e] border border-teal-500/40 rounded-2xl p-6 text-center shadow-2xl shadow-teal-900/30 flex flex-col items-center">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close focus reset"
          className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2 text-teal-300 font-pixel text-xs tracking-wider uppercase mb-1">
          <Sparkles className="w-4 h-4 text-teal-400" />
          <span>Distraction Buster</span>
        </div>
        <h2 id="breathing-title" className="text-lg font-bold text-white mb-1">
          10-Second Mental Reset
        </h2>
        <p className="text-xs text-purple-200/70 max-w-xs mb-6">
          ADHD brains bounce when overwhelmed. Release the guilt, let go of tabs, and breathe with the glowing circle.
        </p>

        {/* Breathing Animation Circle */}
        <div className="relative w-44 h-44 flex items-center justify-center mb-6">
          {/* Outer glow ring */}
          <div
            className={`absolute inset-0 rounded-full bg-gradient-to-tr from-teal-500/20 via-pink-500/20 to-indigo-500/20 transition-all duration-1000 ease-in-out ${
              phase === 'Inhale'
                ? 'scale-100 blur-lg opacity-80'
                : phase === 'Hold'
                ? 'scale-100 blur-md opacity-100'
                : 'scale-75 blur-sm opacity-40'
            }`}
          />

          {/* Dynamic breathing orb */}
          <div
            className={`w-32 h-32 rounded-full border-2 border-teal-400/80 bg-gradient-to-br from-teal-500/40 via-purple-600/30 to-pink-500/30 flex flex-col items-center justify-center shadow-xl transition-all duration-1000 ease-in-out ${
              phase === 'Inhale'
                ? 'scale-110 shadow-teal-500/40'
                : phase === 'Hold'
                ? 'scale-110 shadow-purple-500/50'
                : 'scale-75 shadow-pink-500/20'
            }`}
          >
            <span className="font-pixel text-xs font-bold text-teal-200 uppercase tracking-widest mb-1">
              {phase}
            </span>
            <span className="text-2xl font-black font-mono text-white tabular-nums">
              {secondsLeft}s
            </span>
          </div>
        </div>

        {/* Guided prompt */}
        <div className="min-h-[44px] flex items-center justify-center text-xs font-medium text-teal-100 px-4">
          {phase === 'Inhale' && 'Inhale deep focus... filling your chest gently.'}
          {phase === 'Hold' && 'Hold... you do not have to do everything all at once.'}
          {phase === 'Exhale' && 'Exhale out the noise. Just one single tiny step next.'}
          {secondsLeft === 0 && 'Reset complete! Your brain is ready for 1 small win. ✨'}
        </div>

        {/* Dismiss action */}
        <button
          onClick={onClose}
          className="mt-4 w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-500 active:scale-98 text-white rounded-xl text-xs font-bold tracking-wide transition-all shadow-md shadow-teal-900/40 cursor-pointer"
        >
          {secondsLeft === 0 ? "I'm Ready to Focus!" : "Return to My Quest"}
        </button>
      </div>
    </div>
  );
};
