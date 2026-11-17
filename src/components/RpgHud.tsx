import React from 'react';
import { PlayerStats } from '../types';
import { Volume2, VolumeX, Sparkles, Flame, Wind } from 'lucide-react';

interface RpgHudProps {
  stats: PlayerStats;
  onToggleSound: () => void;
  onOpenBreathing: () => void;
}

export const RpgHud: React.FC<RpgHudProps> = ({
  stats,
  onToggleSound,
  onOpenBreathing,
}) => {
  const expPercent = Math.min(100, Math.round((stats.exp / stats.maxExp) * 100));

  return (
    <header className="sticky top-0 z-30 bg-[#161424]/95 backdrop-blur-md border-b border-[#312a52] px-3 sm:px-6 py-2.5 transition-colors">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Player Level, Title, and EXP */}
        <div className="flex items-center gap-3 min-w-[200px]">
          {/* Level Badge */}
          <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-[#ec4899] to-[#8b5cf6] p-[2px] shadow-lg shadow-purple-900/30 shrink-0">
            <div className="w-full h-full bg-[#18152b] rounded-[10px] flex flex-col items-center justify-center">
              <span className="text-[10px] text-pink-300 font-bold uppercase tracking-wider font-pixel">LV</span>
              <span className="text-sm font-black text-white leading-none font-pixel">{stats.level}</span>
            </div>
          </div>

          {/* Title & EXP Bar */}
          <div className="flex flex-col gap-1 min-w-[140px] sm:min-w-[170px]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-pink-200 truncate max-w-[140px] sm:max-w-[180px] tracking-wide">
                {stats.title}
              </span>
              <span className="text-[11px] font-mono text-purple-300/80 pl-1 tabular-nums">
                {stats.exp}/{stats.maxExp} XP
              </span>
            </div>

            {/* Exp progress bar */}
            <div className="w-full h-2.5 bg-[#25203d] rounded-full overflow-hidden border border-purple-800/40 p-[1px]">
              <div
                className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-400 rounded-full transition-all duration-500 ease-out shadow-[0_0_8px_rgba(236,72,153,0.5)]"
                style={{ width: `${expPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center: Currencies & Streak */}
        <div className="flex items-center gap-2 sm:gap-4 order-3 sm:order-2">
          {/* Yarn Mana */}
          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#201c36] border border-pink-500/20 text-xs shadow-inner"
            title="Yarn Mana: Earned through study focus and micro-goals"
          >
            <span className="text-base leading-none">🧶</span>
            <div className="flex flex-col">
              <span className="text-[10px] text-pink-300/70 font-semibold leading-tight uppercase tracking-wider">Mana</span>
              <span className="font-mono font-bold text-pink-200 tabular-nums leading-none">{stats.yarnMana}</span>
            </div>
          </div>

          {/* Sketch Ink */}
          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#201c36] border border-amber-500/20 text-xs shadow-inner"
            title="Sketch Ink: Earned from defeating study bosses & raids"
          >
            <span className="text-base leading-none">🖋️</span>
            <div className="flex flex-col">
              <span className="text-[10px] text-amber-300/70 font-semibold leading-tight uppercase tracking-wider">Ink</span>
              <span className="font-mono font-bold text-amber-200 tabular-nums leading-none">{stats.sketchInk}</span>
            </div>
          </div>

          {/* Daily Streak */}
          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#201c36] border border-orange-500/20 text-xs shadow-inner"
            title="Daily Streak: Days you've focused or crafted!"
          >
            <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
            <div className="flex flex-col">
              <span className="text-[10px] text-orange-300/70 font-semibold leading-tight uppercase tracking-wider">Streak</span>
              <span className="font-mono font-bold text-orange-200 tabular-nums leading-none">{stats.streak}d</span>
            </div>
          </div>
        </div>

        {/* Right: Quick Tools (Distraction Buster & Sound) */}
        <div className="flex items-center gap-2 order-2 sm:order-3">
          {/* Emergency Distraction Buster Button */}
          <button
            onClick={onOpenBreathing}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-teal-500/20 to-emerald-500/20 hover:from-teal-500/30 hover:to-emerald-500/30 text-teal-200 border border-teal-500/40 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 group cursor-pointer whitespace-nowrap"
            title="Emergency Distraction Buster: 10s calm breath reset"
          >
            <Wind className="w-3.5 h-3.5 text-teal-300 group-hover:rotate-12 transition-transform" />
            <span>Reset Focus</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            aria-label={stats.soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
            className="p-2 rounded-lg bg-[#201c36] hover:bg-[#2c264a] text-purple-300 hover:text-white border border-[#3b335c] transition-colors cursor-pointer"
            title={stats.soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
          >
            {stats.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-pink-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-gray-500" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
