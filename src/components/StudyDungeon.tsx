import React, { useState, useEffect, useRef } from 'react';
import { PlayerStats, Task, BossInfo } from '../types';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Sparkles,
  Zap,
  Volume2,
  VolumeX,
  Swords,
  Gift,
  HelpCircle,
} from 'lucide-react';

interface StudyDungeonProps {
  stats: PlayerStats;
  tasks: Task[];
  onUpdateStats: (newStats: PlayerStats) => void;
  onUpdateTasks: (newTasks: Task[]) => void;
}

const BOSS_PRESETS: Record<'micro' | 'pomodoro' | 'boss', BossInfo> = {
  micro: {
    id: 'boss-slime',
    name: 'Procrastination Slime',
    title: 'The Sticky Dopamine Thief',
    maxHp: 60,
    currentHp: 60,
    spriteType: 'slime',
    rewardMana: 35,
    rewardInk: 20,
    rewardExp: 45,
  },
  pomodoro: {
    id: 'boss-goblin',
    name: 'Distraction Goblin',
    title: 'Wielder of Infinite Open Browser Tabs',
    maxHp: 100,
    currentHp: 100,
    spriteType: 'goblin',
    rewardMana: 50,
    rewardInk: 50,
    rewardExp: 80,
  },
  boss: {
    id: 'boss-dragon',
    name: 'Doomscroll Wyrm',
    title: 'Overlord of 3-Hour Short-Form Video Spirals',
    maxHp: 180,
    currentHp: 180,
    spriteType: 'dragon',
    rewardMana: 90,
    rewardInk: 80,
    rewardExp: 150,
  },
};

export const StudyDungeon: React.FC<StudyDungeonProps> = ({
  stats,
  tasks,
  onUpdateStats,
  onUpdateTasks,
}) => {
  // Timer State
  const [selectedDurationMinutes, setSelectedDurationMinutes] = useState<number>(25);
  const [timerMode, setTimerMode] = useState<'micro' | 'pomodoro' | 'boss'>('pomodoro');
  const [secondsRemaining, setSecondsRemaining] = useState<number>(25 * 60);
  const [isActive, setIsActive] = useState<boolean>(false);

  // Boss & Battle State
  const [boss, setBoss] = useState<BossInfo>(BOSS_PRESETS.pomodoro);
  const [floatingDamages, setFloatingDamages] = useState<{ id: number; text: string; critical?: boolean }[]>([]);
  const [bossShake, setBossShake] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);

  // ADHD Micro-task input
  const [newTaskInput, setNewTaskInput] = useState('');
  const [showMicroHelper, setShowMicroHelper] = useState(false);

  // Ambient sound selector
  const [ambientType, setAmbientType] = useState<'off' | 'rain' | 'fireplace' | 'purr'>('off');

  // Flashcard quick spark
  const [showFlashcardPrompt, setShowFlashcardPrompt] = useState(false);
  const [flashcardQ, setFlashcardQ] = useState('');
  const [flashcardA, setFlashcardA] = useState('');
  const [userCardAnswer, setUserCardAnswer] = useState('');
  const [cardRevealed, setCardRevealed] = useState(false);

  // Track elapsed focus for periodic 1-min boss damage
  const secondsFocusedThisSession = useRef(0);

  // Timer Tick Effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }

          secondsFocusedThisSession.current += 1;

          // Every 60 seconds of focus, deal 4 damage to boss!
          if (secondsFocusedThisSession.current % 60 === 0) {
            dealDamageToBoss(4, '1m Focus Strike!');
          }

          return prev - 1;
        });
      }, 1000);
    } else if (secondsRemaining === 0 && isActive) {
      handleTimerComplete();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsRemaining]);

  // Set preset timer
  const setPreset = (mode: 'micro' | 'pomodoro' | 'boss', minutes: number) => {
    setIsActive(false);
    setTimerMode(mode);
    setSelectedDurationMinutes(minutes);
    setSecondsRemaining(minutes * 60);
    secondsFocusedThisSession.current = 0;
    setBoss({ ...BOSS_PRESETS[mode] });
  };

  const toggleTimer = () => {
    if (!isActive) {
      sound.playCoin();
    }
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSecondsRemaining(selectedDurationMinutes * 60);
    secondsFocusedThisSession.current = 0;
    setBoss({ ...BOSS_PRESETS[timerMode] });
  };

  const addTimeBonus = (minutes: number) => {
    sound.playStitchClick();
    setSecondsRemaining((prev) => prev + minutes * 60);
  };

  // Battle mechanic: dealing damage
  const dealDamageToBoss = (damage: number, label?: string, isCrit = false) => {
    sound.playBossHit();
    setBossShake(true);
    setTimeout(() => setBossShake(false), 300);

    const hitId = Date.now() + Math.random();
    setFloatingDamages((prev) => [
      ...prev.slice(-3),
      { id: hitId, text: label ? `${label} (-${damage} HP)` : `-${damage} HP`, critical: isCrit },
    ]);
    setTimeout(() => {
      setFloatingDamages((prev) => prev.filter((d) => d.id !== hitId));
    }, 1200);

    setBoss((prev) => {
      const nextHp = Math.max(0, prev.currentHp - damage);
      if (nextHp === 0 && prev.currentHp > 0) {
        handleBossDefeated();
      }
      return { ...prev, currentHp: nextHp };
    });
  };

  // Handle boss defeat
  const handleBossDefeated = () => {
    sound.playBossDefeat();
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ec4899', '#a855f7', '#fbbf24', '#34d399'],
    });

    // Reward player
    grantRewards(boss.rewardMana, boss.rewardInk, boss.rewardExp);
    setShowVictoryModal(true);
  };

  // Handle timer completion
  const handleTimerComplete = () => {
    setIsActive(false);
    sound.playTimerBell();

    // Finish boss if still alive
    if (boss.currentHp > 0) {
      dealDamageToBoss(boss.currentHp, 'Final Focus Burst!', true);
    } else {
      setShowVictoryModal(true);
    }
  };

  // Grant rewards + Level up checking
  const grantRewards = (mana: number, ink: number, expGained: number) => {
    let newExp = stats.exp + expGained;
    let newLevel = stats.level;
    let newMaxExp = stats.maxExp;
    let leveledUp = false;

    while (newExp >= newMaxExp) {
      newExp -= newMaxExp;
      newLevel += 1;
      newMaxExp = 100 + (newLevel - 1) * 60;
      leveledUp = true;
    }

    if (leveledUp) {
      setTimeout(() => {
        sound.playLevelUp();
        confetti({
          particleCount: 120,
          spread: 90,
          origin: { y: 0.4 },
          colors: ['#f472b6', '#c084fc', '#38bdf8', '#fde047'],
        });
      }, 500);
    }

    onUpdateStats({
      ...stats,
      level: newLevel,
      exp: newExp,
      maxExp: newMaxExp,
      yarnMana: stats.yarnMana + mana,
      sketchInk: stats.sketchInk + ink,
      activeFocusMinutesToday: stats.activeFocusMinutesToday + selectedDurationMinutes,
    });
  };

  // Task checkoff handler
  const toggleTask = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const willBeCompleted = !task.completed;
    const updated = tasks.map((t) => (t.id === taskId ? { ...t, completed: willBeCompleted } : t));
    onUpdateTasks(updated);

    if (willBeCompleted) {
      sound.playTaskComplete();
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.7 },
      });

      // Award +15 Yarn Mana, +20 EXP, and deal 25 damage to the boss!
      grantRewards(15, 0, 20);
      dealDamageToBoss(25, 'Task Smashed!', true);
    }
  };

  const addTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTaskInput.trim()) return;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: newTaskInput.trim(),
      completed: false,
      category: 'study',
      createdAt: Date.now(),
    };
    onUpdateTasks([newTask, ...tasks]);
    setNewTaskInput('');
    sound.playStitchClick();
  };

  const deleteTask = (taskId: string) => {
    onUpdateTasks(tasks.filter((t) => t.id !== taskId));
    sound.playStitchClick();
  };

  // ADHD Micro-Breakdown generator
  const applyMicroBreakdown = (baseGoal: string) => {
    const clean = baseGoal.trim() || 'Homework Assignment';
    const micro1: Task = {
      id: `task-${Date.now()}-1`,
      title: `Step 1: Open ${clean} & write your name`,
      completed: false,
      category: 'study',
      createdAt: Date.now(),
    };
    const micro2: Task = {
      id: `task-${Date.now()}-2`,
      title: `Step 2: Read just 3 sentences or do 1 problem`,
      completed: false,
      category: 'study',
      createdAt: Date.now() + 1,
    };
    const micro3: Task = {
      id: `task-${Date.now()}-3`,
      title: `Step 3: Jot down 1 bullet point or sketch rough outline`,
      completed: false,
      category: 'study',
      createdAt: Date.now() + 2,
    };
    onUpdateTasks([micro1, micro2, micro3, ...tasks]);
    setNewTaskInput('');
    setShowMicroHelper(false);
    sound.playTaskComplete();
  };

  // Ambient sound handler
  const handleToggleAmbient = (type: 'off' | 'rain' | 'fireplace' | 'purr') => {
    setAmbientType(type);
    sound.toggleAmbientSound(type);
  };

  // Quick Flashcard Strike
  const triggerFlashcardStrike = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userCardAnswer.trim()) return;
    setCardRevealed(true);
    sound.playTaskComplete();
    dealDamageToBoss(30, 'Flashcard Spell!', true);
    grantRewards(10, 5, 15);
  };

  // Formatting MM:SS
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const totalSeconds = selectedDurationMinutes * 60;
  const progressPercent = totalSeconds > 0 ? ((totalSeconds - secondsRemaining) / totalSeconds) * 100 : 0;
  const bossHpPercent = Math.max(0, Math.min(100, Math.round((boss.currentHp / boss.maxHp) * 100)));

  return (
    <div className="space-y-6">
      {/* Top Banner / Mode Intro */}
      <div className="bg-gradient-to-r from-[#201938] via-[#291b3b] to-[#201938] border border-purple-500/30 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-2xl shrink-0">
            ⚔️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-pixel text-pink-400 uppercase tracking-wider">Dungeon Floor 1</span>
              <span className="text-xs text-purple-300/70">· Boss Encounter</span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white font-sans">
              Focus Arena: Defeat Procrastination
            </h1>
            <p className="text-xs text-purple-200/70">
              Every minute focused chips away at the boss. Complete micro-goals for devastating critical strikes!
            </p>
          </div>
        </div>

        {/* Ambient Sound Controls */}
        <div className="flex items-center gap-1.5 p-1 bg-[#161226] border border-purple-800/40 rounded-xl text-xs shrink-0">
          <span className="px-2 text-purple-300 text-[11px] font-medium hidden sm:inline">Sound:</span>
          {(['off', 'rain', 'fireplace', 'purr'] as const).map((type) => (
            <button
              key={type}
              onClick={() => handleToggleAmbient(type)}
              className={`px-2.5 py-1 rounded-lg font-medium capitalize transition-all cursor-pointer ${
                ambientType === type
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-purple-300/70 hover:text-white hover:bg-white/5'
              }`}
            >
              {type === 'off' ? 'Quiet' : type === 'purr' ? '🐱 Purr' : type === 'rain' ? '🌧️ Rain' : '🔥 Hearth'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Left = Arena & Boss / Right = Timer Controls & Micro Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Visual Enemy Encounter Arena (5 cols) */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="bg-[#1b172e] border border-[#3b325c] rounded-2xl p-5 shadow-xl flex-1 flex flex-col justify-between relative overflow-hidden">
            {/* Background Dungeon Grid Pattern */}
            <div
              className="absolute inset-0 opacity-10 pointer-events-none"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 10px 10px, #a855f7 1.5px, transparent 0)',
                backgroundSize: '24px 24px',
              }}
            />

            {/* Boss Info Header */}
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-pixel bg-rose-500/20 text-rose-300 border border-rose-500/30 uppercase">
                    Boss
                  </span>
                  <span className="text-xs text-rose-200/70 font-mono font-medium">{boss.title}</span>
                </div>
                <h3 className="text-lg font-bold text-white mt-1">{boss.name}</h3>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-mono text-purple-300 tabular-nums">
                  HP {boss.currentHp}/{boss.maxHp}
                </span>
              </div>
            </div>

            {/* Boss HP Bar */}
            <div className="relative z-10 w-full h-3 bg-[#130f24] rounded-full overflow-hidden border border-rose-500/40 mt-3 p-[1px]">
              <div
                className="h-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 rounded-full transition-all duration-300"
                style={{ width: `${bossHpPercent}%` }}
              />
            </div>

            {/* Visual Enemy Encounter Sprite Arena */}
            <div className="relative z-10 my-8 flex flex-col items-center justify-center min-h-[180px]">
              {/* Floating Combat Damage Numbers */}
              {floatingDamages.map((dmg) => (
                <div
                  key={dmg.id}
                  className={`absolute -top-4 font-pixel animate-bounce z-20 pointer-events-none ${
                    dmg.critical
                      ? 'text-yellow-300 text-sm font-black drop-shadow-[0_0_8px_rgba(253,224,71,0.8)]'
                      : 'text-rose-400 text-xs font-bold'
                  }`}
                >
                  ⚔️ {dmg.text}
                </div>
              ))}

              {/* Monster Sprite Container with Shake feedback */}
              <div
                className={`relative w-44 h-44 flex items-center justify-center transition-transform duration-150 ${
                  bossShake ? 'translate-x-2 -translate-y-1 rotate-2' : ''
                }`}
              >
                {/* Visual Boss SVGs */}
                {boss.spriteType === 'slime' && (
                  <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_12px_24px_rgba(168,85,247,0.4)]">
                    <defs>
                      <radialGradient id="slimeGrad" cx="35%" cy="35%" r="65%">
                        <stop offset="0%" stopColor="#c084fc" />
                        <stop offset="70%" stopColor="#9333ea" />
                        <stop offset="100%" stopColor="#581c87" />
                      </radialGradient>
                    </defs>
                    {/* Shadow */}
                    <ellipse cx="60" cy="100" rx="42" ry="12" fill="#090514" opacity="0.6" />
                    {/* Slime body */}
                    <path
                      d="M 24 88 Q 16 64 36 44 Q 60 20 84 44 Q 104 64 96 88 Q 80 102 60 100 Q 40 102 24 88 Z"
                      fill="url(#slimeGrad)"
                      stroke="#d8b4fe"
                      strokeWidth="2.5"
                    />
                    {/* Slime Highlights */}
                    <ellipse cx="44" cy="48" rx="8" ry="4" fill="#f3e8ff" opacity="0.8" transform="rotate(-20 44 48)" />
                    {/* Sleepy / distracting eyes */}
                    <circle cx="48" cy="62" r="5" fill="#1e1b4b" />
                    <circle cx="72" cy="62" r="5" fill="#1e1b4b" />
                    <circle cx="50" cy="60" r="2" fill="#ffffff" />
                    <circle cx="74" cy="60" r="2" fill="#ffffff" />
                    {/* Drool */}
                    <path d="M 58 72 Q 60 84 62 72" fill="none" stroke="#e9d5ff" strokeWidth="2" strokeLinecap="round" />
                    {/* Slime Antenna with distracting phone */}
                    <path d="M 60 28 Q 66 12 75 14" fill="none" stroke="#c084fc" strokeWidth="3" strokeLinecap="round" />
                    <rect x="74" y="6" width="12" height="16" rx="2" fill="#38bdf8" stroke="#0369a1" strokeWidth="1" />
                    <circle cx="80" cy="19" r="1.5" fill="#ffffff" />
                  </svg>
                )}

                {boss.spriteType === 'goblin' && (
                  <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_12px_24px_rgba(234,179,8,0.3)]">
                    <defs>
                      <radialGradient id="goblinSkin" cx="40%" cy="40%" r="60%">
                        <stop offset="0%" stopColor="#86efac" />
                        <stop offset="70%" stopColor="#22c55e" />
                        <stop offset="100%" stopColor="#15803d" />
                      </radialGradient>
                    </defs>
                    <ellipse cx="60" cy="104" rx="38" ry="10" fill="#090514" opacity="0.6" />
                    {/* Pointy ears */}
                    <polygon points="18,48 40,55 35,68" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
                    <polygon points="102,48 80,55 85,68" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
                    {/* Goblin Body */}
                    <ellipse cx="60" cy="85" rx="26" ry="22" fill="#78350f" stroke="#451a03" strokeWidth="2" />
                    {/* Head */}
                    <circle cx="60" cy="56" r="26" fill="url(#goblinSkin)" stroke="#15803d" strokeWidth="2" />
                    {/* Snarky Goblin Eyes */}
                    <ellipse cx="48" cy="54" rx="6" ry="4" fill="#facc15" stroke="#713f12" strokeWidth="1.5" />
                    <circle cx="49" cy="54" r="2.5" fill="#000000" />
                    <ellipse cx="72" cy="54" rx="6" ry="4" fill="#facc15" stroke="#713f12" strokeWidth="1.5" />
                    <circle cx="73" cy="54" r="2.5" fill="#000000" />
                    {/* Pointy nose */}
                    <polygon points="58,58 66,66 58,66" fill="#16a34a" />
                    {/* Smirk & Fang */}
                    <path d="M 48 70 Q 60 76 74 68" fill="none" stroke="#14532d" strokeWidth="2" strokeLinecap="round" />
                    <polygon points="52,70 54,75 56,70" fill="#ffffff" />
                    {/* Infinite open browser tab icons around head */}
                    <g transform="translate(18, 14)">
                      <rect x="0" y="0" width="16" height="12" rx="2" fill="#ef4444" stroke="#991b1b" strokeWidth="1" />
                      <line x1="3" y1="4" x2="13" y2="4" stroke="#ffffff" strokeWidth="1.5" />
                    </g>
                    <g transform="translate(86, 16)">
                      <rect x="0" y="0" width="16" height="12" rx="2" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1" />
                      <line x1="3" y1="4" x2="13" y2="4" stroke="#ffffff" strokeWidth="1.5" />
                    </g>
                  </svg>
                )}

                {boss.spriteType === 'dragon' && (
                  <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_12px_28px_rgba(239,68,68,0.4)]">
                    <defs>
                      <radialGradient id="dragonScales" cx="35%" cy="35%" r="65%">
                        <stop offset="0%" stopColor="#f87171" />
                        <stop offset="70%" stopColor="#dc2626" />
                        <stop offset="100%" stopColor="#7f1d1d" />
                      </radialGradient>
                    </defs>
                    <ellipse cx="60" cy="106" rx="44" ry="10" fill="#090514" opacity="0.6" />
                    {/* Dragon Wings */}
                    <path d="M 20 60 Q 6 30 26 24 Q 40 40 38 65 Z" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1.5" />
                    <path d="M 100 60 Q 114 30 94 24 Q 80 40 82 65 Z" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1.5" />
                    {/* Dragon Horns */}
                    <path d="M 44 38 Q 30 18 36 8 Q 48 18 50 36 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />
                    <path d="M 76 38 Q 90 18 84 8 Q 72 18 70 36 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />
                    {/* Body */}
                    <ellipse cx="60" cy="80" rx="30" ry="24" fill="url(#dragonScales)" stroke="#450a0a" strokeWidth="2" />
                    {/* Underbelly plates */}
                    <ellipse cx="60" cy="82" rx="16" ry="18" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
                    {/* Head */}
                    <ellipse cx="60" cy="48" rx="22" ry="18" fill="url(#dragonScales)" stroke="#450a0a" strokeWidth="2" />
                    {/* Piercing Red Dragon Eyes */}
                    <circle cx="48" cy="46" r="4.5" fill="#facc15" />
                    <line x1="48" y1="42" x2="48" y2="50" stroke="#7f1d1d" strokeWidth="2" />
                    <circle cx="72" cy="46" r="4.5" fill="#facc15" />
                    <line x1="72" y1="42" x2="72" y2="50" stroke="#7f1d1d" strokeWidth="2" />
                    {/* Smoke puffs from nostrils */}
                    <circle cx="56" cy="58" r="1.5" fill="#450a0a" />
                    <circle cx="64" cy="58" r="1.5" fill="#450a0a" />
                    <path d="M 54 62 Q 46 68 50 72" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M 66 62 Q 74 68 70 72" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                )}
              </div>

              {/* Status Indicator */}
              <div className="text-center mt-2">
                <span className="text-xs text-purple-200/80 font-medium">
                  {boss.currentHp === 0
                    ? '🎉 Boss Vanquished! Claim your loot!'
                    : isActive
                    ? '⚔️ Battle in progress! Keep your focus active!'
                    : '⏳ Paused. Start focus timer to engage!'}
                </span>
              </div>
            </div>

            {/* Boss Bounty Cards */}
            <div className="relative z-10 pt-3 border-t border-purple-900/40 flex items-center justify-between text-xs text-purple-200">
              <span className="text-purple-400 font-medium">Victory Bounty:</span>
              <div className="flex items-center gap-3 font-mono font-bold">
                <span className="text-pink-300">+{boss.rewardMana} 🧶 Mana</span>
                <span className="text-amber-300">+{boss.rewardInk} 🖋️ Ink</span>
                <span className="text-indigo-300">+{boss.rewardExp} XP</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Focus Timer & ADHD Micro-Goal Checklist (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Timer Card */}
          <div className="bg-[#1b172e] border border-[#3b325c] rounded-2xl p-5 shadow-xl">
            {/* Preset Selector */}
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              <div className="flex items-center gap-1.5 p-1 bg-[#131024] rounded-xl border border-purple-800/30">
                <button
                  onClick={() => setPreset('micro', 10)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    timerMode === 'micro'
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  ⚡ 10m Micro-Sprint
                </button>
                <button
                  onClick={() => setPreset('pomodoro', 25)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    timerMode === 'pomodoro'
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  ⏱️ 25m Pomodoro Raid
                </button>
                <button
                  onClick={() => setPreset('boss', 45)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    timerMode === 'boss'
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  🐉 45m Boss Battle
                </button>
              </div>

              {/* +5 Min Quick Boost */}
              <button
                onClick={() => addTimeBonus(5)}
                className="px-2.5 py-1.5 bg-[#251f40] hover:bg-[#322a57] text-purple-200 text-xs font-semibold rounded-lg border border-purple-700/30 transition-all cursor-pointer"
                title="Add 5 minutes to current timer"
              >
                +5 Min Boost
              </button>
            </div>

            {/* Timer Big Display */}
            <div className="flex flex-col items-center justify-center my-4 py-3 bg-[#130f24] rounded-2xl border border-purple-900/40 relative overflow-hidden">
              {/* Progress Background bar */}
              <div
                className="absolute left-0 bottom-0 top-0 bg-purple-900/20 transition-all duration-1000 ease-linear pointer-events-none"
                style={{ width: `${progressPercent}%` }}
              />

              <div className="relative z-10 text-5xl sm:text-6xl font-black font-mono tracking-tight text-white tabular-nums drop-shadow-md">
                {timeFormatted}
              </div>
              <span className="relative z-10 text-xs text-purple-300/80 font-medium mt-1">
                {isActive ? '⚔️ Channeling Focus Attack...' : 'Ready when you are!'}
              </span>
            </div>

            {/* Timer Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={toggleTimer}
                className={`flex-1 py-3 px-6 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all active:scale-98 cursor-pointer ${
                  isActive
                    ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-950/40'
                    : 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white shadow-purple-950/40'
                }`}
              >
                {isActive ? (
                  <>
                    <Pause className="w-4 h-4" /> Pause Focus
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" /> Start Focus Session
                  </>
                )}
              </button>

              <button
                onClick={resetTimer}
                aria-label="Reset focus timer"
                className="p-3 bg-[#251f40] hover:bg-[#322a57] text-purple-300 hover:text-white rounded-xl border border-purple-700/30 transition-colors cursor-pointer"
                title="Reset Timer"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Task Checklist (ADHD-friendly micro-goals) */}
          <div className="bg-[#1b172e] border border-[#3b325c] rounded-2xl p-5 shadow-xl flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-base">📋</span>
                <div>
                  <h3 className="text-sm font-bold text-white leading-tight">
                    Micro-Task Hit List (Max 3 Focus Goals)
                  </h3>
                  <p className="text-[11px] text-purple-300/70">
                    ADHD tip: Keep them ridiculously small. Checkoff = +15 🧶, +20 XP, -25 HP boss damage!
                  </p>
                </div>
              </div>

              {/* Micro Breakdown Assistant Toggle */}
              <button
                onClick={() => setShowMicroHelper(!showMicroHelper)}
                className="px-2.5 py-1 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 rounded-lg text-[11px] text-pink-300 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Zap className="w-3 h-3 text-pink-400" />
                <span>Micro-Splitter</span>
              </button>
            </div>

            {/* Micro-Splitter helper box */}
            {showMicroHelper && (
              <div className="mb-4 p-3 bg-[#130f24] border border-pink-500/30 rounded-xl text-xs space-y-2 animate-fade-in">
                <p className="text-pink-200 font-medium">
                  Got a scary big task (e.g. &ldquo;Study Chemistry&rdquo;)? Type it below to automatically split it into 3 bite-sized steps!
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. History essay, Math problem set..."
                    className="flex-1 bg-[#1e1938] border border-purple-700/40 rounded-lg px-3 py-1.5 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-pink-500"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        applyMicroBreakdown((e.target as HTMLInputElement).value);
                      }
                    }}
                  />
                  <button
                    onClick={(e) => {
                      const input = (e.currentTarget.previousSibling as HTMLInputElement).value;
                      applyMicroBreakdown(input);
                    }}
                    className="px-3 py-1.5 bg-pink-600 hover:bg-pink-500 text-white rounded-lg font-bold text-xs cursor-pointer"
                  >
                    Break It Down!
                  </button>
                </div>
              </div>
            )}

            {/* Add Task Input Form */}
            <form onSubmit={addTask} className="flex gap-2 mb-4">
              <input
                type="text"
                value={newTaskInput}
                onChange={(e) => setNewTaskInput(e.target.value)}
                placeholder="Write 1 tiny homework task (e.g. 'Read page 14')..."
                className="flex-1 bg-[#130f24] border border-[#3b325c] rounded-xl px-3.5 py-2 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-pink-500/60"
              />
              <button
                type="submit"
                disabled={!newTaskInput.trim()}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>

            {/* Task Item List */}
            <div className="space-y-2 flex-1">
              {tasks.length === 0 ? (
                <div className="text-center py-6 text-xs text-purple-300/60 border border-dashed border-purple-800/40 rounded-xl">
                  No active micro-tasks. Add 1 tiny goal to unlock your focus streak! ✨
                </div>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      task.completed
                        ? 'bg-[#181329]/60 border-purple-900/30 text-purple-400/60'
                        : 'bg-[#201a38] border-purple-800/40 text-purple-100 hover:border-pink-500/40'
                    }`}
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="flex items-center gap-2.5 text-left flex-1 cursor-pointer group"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-purple-400 group-hover:text-pink-400 shrink-0" />
                      )}
                      <span className={`text-xs font-medium ${task.completed ? 'line-through' : ''}`}>
                        {task.title}
                      </span>
                    </button>

                    <button
                      onClick={() => deleteTask(task.id)}
                      aria-label="Delete micro task"
                      className="text-purple-400/40 hover:text-rose-400 p-1 rounded-md hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Flashcard Quick Strike Option */}
            <div className="mt-4 pt-3 border-t border-purple-900/30 flex items-center justify-between text-xs">
              <span className="text-purple-300/80">Want quick flashcard review practice?</span>
              <button
                onClick={() => setShowFlashcardPrompt(!showFlashcardPrompt)}
                className="text-pink-400 hover:text-pink-300 font-semibold cursor-pointer"
              >
                {showFlashcardPrompt ? 'Hide Flashcard' : '⚡ Cast Flashcard Spell'}
              </button>
            </div>

            {/* Flashcard Modal/Card */}
            {showFlashcardPrompt && (
              <div className="mt-3 p-3 bg-[#130f24] border border-amber-500/30 rounded-xl space-y-2 animate-fade-in text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-300">Rapid Flashcard Strike</span>
                  <span className="text-[10px] text-amber-200/60">Deals 30 DMG on completion!</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Question (e.g. Mitochondria is...?)"
                    value={flashcardQ}
                    onChange={(e) => setFlashcardQ(e.target.value)}
                    className="bg-[#1b172e] border border-purple-800/40 rounded-lg p-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Answer (e.g. Powerhouse of the cell)"
                    value={flashcardA}
                    onChange={(e) => setFlashcardA(e.target.value)}
                    className="bg-[#1b172e] border border-purple-800/40 rounded-lg p-2 text-xs text-white"
                  />
                </div>
                <form onSubmit={triggerFlashcardStrike} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Type your answer to test yourself..."
                    value={userCardAnswer}
                    onChange={(e) => setUserCardAnswer(e.target.value)}
                    className="flex-1 bg-[#1b172e] border border-purple-800/40 rounded-lg p-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    disabled={!userCardAnswer.trim()}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-bold rounded-lg text-xs cursor-pointer"
                  >
                    Strike!
                  </button>
                </form>
                {cardRevealed && flashcardA && (
                  <p className="text-emerald-300 text-[11px] pt-1">
                    Correct Answer: <span className="font-bold">{flashcardA}</span>. Good job practicing active recall!
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Victory Reward Modal */}
      {showVictoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm bg-[#1e1938] border-2 border-yellow-500/60 rounded-3xl p-6 text-center shadow-2xl shadow-yellow-900/40 flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-yellow-500/20 border border-yellow-400/50 flex items-center justify-center text-3xl mb-3 animate-bounce">
              🎁
            </div>
            <span className="text-xs font-pixel text-yellow-400 uppercase tracking-widest">Victory!</span>
            <h3 className="text-xl font-bold text-white mt-1 mb-2">Dungeon Boss Defeated!</h3>
            <p className="text-xs text-purple-200/80 mb-5">
              Outstanding focus work! You resisted procrastination and earned a legendary crafting reward pack!
            </p>

            {/* Loot List */}
            <div className="w-full bg-[#130f24] rounded-2xl p-4 border border-purple-800/40 space-y-2 mb-5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-pink-300">
                  <span>🧶</span> Yarn Mana
                </span>
                <span className="font-mono font-bold text-pink-200">+{boss.rewardMana}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-amber-300">
                  <span>🖋️</span> Sketch Ink
                </span>
                <span className="font-mono font-bold text-amber-200">+{boss.rewardInk}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-indigo-300">
                  <span>✨</span> Hero EXP
                </span>
                <span className="font-mono font-bold text-indigo-200">+{boss.rewardExp}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setShowVictoryModal(false);
                resetTimer();
              }}
              className="w-full py-3 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-sm transition-all shadow-lg cursor-pointer"
            >
              Collect Loot & Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
