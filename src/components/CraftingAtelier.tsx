import React, { useState, useEffect, useRef } from 'react';
import {
  PlayerStats,
  Project,
  PetEquipment,
  ProjectType,
  InterestId,
  CustomReward,
  ProjectPattern,
} from '../types';
import { PetCompanion } from './PetCompanion';
import { PatternVault } from './PatternVault';
import { sound } from '../utils/audio';
import {
  SHOP_ITEMS,
  INTEREST_CATALOG,
  getInterestConfig,
  normalizeInterestId,
} from '../utils/storage';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Plus,
  Minus,
  RotateCcw,
  Mic,
  MicOff,
  Dice5,
  Check,
  SlidersHorizontal,
  Trash2,
  Gift,
  X,
  Play,
  Pause,
} from 'lucide-react';

interface CraftingAtelierProps {
  stats: PlayerStats;
  projects: Project[];
  petEquipment: PetEquipment;
  unlockedItems: string[];
  selectedInterests: InterestId[];
  customRewards: CustomReward[];
  onUpdateStats: (newStats: PlayerStats) => void;
  onUpdateProjects: (newProjects: Project[]) => void;
  onUpdatePetEquipment: (newEquip: PetEquipment) => void;
  onUpdateUnlockedItems: (newUnlocked: string[]) => void;
  onUpdateSelectedInterests: (interests: InterestId[]) => void;
  onUpdateCustomRewards: (rewards: CustomReward[]) => void;
}

const REWARD_EMOJI_CHOICES = [
  '🎨', '🧶', '🪡', '❎', '🧵', '✂️', '✍️', '📖', '🖌️',
  '🦢', '🎵', '📓', '🏺', '📷', '🎁', '🍵', '✨', '🌸',
];

export const CraftingAtelier: React.FC<CraftingAtelierProps> = ({
  stats,
  projects,
  petEquipment,
  unlockedItems,
  selectedInterests,
  customRewards,
  onUpdateStats,
  onUpdateProjects,
  onUpdatePetEquipment,
  onUpdateUnlockedItems,
  onUpdateSelectedInterests,
  onUpdateCustomRewards,
}) => {
  // Atelier sub-tab
  const [activeTab, setActiveTab] = useState<'counter' | 'ufo' | 'sanctuary'>('counter');

  // Shop view toggle: Pet Gear vs Personal Real-Life Hobby Rewards
  const [shopSection, setShopSection] = useState<'rewards' | 'pet_gear'>('rewards');
  const [filterShopByInterests, setFilterShopByInterests] = useState<boolean>(true);
  const [filterUfoByInterests, setFilterUfoByInterests] = useState<boolean>(false);

  // Customize Interests Modal
  const [showInterestsModal, setShowInterestsModal] = useState(false);

  // Active Project for Counter
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const activeProject = projects.find((p) => p.id === selectedProjectId) || projects[0];
  const activeInterestCfg = activeProject
    ? getInterestConfig(activeProject.type)
    : INTEREST_CATALOG[1];

  // Local Primary (currentStitches) & Secondary/Main (currentRows) Counters
  const [currentStitches, setCurrentStitches] = useState<number>(activeProject?.currentStitches || 0);
  const [currentRows, setCurrentRows] = useState<number>(activeProject?.currentRows || 0);
  const [targetRows, setTargetRows] = useState<number>(activeProject?.targetRows || 30);
  const [counterMode, setCounterMode] = useState<'stitches' | 'rows'>('stitches');

  // Live Minute Timer state (for drawing, painting, journaling, writing, and music minutes)
  const [isMinuteTimerRunning, setIsMinuteTimerRunning] = useState(false);
  const [minuteElapsedSec, setMinuteElapsedSec] = useState(0);

  // Keep refs fresh for interval & mic callbacks
  const latestRef = useRef({
    currentStitches,
    currentRows,
    targetRows,
    stats,
    projects,
    activeProject,
    counterMode,
    activeInterestCfg,
  });
  latestRef.current = {
    currentStitches,
    currentRows,
    targetRows,
    stats,
    projects,
    activeProject,
    counterMode,
    activeInterestCfg,
  };

  // Hands-Free Audio Desk-Tap Detector State
  const [isMicListening, setIsMicListening] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const [micThreshold, setMicThreshold] = useState(45);
  const [micError, setMicError] = useState<string | null>(null);

  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const lastTapTimeRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);

  // Keyboard shortcut toggle
  const [spacebarEnabled, setSpacebarEnabled] = useState(true);

  // ADHD Overwhelm Prompt
  const [activeBitePrompt, setActiveBitePrompt] = useState<{
    text: string;
    icon: string;
    label: string;
  } | null>(null);

  // Claimed Reward Banner
  const [claimedBanner, setClaimedBanner] = useState<string | null>(null);

  // Shop filter
  const [shopCategory, setShopCategory] = useState<'all' | 'hat' | 'outfit' | 'tool' | 'aura'>('all');

  // New Project Modal
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<ProjectType>(selectedInterests[0] || 'crochet');
  const [newTarget, setNewTarget] = useState('30');
  const [newNotes, setNewNotes] = useState('');

  // New Custom Reward Modal
  const [showNewRewardModal, setShowNewRewardModal] = useState(false);
  const [rewTitle, setRewTitle] = useState('');
  const [rewIcon, setRewIcon] = useState(
    INTEREST_CATALOG.find((i) => i.id === selectedInterests[0])?.icon || '🎁'
  );
  const [rewCost, setRewCost] = useState('25');
  const [rewPriceType, setRewPriceType] = useState<'yarnMana' | 'sketchInk'>('yarnMana');
  const [rewInterest, setRewInterest] = useState<InterestId | 'general'>(
    selectedInterests[0] || 'general'
  );

  // Sync counters & pause live timer when switching selected project
  useEffect(() => {
    setIsMinuteTimerRunning(false);
    setMinuteElapsedSec(0);
    if (activeProject) {
      setCurrentStitches(activeProject.currentStitches);
      setCurrentRows(activeProject.currentRows);
      setTargetRows(activeProject.targetRows || 30);
      const cfg = getInterestConfig(activeProject.type);
      // Default to 'rows' (minutes/pages/pics) for single-unit hobbies, 'stitches' for dual_craft & music reps
      if (cfg.counterType === 'minutes' || cfg.counterType === 'pages' || cfg.counterType === 'pics') {
        setCounterMode('rows');
      } else {
        setCounterMode('stitches');
      }
    }
  }, [activeProject?.id]);

  // Live Minute Timer Tick Effect
  useEffect(() => {
    if (!isMinuteTimerRunning) return;
    const interval = setInterval(() => {
      setMinuteElapsedSec((prev) => {
        if (prev + 1 >= 60) {
          // Completed 1 full minute!
          const {
            currentRows: rows,
            currentStitches: stitches,
            targetRows: tgt,
            stats: st,
            projects: projs,
            activeProject: actProj,
          } = latestRef.current;

          const nextMins = rows + 1;
          setCurrentRows(nextMins);

          if (actProj) {
            onUpdateProjects(
              projs.map((p) =>
                p.id === actProj.id
                  ? { ...p, currentStitches: stitches, currentRows: nextMins, lastWorked: Date.now() }
                  : p
              )
            );
          }

          sound.playCoin();
          if (tgt && nextMins === tgt) {
            sound.playTaskComplete();
            confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
          }

          onUpdateStats({
            ...st,
            yarnMana: st.yarnMana + 2,
            exp: st.exp + 5,
          });
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isMinuteTimerRunning]);

  // Save counters back to project
  const syncProjectCounters = (newStitches: number, newRows: number) => {
    const actProj = latestRef.current.activeProject;
    if (!actProj) return;
    const updated = latestRef.current.projects.map((p) =>
      p.id === actProj.id
        ? { ...p, currentStitches: newStitches, currentRows: newRows, lastWorked: Date.now() }
        : p
    );
    onUpdateProjects(updated);
  };

  // Increment primary counter (stitches / folds / music practice reps)
  const incrementPrimary = (delta = 1) => {
    sound.playStitchClick();
    const next = Math.max(0, latestRef.current.currentStitches + delta);
    setCurrentStitches(next);
    syncProjectCounters(next, latestRef.current.currentRows);

    if (delta > 0 && next % 10 === 0) {
      sound.playCoin();
      onUpdateStats({ ...latestRef.current.stats, exp: latestRef.current.stats.exp + 5 });
    }
  };

  // Increment main/secondary counter (rows / minutes / pages / pics)
  const incrementSecondary = (delta = 1, resetPrimary = false) => {
    sound.playStitchClick();
    const {
      currentRows: rows,
      currentStitches: stitches,
      targetRows: tgt,
      stats: st,
    } = latestRef.current;

    const next = Math.max(0, rows + delta);
    const nextStitches = resetPrimary ? 0 : stitches;
    setCurrentRows(next);
    if (resetPrimary) setCurrentStitches(0);
    syncProjectCounters(nextStitches, next);

    if (delta > 0) {
      if (tgt && rows < tgt && next >= tgt) {
        sound.playTaskComplete();
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 },
        });
      }
      onUpdateStats({
        ...st,
        yarnMana: st.yarnMana + delta * 2,
        exp: st.exp + delta * 5,
      });
    }
  };

  // Unified increment based on current active counter type & mode
  const handleMainIncrement = (amount = 1) => {
    const cfg = latestRef.current.activeInterestCfg;
    if (
      cfg.counterType === 'minutes' ||
      cfg.counterType === 'pages' ||
      cfg.counterType === 'pics'
    ) {
      incrementSecondary(amount, false);
    } else if (cfg.counterType === 'music') {
      if (latestRef.current.counterMode === 'stitches') {
        incrementPrimary(amount);
      } else {
        incrementSecondary(amount, false);
      }
    } else {
      // dual_craft
      if (latestRef.current.counterMode === 'stitches') {
        incrementPrimary(amount);
      } else {
        incrementSecondary(amount, true);
      }
    }
  };

  const handleMainDecrement = () => {
    const cfg = latestRef.current.activeInterestCfg;
    if (
      cfg.counterType === 'minutes' ||
      cfg.counterType === 'pages' ||
      cfg.counterType === 'pics'
    ) {
      if (latestRef.current.currentRows > 0) incrementSecondary(-1, false);
    } else if (latestRef.current.counterMode === 'stitches') {
      if (latestRef.current.currentStitches > 0) incrementPrimary(-1);
    } else {
      if (latestRef.current.currentRows > 0) incrementSecondary(-1, false);
    }
  };

  const resetAllCounters = () => {
    setIsMinuteTimerRunning(false);
    setMinuteElapsedSec(0);
    setCurrentStitches(0);
    setCurrentRows(0);
    syncProjectCounters(0, 0);
    sound.playStitchClick();
  };

  // Keyboard Spacebar trigger
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!spacebarEnabled || activeTab !== 'counter') return;
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT'
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleMainIncrement(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [spacebarEnabled, activeTab]);

  // Keep newType synced with preferred interest when opening modal
  useEffect(() => {
    if (showNewProjectModal && selectedInterests.length > 0) {
      setNewType(selectedInterests[0]);
    }
  }, [showNewProjectModal, selectedInterests]);

  // Hands-Free Desk Tap / Sound Detector using Web Audio API
  const toggleHandsFreeMic = async () => {
    if (isMicListening) {
      stopMicListening();
    } else {
      await startMicListening();
    }
  };

  const startMicListening = async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.3;
      source.connect(analyser);
      analyserRef.current = analyser;

      setIsMicListening(true);
      listenAudioLoop();
    } catch (err) {
      console.error('Microphone error', err);
      setMicError('Microphone permission required for hands-free desk tap.');
      setIsMicListening(false);
    }
  };

  const stopMicListening = () => {
    setIsMicListening(false);
    if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
      audioStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setMicVolume(0);
  };

  const listenAudioLoop = () => {
    if (!analyserRef.current) return;
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i];
    }
    const avg = sum / dataArray.length;
    const normalized = Math.min(100, Math.round((avg / 128) * 100));
    setMicVolume(normalized);

    const now = Date.now();
    if (normalized >= micThreshold && now - lastTapTimeRef.current > 450) {
      lastTapTimeRef.current = now;
      handleMainIncrement(1);
    }

    rafIdRef.current = requestAnimationFrame(listenAudioLoop);
  };

  useEffect(() => {
    return () => {
      stopMicListening();
    };
  }, []);

  // Toggle Interest Selection
  const toggleInterest = (id: InterestId) => {
    sound.playStitchClick();
    if (selectedInterests.includes(id)) {
      if (selectedInterests.length === 1) return;
      onUpdateSelectedInterests(selectedInterests.filter((item) => item !== id));
    } else {
      onUpdateSelectedInterests([...selectedInterests, id]);
    }
  };

  // Update patterns for the active project
  const handleUpdateActivePatterns = (newPatterns: ProjectPattern[]) => {
    if (!activeProject) return;
    onUpdateProjects(
      projects.map((p) =>
        p.id === activeProject.id
          ? { ...p, patterns: newPatterns, lastWorked: Date.now() }
          : p
      )
    );
  };

  // ADHD Bite-Sized Prompt generator filtered to user's selected interests
  const triggerADHDOverwhelmPrompt = () => {
    sound.playCoin();
    const activeCatalog = INTEREST_CATALOG.filter((c) =>
      selectedInterests.includes(c.id)
    );
    const poolCatalog = activeCatalog.length > 0 ? activeCatalog : INTEREST_CATALOG;

    const allPrompts = poolCatalog.flatMap((c) =>
      c.bitePrompts.map((text) => ({
        text,
        icon: c.icon,
        label: c.label,
      }))
    );

    const pick = allPrompts[Math.floor(Math.random() * allPrompts.length)];
    setActiveBitePrompt(pick);
  };

  // Add new project
  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const cfg = getInterestConfig(newType);

    const newProj: Project = {
      id: `proj-${Date.now()}`,
      title: newTitle.trim(),
      type: newType,
      currentRows: 0,
      targetRows: parseInt(newTarget) || 20,
      currentStitches: 0,
      notes: newNotes.trim() || `Ready to enjoy some cozy ${cfg.label.toLowerCase()} time!`,
      color: cfg.color,
      patterns: [],
      createdAt: Date.now(),
      lastWorked: Date.now(),
    };

    onUpdateProjects([newProj, ...projects]);
    setSelectedProjectId(newProj.id);
    setShowNewProjectModal(false);
    setNewTitle('');
    setNewNotes('');
    sound.playTaskComplete();
  };

  const handleDeleteProject = (projId: string) => {
    const remaining = projects.filter((p) => p.id !== projId);
    onUpdateProjects(remaining);
    if (selectedProjectId === projId && remaining[0]) {
      setSelectedProjectId(remaining[0].id);
    }
    sound.playStitchClick();
  };

  // Shop purchase & equip logic
  const handleBuyItem = (item: (typeof SHOP_ITEMS)[0]) => {
    const isUnlocked = unlockedItems.includes(item.id);
    if (isUnlocked) {
      const currentEquipped = petEquipment[item.slot];
      const isCurrentlyEquipped = currentEquipped === item.id;
      const nextEquip = {
        ...petEquipment,
        [item.slot]: isCurrentlyEquipped ? null : item.id,
      };
      onUpdatePetEquipment(nextEquip);
      sound.playStitchClick();
      return;
    }

    if (item.priceType === 'yarnMana' && stats.yarnMana < item.price) {
      sound.playBossHit();
      setClaimedBanner(
        `Need ${item.price - stats.yarnMana} more Yarn Mana 🧶 — defeat a study boss or check off micro-tasks!`
      );
      return;
    }
    if (item.priceType === 'sketchInk' && stats.sketchInk < item.price) {
      sound.playBossHit();
      setClaimedBanner(
        `Need ${item.price - stats.sketchInk} more Sketch Ink 🖋️ — complete a focus timer in Study Dungeon!`
      );
      return;
    }

    const newStats = {
      ...stats,
      yarnMana: item.priceType === 'yarnMana' ? stats.yarnMana - item.price : stats.yarnMana,
      sketchInk: item.priceType === 'sketchInk' ? stats.sketchInk - item.price : stats.sketchInk,
      exp: stats.exp + 15,
    };
    onUpdateStats(newStats);

    const newUnlocked = [...unlockedItems, item.id];
    onUpdateUnlockedItems(newUnlocked);

    onUpdatePetEquipment({
      ...petEquipment,
      [item.slot]: item.id,
    });

    sound.playTaskComplete();
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.5 },
    });
  };

  // Redeem a personal real-life hobby reward
  const handleClaimReward = (reward: CustomReward) => {
    if (reward.priceType === 'yarnMana' && stats.yarnMana < reward.cost) {
      sound.playBossHit();
      setClaimedBanner(
        `Need ${reward.cost - stats.yarnMana} more Yarn Mana 🧶 to unlock "${reward.title}"!`
      );
      return;
    }
    if (reward.priceType === 'sketchInk' && stats.sketchInk < reward.cost) {
      sound.playBossHit();
      setClaimedBanner(
        `Need ${reward.cost - stats.sketchInk} more Sketch Ink 🖋️ to unlock "${reward.title}"!`
      );
      return;
    }

    onUpdateStats({
      ...stats,
      yarnMana: reward.priceType === 'yarnMana' ? stats.yarnMana - reward.cost : stats.yarnMana,
      sketchInk: reward.priceType === 'sketchInk' ? stats.sketchInk - reward.cost : stats.sketchInk,
      exp: stats.exp + 10,
    });

    const updatedRewards = customRewards.map((r) =>
      r.id === reward.id ? { ...r, timesClaimed: r.timesClaimed + 1 } : r
    );
    onUpdateCustomRewards(updatedRewards);

    sound.playLevelUp();
    confetti({
      particleCount: 65,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#f472b6', '#fbbf24', '#34d399', '#c084fc'],
    });
    setClaimedBanner(
      `Reward Unlocked: ${reward.icon} ${reward.title}! Enjoy your guilt-free hobby break!`
    );
  };

  const handleCreateCustomReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rewTitle.trim()) return;

    const created: CustomReward = {
      id: `rew-${Date.now()}`,
      title: rewTitle.trim(),
      icon: rewIcon,
      cost: Math.max(5, parseInt(rewCost) || 20),
      priceType: rewPriceType,
      interestId: rewInterest,
      timesClaimed: 0,
    };

    onUpdateCustomRewards([created, ...customRewards]);
    setShowNewRewardModal(false);
    setRewTitle('');
    sound.playTaskComplete();
  };

  const handleDeleteCustomReward = (id: string) => {
    onUpdateCustomRewards(customRewards.filter((r) => r.id !== id));
    sound.playStitchClick();
  };

  // Filtered shop items
  const filteredShopItems = SHOP_ITEMS.filter((item) => {
    const matchesCat = shopCategory === 'all' ? true : item.slot === shopCategory;
    if (!matchesCat) return false;
    if (!filterShopByInterests) return true;
    if (!item.interests || item.interests.length === 0) return true;
    return item.interests.some((intId) => selectedInterests.includes(intId));
  });

  // Filtered custom rewards
  const filteredRewards = customRewards.filter((r) => {
    if (!filterShopByInterests) return true;
    if (!r.interestId || r.interestId === 'general') return true;
    return selectedInterests.includes(r.interestId);
  });

  // Filtered UFO projects
  const displayedProjects = filterUfoByInterests
    ? projects.filter((p) => selectedInterests.includes(normalizeInterestId(p.type)))
    : projects;

  const orderedCatalog = [
    ...INTEREST_CATALOG.filter((i) => selectedInterests.includes(i.id)),
    ...INTEREST_CATALOG.filter((i) => !selectedInterests.includes(i.id)),
  ];

  // Computed labels for the active Counter
  const cType = activeInterestCfg.counterType;
  const isMinutesMode =
    cType === 'minutes' || (cType === 'music' && counterMode === 'rows');
  const isSingleCountMode = cType === 'pages' || cType === 'pics';

  const bigDisplayValue =
    cType === 'dual_craft'
      ? counterMode === 'stitches'
        ? currentStitches
        : currentRows
      : cType === 'music'
      ? counterMode === 'stitches'
        ? currentStitches
        : currentRows
      : currentRows;

  const activeUnitSingular =
    cType === 'minutes'
      ? 'Minute'
      : cType === 'pages'
      ? 'Page'
      : cType === 'pics'
      ? 'Pic'
      : cType === 'music'
      ? counterMode === 'stitches'
        ? 'Practice Rep'
        : 'Minute'
      : counterMode === 'stitches'
      ? activeInterestCfg.primaryUnit.replace(/s$/, '')
      : activeInterestCfg.secondaryUnit.replace(/s$/, '');

  const activeUnitPlural =
    cType === 'minutes'
      ? 'Minutes'
      : cType === 'pages'
      ? 'Pages'
      : cType === 'pics'
      ? 'Pics'
      : cType === 'music'
      ? counterMode === 'stitches'
        ? 'Practice Reps'
        : 'Minutes'
      : counterMode === 'stitches'
      ? activeInterestCfg.primaryUnit
      : activeInterestCfg.secondaryUnit;

  return (
    <div className="space-y-6">
      {/* Atelier Mode Header Navigation */}
      <div className="bg-[#1b172e] border border-[#3b325c] rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        {/* Sub-tab Navigation */}
        <div className="flex items-center gap-1.5 p-1 bg-[#130f24] rounded-xl border border-purple-800/40 overflow-x-auto">
          <button
            onClick={() => setActiveTab('counter')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'counter'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-sm'
                : 'text-purple-300 hover:text-white'
            }`}
          >
            {activeInterestCfg.icon} Hands-Free Tracker
          </button>
          <button
            onClick={() => setActiveTab('ufo')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'ufo'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-sm'
                : 'text-purple-300 hover:text-white'
            }`}
          >
            🧶 WIP / Project Reviver ({projects.length})
          </button>
          <button
            onClick={() => setActiveTab('sanctuary')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'sanctuary'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-sm'
                : 'text-purple-300 hover:text-white'
            }`}
          >
            🛍️ Rewards & Pet Shop
          </button>
        </div>

        {/* Right Controls: Customize Interests + ADHD Overwhelm Buster */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowInterestsModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#251f40] hover:bg-[#322a57] text-purple-200 hover:text-white border border-purple-500/40 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-pink-400" />
            <span>My Interests ({selectedInterests.length})</span>
          </button>

          <button
            onClick={triggerADHDOverwhelmPrompt}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-pink-500/20 to-amber-500/20 hover:from-pink-500/30 hover:to-amber-500/30 text-pink-200 border border-pink-500/40 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Dice5 className="w-4 h-4 text-pink-400" />
            <span>Overwhelm Buster</span>
          </button>
        </div>
      </div>

      {/* Selected Interests Quick Strip */}
      <div className="bg-[#161328] border border-[#2d264a] rounded-xl px-4 py-2.5 flex items-center justify-between flex-wrap gap-2 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-purple-300/70 font-medium">Active Hobbies:</span>
          {selectedInterests.map((id) => {
            const cfg = INTEREST_CATALOG.find((c) => c.id === id);
            if (!cfg) return null;
            return (
              <span key={id} className="inline-flex items-center gap-1 text-purple-100 font-semibold">
                <span>{cfg.icon}</span>
                <span>{cfg.label}</span>
                <span className="text-purple-600 last:hidden">·</span>
              </span>
            );
          })}
        </div>
        <button
          onClick={() => setShowInterestsModal(true)}
          className="text-pink-400 hover:text-pink-300 font-bold text-xs cursor-pointer whitespace-nowrap"
        >
          Edit Interests
        </button>
      </div>

      {/* Bite-Sized Prompt Alert Banner */}
      {activeBitePrompt && (
        <div className="bg-gradient-to-r from-pink-900/40 via-purple-900/40 to-pink-900/40 border border-pink-500/40 rounded-2xl p-4 flex items-center justify-between gap-3 animate-fade-in shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{activeBitePrompt.icon}</span>
            <div>
              <span className="text-[11px] font-pixel text-pink-400 uppercase tracking-wider">
                {activeBitePrompt.label} Micro-Mission
              </span>
              <p className="text-sm font-bold text-white mt-0.5">{activeBitePrompt.text}</p>
            </div>
          </div>
          <button
            onClick={() => setActiveBitePrompt(null)}
            className="text-xs font-bold text-pink-300 hover:text-white px-3 py-1 bg-pink-500/20 hover:bg-pink-500/30 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            Got It!
          </button>
        </div>
      )}

      {/* Claimed Reward / Feedback Toast Banner */}
      {claimedBanner && (
        <div className="bg-gradient-to-r from-emerald-900/40 via-teal-900/40 to-emerald-900/40 border border-emerald-500/40 rounded-2xl p-3.5 flex items-center justify-between gap-3 animate-fade-in shadow-lg">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-emerald-100">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{claimedBanner}</span>
          </div>
          <button
            onClick={() => setClaimedBanner(null)}
            className="p-1 text-emerald-300 hover:text-white cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TAB 1: HANDS-FREE PROGRESS TRACKER */}
      {activeTab === 'counter' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Big Counter Card (8 cols) */}
          <div className="lg:col-span-8 bg-[#1b172e] border border-[#3b325c] rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            {/* Active Project Switcher */}
            <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-purple-900/30">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-purple-300 font-medium">Tracking Project:</span>
                {projects.length > 0 ? (
                  <select
                    value={activeProject?.id || ''}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="bg-[#130f24] border border-[#3b325c] rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-pink-500 cursor-pointer"
                  >
                    {projects.map((proj) => {
                      const cfg = getInterestConfig(proj.type);
                      return (
                        <option key={proj.id} value={proj.id}>
                          {cfg.icon} {proj.title} ({cfg.label})
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <span className="text-xs text-pink-300">No projects yet</span>
                )}
                <button
                  onClick={() => setShowNewProjectModal(true)}
                  className="px-2.5 py-1.5 bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 rounded-lg text-xs font-bold border border-purple-500/40 cursor-pointer"
                >
                  + New
                </button>
              </div>

              {/* Target Setting */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-purple-300/80">
                  Target {activeInterestCfg.secondaryUnit}:
                </span>
                <input
                  type="number"
                  min="1"
                  max="9999"
                  value={targetRows}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    setTargetRows(val);
                    if (activeProject) {
                      const updated = projects.map((p) =>
                        p.id === activeProject.id ? { ...p, targetRows: val } : p
                      );
                      onUpdateProjects(updated);
                    }
                  }}
                  className="w-16 bg-[#130f24] border border-purple-800/40 rounded-lg px-2 py-1 text-xs text-white font-mono text-center focus:outline-none focus:border-pink-500"
                />
              </div>
            </div>

            {/* Mode Switcher: Shown for Dual Craft (Stitches/Rows) AND Music (Practice Reps / Minutes) */}
            {(cType === 'dual_craft' || cType === 'music') && (
              <div className="flex items-center justify-center my-5">
                <div className="flex items-center gap-2 p-1.5 bg-[#130f24] rounded-2xl border border-purple-800/40">
                  <button
                    onClick={() => {
                      setIsMinuteTimerRunning(false);
                      setCounterMode('stitches');
                    }}
                    className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      counterMode === 'stitches'
                        ? 'bg-pink-600 text-white shadow-md'
                        : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    {cType === 'music'
                      ? `🔁 Page / Passage Reps (${currentStitches})`
                      : `${activeInterestCfg.primaryUnit} (${currentStitches})`}
                  </button>
                  <button
                    onClick={() => setCounterMode('rows')}
                    className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      counterMode === 'rows'
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    {cType === 'music'
                      ? `⏱️ Practice Minutes (${currentRows}/${targetRows})`
                      : `${activeInterestCfg.secondaryUnit} (${currentRows}/${targetRows})`}
                  </button>
                </div>
              </div>
            )}

            {/* Giant Tap-to-Increment Hero Area */}
            <div className="flex flex-col items-center justify-center my-4">
              <button
                onClick={() => handleMainIncrement(1)}
                aria-label={`Increment ${activeUnitPlural}`}
                className="w-full max-w-md h-56 rounded-3xl bg-gradient-to-br from-[#261e47] via-[#332554] to-[#261e47] hover:from-[#2e2354] hover:to-[#2e2354] active:scale-95 border-2 border-pink-500/50 shadow-2xl shadow-pink-950/40 flex flex-col items-center justify-center p-6 text-center cursor-pointer select-none transition-all group"
              >
                <span className="text-xs font-pixel text-pink-400 uppercase tracking-widest mb-2 group-hover:text-pink-300">
                  {isMinutesMode
                    ? `Tap to Log +1 ${activeUnitSingular} (or use live timer below)`
                    : `Tap to Count +1 ${activeUnitSingular}`}
                </span>
                <div className="text-7xl sm:text-8xl font-black font-mono text-white tabular-nums tracking-tighter drop-shadow-lg group-hover:scale-105 transition-transform">
                  {bigDisplayValue}
                </div>
                <span className="text-xs text-purple-300/80 mt-2 font-medium">
                  {isMinutesMode
                    ? `${activeUnitPlural} logged · ${
                        isMinuteTimerRunning
                          ? `⏱️ Live: 00:${String(minuteElapsedSec).padStart(2, '0')} / 01:00`
                          : 'Spacebar or timer counts automatically!'
                      }`
                    : isSingleCountMode
                    ? `${activeUnitPlural} · ${
                        targetRows
                          ? `${Math.round((currentRows / targetRows) * 100)}% of ${targetRows} goal`
                          : 'Spacebar to count!'
                      }`
                    : cType === 'music'
                    ? `Times practiced this page/section · Spacebar to count!`
                    : counterMode === 'stitches'
                    ? `${activeInterestCfg.secondaryUnit}: ${currentRows} · Spacebar to tap!`
                    : `${targetRows ? `${Math.round((currentRows / targetRows) * 100)}% of target` : 'Keep creating!'}`}
                </span>
              </button>

              {/* Live Minute Timer Bar (for Drawing, Painting, Journaling, Writing, and Music Minutes) */}
              {isMinutesMode && (
                <div className="mt-4 w-full max-w-md flex items-center gap-2">
                  <button
                    onClick={() => {
                      sound.playCoin();
                      setIsMinuteTimerRunning(!isMinuteTimerRunning);
                    }}
                    className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer ${
                      isMinuteTimerRunning
                        ? 'bg-amber-600 hover:bg-amber-500 text-white'
                        : 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white'
                    }`}
                  >
                    {isMinuteTimerRunning ? (
                      <>
                        <Pause className="w-4 h-4" /> Pause Live Timer ({60 - minuteElapsedSec}s to +1 min)
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" /> Start Live {activeInterestCfg.label} Timer
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleMainIncrement(5)}
                    className="py-2.5 px-3.5 bg-[#251f40] hover:bg-[#322a57] text-pink-200 rounded-xl text-xs font-bold border border-pink-500/30 cursor-pointer"
                  >
                    +5 Min
                  </button>
                  <button
                    onClick={() => handleMainIncrement(10)}
                    className="py-2.5 px-3.5 bg-[#251f40] hover:bg-[#322a57] text-pink-200 rounded-xl text-xs font-bold border border-pink-500/30 cursor-pointer"
                  >
                    +10 Min
                  </button>
                </div>
              )}

              {/* Quick Sub-controls */}
              <div className="flex items-center gap-3 mt-3 w-full max-w-md justify-between">
                <button
                  onClick={handleMainDecrement}
                  className="flex-1 py-2.5 px-4 bg-[#231b3d] hover:bg-[#2e2352] text-purple-200 rounded-xl text-xs font-bold border border-purple-800/40 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" /> -1 {activeUnitSingular}
                </button>

                {isSingleCountMode ? (
                  <button
                    onClick={() => handleMainIncrement(5)}
                    className="flex-1 py-2.5 px-4 bg-[#231b3d] hover:bg-[#2e2352] text-pink-200 rounded-xl text-xs font-bold border border-pink-800/40 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-pink-400" /> +5 {activeUnitPlural}
                  </button>
                ) : cType === 'dual_craft' ? (
                  <button
                    onClick={() =>
                      counterMode === 'stitches'
                        ? incrementSecondary(1, true)
                        : incrementPrimary(1)
                    }
                    className="flex-1 py-2.5 px-4 bg-[#231b3d] hover:bg-[#2e2352] text-pink-200 rounded-xl text-xs font-bold border border-pink-800/40 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-pink-400" /> +1{' '}
                    {counterMode === 'stitches'
                      ? activeInterestCfg.secondaryUnit.replace(/s$/, '')
                      : activeInterestCfg.primaryUnit.replace(/s$/, '')}
                  </button>
                ) : (
                  <button
                    onClick={() => handleMainIncrement(1)}
                    className="flex-1 py-2.5 px-4 bg-[#231b3d] hover:bg-[#2e2352] text-pink-200 rounded-xl text-xs font-bold border border-pink-800/40 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-pink-400" /> +1 {activeUnitSingular}
                  </button>
                )}

                <button
                  onClick={resetAllCounters}
                  className="p-2.5 bg-[#231b3d] hover:bg-rose-900/30 text-purple-400 hover:text-rose-300 rounded-xl border border-purple-800/40 transition-colors cursor-pointer"
                  title="Reset counter"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Target progress bar */}
            {targetRows > 0 && (
              <div className="pt-4 border-t border-purple-900/30">
                <div className="flex justify-between text-xs text-purple-300 mb-1 font-mono">
                  <span>Progress to Target</span>
                  <span>
                    {currentRows} / {targetRows} {activeInterestCfg.secondaryUnit} (
                    {Math.min(100, Math.round((currentRows / targetRows) * 100))}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-[#130f24] rounded-full overflow-hidden border border-purple-800/40">
                  <div
                    className="h-full bg-gradient-to-r from-pink-500 to-purple-500 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (currentRows / targetRows) * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Pattern Upload Vault (for sewing, embroidery, cross stitch, origami, knitting, crochet) + Hands-Free Controls (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {activeInterestCfg.supportsPattern && activeProject && (
              <PatternVault
                projectTitle={activeProject.title}
                craftLabel={activeInterestCfg.label}
                patterns={activeProject.patterns || []}
                onUpdatePatterns={handleUpdateActivePatterns}
              />
            )}

            <div className="bg-[#1b172e] border border-[#3b325c] rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🎙️</span>
                  <div>
                    <h3 className="text-sm font-bold text-white leading-tight">Hands-Free Desk Tap</h3>
                    <p className="text-[11px] text-purple-300/70">Never put down your hook, instrument, or book</p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-purple-200/80 mb-4 leading-relaxed">
                When activated, tapping your desk or saying &ldquo;Next!&rdquo; automatically counts +1!
              </p>

              <button
                onClick={toggleHandsFreeMic}
                className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer ${
                  isMicListening
                    ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse'
                    : 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white'
                }`}
              >
                {isMicListening ? (
                  <>
                    <MicOff className="w-4 h-4" /> Stop Desk-Tap Sensor
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" /> Enable Desk-Tap Sensor
                  </>
                )}
              </button>

              {micError && (
                <div className="mt-2 p-2 bg-rose-950/40 border border-rose-800/50 rounded-lg text-[11px] text-rose-300">
                  {micError}
                </div>
              )}

              {isMicListening && (
                <div className="mt-4 pt-3 border-t border-purple-900/40 space-y-3 animate-fade-in">
                  <div>
                    <div className="flex justify-between text-[11px] text-teal-300 mb-1 font-mono">
                      <span>Live Audio Sensor</span>
                      <span>Level: {micVolume}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-[#130f24] rounded-full overflow-hidden border border-teal-800/40">
                      <div
                        className={`h-full transition-all duration-75 rounded-full ${
                          micVolume >= micThreshold ? 'bg-amber-400' : 'bg-teal-400'
                        }`}
                        style={{ width: `${micVolume}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-purple-300 mb-1">
                      <span>Trigger Threshold</span>
                      <span className="font-mono text-purple-200">{micThreshold}%</span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="85"
                      value={micThreshold}
                      onChange={(e) => setMicThreshold(parseInt(e.target.value))}
                      className="w-full accent-teal-400 cursor-pointer"
                    />
                    <span className="text-[10px] text-purple-400/70 block mt-0.5">
                      Adjust so normal chatter doesn&apos;t trigger, but a firm desk tap does!
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-[#1b172e] border border-[#3b325c] rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white">Keyboard Shortcut</span>
                <button
                  onClick={() => setSpacebarEnabled(!spacebarEnabled)}
                  className={`text-xs px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                    spacebarEnabled ? 'bg-purple-600 text-white' : 'bg-[#251f40] text-purple-400'
                  }`}
                >
                  {spacebarEnabled ? 'Spacebar ON' : 'OFF'}
                </button>
              </div>
              <p className="text-xs text-purple-200/70">
                Hit{' '}
                <kbd className="px-1.5 py-0.5 bg-[#130f24] border border-purple-700/50 rounded text-pink-300 font-mono text-[10px]">
                  Space
                </kbd>{' '}
                on your keyboard to increment without lifting a pen, book, or needle!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WIP / PROJECT REVIVER */}
      {activeTab === 'ufo' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">WIP & Hobby Project Reviver</h2>
              <p className="text-xs text-purple-200/70">
                Track patterns, minutes, pages, reps, or pics for every interest. Zero guilt — work 1 tiny step whenever inspiration hits!
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#130f24] border border-purple-800/40 rounded-xl text-xs">
                <button
                  onClick={() => setFilterUfoByInterests(false)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                    !filterUfoByInterests ? 'bg-purple-600 text-white' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  All ({projects.length})
                </button>
                <button
                  onClick={() => setFilterUfoByInterests(true)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                    filterUfoByInterests ? 'bg-purple-600 text-white' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  My Interests
                </button>
              </div>

              <button
                onClick={() => setShowNewProjectModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Project
              </button>
            </div>
          </div>

          {displayedProjects.length === 0 ? (
            <div className="bg-[#1b172e] border border-dashed border-purple-700/50 rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-bold text-white">No projects match your filtered hobbies yet!</p>
              <p className="text-xs text-purple-300/70">
                Create a new project in one of your chosen interests or switch to &ldquo;All&rdquo;.
              </p>
              <button
                onClick={() => setShowNewProjectModal(true)}
                className="px-4 py-2 bg-pink-600 hover:bg-pink-500 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                + Start New Project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedProjects.map((proj) => {
                const cfg = getInterestConfig(proj.type);
                const rowPct = proj.targetRows
                  ? Math.min(100, Math.round((proj.currentRows / proj.targetRows) * 100))
                  : 0;
                const patternCount = proj.patterns?.length || 0;

                return (
                  <div
                    key={proj.id}
                    className="bg-[#1b172e] border border-[#3b325c] rounded-2xl p-5 shadow-xl flex flex-col justify-between hover:border-pink-500/40 transition-all group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                          <span>{cfg.icon}</span>
                          <span>{cfg.label}</span>
                          {cfg.supportsPattern && patternCount > 0 && (
                            <span className="text-[11px] text-teal-300 font-normal">
                              · {patternCount} {patternCount === 1 ? 'pattern' : 'patterns'}
                            </span>
                          )}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-purple-300/60 font-mono">
                            {new Date(proj.lastWorked).toLocaleDateString()}
                          </span>
                          <button
                            onClick={() => handleDeleteProject(proj.id)}
                            aria-label={`Delete ${proj.title}`}
                            className="text-purple-400/40 hover:text-rose-400 p-1 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-white group-hover:text-pink-300 transition-colors">
                        {proj.title}
                      </h3>
                      <p className="text-xs text-purple-200/70 mt-1 line-clamp-2">
                        {proj.notes || 'No project notes recorded yet.'}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-purple-900/30 space-y-3">
                      <div className="flex items-center justify-between text-xs font-mono">
                        {cfg.counterType === 'minutes' ||
                        cfg.counterType === 'pages' ||
                        cfg.counterType === 'pics' ? (
                          <span className="text-purple-300">
                            {cfg.primaryUnit}: <strong className="text-white">{proj.currentRows}</strong>
                            {proj.targetRows ? ` / ${proj.targetRows}` : ''}
                          </span>
                        ) : cfg.counterType === 'music' ? (
                          <>
                            <span className="text-pink-300">
                              Reps: <strong className="text-white">{proj.currentStitches}</strong>
                            </span>
                            <span className="text-purple-300">
                              Mins: <strong className="text-white">{proj.currentRows}</strong>
                              {proj.targetRows ? ` / ${proj.targetRows}` : ''}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-purple-300">
                              {cfg.secondaryUnit}: <strong className="text-white">{proj.currentRows}</strong>
                              {proj.targetRows ? ` / ${proj.targetRows}` : ''}
                            </span>
                            <span className="text-pink-300">
                              {cfg.primaryUnit}: <strong className="text-white">{proj.currentStitches}</strong>
                            </span>
                          </>
                        )}
                      </div>

                      {proj.targetRows && (
                        <div className="w-full h-2 bg-[#130f24] rounded-full overflow-hidden border border-purple-800/40">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${rowPct}%`,
                              backgroundColor: proj.color || cfg.color || '#ec4899',
                            }}
                          />
                        </div>
                      )}

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => {
                            setSelectedProjectId(proj.id);
                            setActiveTab('counter');
                          }}
                          className="flex-1 py-1.5 px-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        >
                          {cfg.supportsPattern ? 'Open Tracker & Pattern' : 'Open in Tracker'}
                        </button>
                        <button
                          onClick={() => {
                            const inc = cfg.counterType === 'minutes' ? 5 : 1;
                            const updated = projects.map((p) =>
                              p.id === proj.id
                                ? cfg.counterType === 'music'
                                  ? { ...p, currentStitches: p.currentStitches + 1, lastWorked: Date.now() }
                                  : { ...p, currentRows: p.currentRows + inc, lastWorked: Date.now() }
                                : p
                            );
                            onUpdateProjects(updated);
                            sound.playTaskComplete();
                            onUpdateStats({
                              ...stats,
                              yarnMana: stats.yarnMana + 3,
                              exp: stats.exp + 10,
                            });
                          }}
                          className="py-1.5 px-3 bg-[#251f40] hover:bg-[#322a57] text-pink-300 rounded-lg text-xs font-bold border border-pink-700/30 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {cfg.counterType === 'minutes'
                            ? '+5 Mins'
                            : cfg.counterType === 'pages'
                            ? '+1 Page'
                            : cfg.counterType === 'pics'
                            ? '+1 Pic'
                            : cfg.counterType === 'music'
                            ? '+1 Rep'
                            : `+1 ${cfg.secondaryUnit.replace(/s$/, '')}`}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REWARDS, MANA SHOP & PET SANCTUARY */}
      {activeTab === 'sanctuary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Pet Sanctuary Stage (5 cols) */}
          <div className="lg:col-span-5 bg-[#1b172e] border border-[#3b325c] rounded-2xl p-6 shadow-xl flex flex-col items-center justify-between">
            <div className="w-full text-center">
              <span className="text-xs font-pixel text-pink-400 uppercase tracking-widest">
                Atelier Sanctuary
              </span>
              <h2 className="text-lg font-bold text-white mt-1">Your Hobby Companion</h2>
              <p className="text-xs text-purple-200/70">
                Equip hats, outfits, and tools matching your creative hobbies!
              </p>
            </div>

            {/* Species Selector */}
            <div className="flex items-center gap-2 my-4 p-1 bg-[#130f24] rounded-xl border border-purple-800/40">
              {(['cat', 'bunny', 'frog'] as const).map((spec) => (
                <button
                  key={spec}
                  onClick={() => {
                    onUpdatePetEquipment({ ...petEquipment, species: spec });
                    sound.playStitchClick();
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                    petEquipment.species === spec
                      ? 'bg-pink-600 text-white shadow-sm'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  {spec === 'cat' ? '🐱 Kitten' : spec === 'bunny' ? '🐰 Bunny' : '🐸 Frog'}
                </button>
              ))}
            </div>

            {/* Pet Visual Display */}
            <div className="my-4">
              <PetCompanion
                equipment={petEquipment}
                size="lg"
                showDialogue={true}
                selectedInterests={selectedInterests}
              />
            </div>

            {/* Equipped Items Summary */}
            <div className="w-full pt-4 border-t border-purple-900/40 grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 bg-[#130f24] rounded-xl border border-purple-900/30">
                <span className="text-[10px] text-purple-400 block font-medium">Headwear</span>
                <span className="font-bold text-white truncate block">
                  {SHOP_ITEMS.find((i) => i.id === petEquipment.hat)?.name || 'None'}
                </span>
              </div>
              <div className="p-2 bg-[#130f24] rounded-xl border border-purple-900/30">
                <span className="text-[10px] text-purple-400 block font-medium">Outfit</span>
                <span className="font-bold text-white truncate block">
                  {SHOP_ITEMS.find((i) => i.id === petEquipment.outfit)?.name || 'None'}
                </span>
              </div>
              <div className="p-2 bg-[#130f24] rounded-xl border border-purple-900/30">
                <span className="text-[10px] text-purple-400 block font-medium">Held Tool</span>
                <span className="font-bold text-white truncate block">
                  {SHOP_ITEMS.find((i) => i.id === petEquipment.tool)?.name || 'None'}
                </span>
              </div>
              <div className="p-2 bg-[#130f24] rounded-xl border border-purple-900/30">
                <span className="text-[10px] text-purple-400 block font-medium">Focus Aura</span>
                <span className="font-bold text-white truncate block">
                  {SHOP_ITEMS.find((i) => i.id === petEquipment.aura)?.name || 'None'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Panel: Customizable Rewards & Pet Gear Shop (7 cols) */}
          <div className="lg:col-span-7 bg-[#1b172e] border border-[#3b325c] rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              {/* Shop Header & Balances */}
              <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                <div className="flex items-center gap-2 p-1 bg-[#130f24] rounded-xl border border-purple-800/40">
                  <button
                    onClick={() => setShopSection('rewards')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      shopSection === 'rewards'
                        ? 'bg-pink-600 text-white shadow-sm'
                        : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>My Hobby Rewards</span>
                  </button>
                  <button
                    onClick={() => setShopSection('pet_gear')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      shopSection === 'pet_gear'
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    <span>🐾 Pet Gear Shop</span>
                  </button>
                </div>

                {/* Balances + Interest Filter Toggle */}
                <div className="flex items-center gap-2 text-xs font-mono">
                  <button
                    onClick={() => setFilterShopByInterests(!filterShopByInterests)}
                    className={`px-2.5 py-1 rounded-lg border font-sans font-bold cursor-pointer transition-colors ${
                      filterShopByInterests
                        ? 'bg-teal-500/20 border-teal-500/40 text-teal-200'
                        : 'bg-[#130f24] border-purple-800/40 text-purple-300'
                    }`}
                    title="Toggle between showing only your selected hobbies vs everything"
                  >
                    {filterShopByInterests ? '✨ My Interests' : '🌐 All Hobbies'}
                  </button>
                  <span className="px-2.5 py-1 bg-[#130f24] rounded-lg border border-pink-500/30 text-pink-300 font-bold">
                    🧶 {stats.yarnMana}
                  </span>
                  <span className="px-2.5 py-1 bg-[#130f24] rounded-lg border border-amber-500/30 text-amber-300 font-bold">
                    🖋️ {stats.sketchInk}
                  </span>
                </div>
              </div>

              {/* SUB-VIEW A: CUSTOMIZABLE REAL-LIFE HOBBY REWARD COUPONS */}
              {shopSection === 'rewards' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Spend Mana on Guilt-Free Hobby Rewards
                      </h3>
                      <p className="text-xs text-purple-200/70">
                        Redeem focus points for fun breaks, or add your own custom rewards!
                      </p>
                    </div>
                    <button
                      onClick={() => setShowNewRewardModal(true)}
                      className="px-3 py-1.5 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer shadow-md"
                    >
                      <Plus className="w-3.5 h-3.5" /> Custom Reward
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[440px] overflow-y-auto pr-1">
                    {filteredRewards.map((reward) => {
                      const canAfford =
                        reward.priceType === 'yarnMana'
                          ? stats.yarnMana >= reward.cost
                          : stats.sketchInk >= reward.cost;
                      const interestInfo =
                        reward.interestId && reward.interestId !== 'general'
                          ? INTEREST_CATALOG.find((c) => c.id === reward.interestId)
                          : null;

                      return (
                        <div
                          key={reward.id}
                          className="p-3.5 rounded-xl bg-[#201a38] border border-purple-800/40 flex flex-col justify-between hover:border-pink-500/40 transition-all"
                        >
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div className="flex items-center gap-2.5">
                              <span className="text-2xl p-1.5 bg-[#130f24] rounded-lg border border-purple-800/40">
                                {reward.icon}
                              </span>
                              <div>
                                <h4 className="text-xs font-bold text-white leading-snug">
                                  {reward.title}
                                </h4>
                                <div className="text-[11px] text-purple-300/70 flex items-center gap-1.5 mt-0.5">
                                  <span>{interestInfo ? interestInfo.label : 'Any Hobby'}</span>
                                  {reward.timesClaimed > 0 && (
                                    <>
                                      <span>·</span>
                                      <span className="text-emerald-300 font-mono">
                                        Claimed {reward.timesClaimed}×
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => handleDeleteCustomReward(reward.id)}
                              aria-label={`Delete reward ${reward.title}`}
                              className="text-purple-400/40 hover:text-rose-400 p-1 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            onClick={() => handleClaimReward(reward)}
                            className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                              canAfford
                                ? 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white shadow-md'
                                : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
                            }`}
                          >
                            <span>
                              Redeem ({reward.priceType === 'yarnMana' ? '🧶' : '🖋️'} {reward.cost})
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SUB-VIEW B: PET GEAR SHOP */}
              {shopSection === 'pet_gear' && (
                <div>
                  <div className="flex items-center gap-1.5 p-1 bg-[#130f24] rounded-xl border border-purple-800/40 mb-4 overflow-x-auto">
                    {(['all', 'hat', 'outfit', 'tool', 'aura'] as const).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setShopCategory(cat)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer whitespace-nowrap ${
                          shopCategory === cat
                            ? 'bg-purple-600 text-white shadow-sm'
                            : 'text-purple-300 hover:text-white'
                        }`}
                      >
                        {cat === 'all'
                          ? 'All Gear'
                          : cat === 'hat'
                          ? 'Hats 🧙'
                          : cat === 'outfit'
                          ? 'Outfits 🧥'
                          : cat === 'tool'
                          ? 'Hobby Tools 🪡'
                          : 'Auras ✨'}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[440px] overflow-y-auto pr-1">
                    {filteredShopItems.map((item) => {
                      const isUnlocked = unlockedItems.includes(item.id);
                      const isEquipped = petEquipment[item.slot] === item.id;
                      const canAfford =
                        item.priceType === 'yarnMana'
                          ? stats.yarnMana >= item.price
                          : stats.sketchInk >= item.price;

                      return (
                        <div
                          key={item.id}
                          className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between ${
                            isEquipped
                              ? 'bg-pink-950/30 border-pink-500/60 shadow-md shadow-pink-950/30'
                              : isUnlocked
                              ? 'bg-[#201a38] border-purple-800/40'
                              : 'bg-[#18142a] border-[#342b52]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className="text-2xl p-1.5 bg-[#130f24] rounded-lg border border-purple-800/40">
                                {item.icon}
                              </span>
                              <div>
                                <h4 className="text-xs font-bold text-white leading-tight">{item.name}</h4>
                                <span className="text-[10px] text-purple-300/60 uppercase font-pixel tracking-wider">
                                  {item.slot}
                                </span>
                              </div>
                            </div>

                            {isUnlocked ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                Owned
                              </span>
                            ) : (
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                                  item.priceType === 'yarnMana'
                                    ? 'bg-pink-500/20 text-pink-300 border-pink-500/30'
                                    : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                }`}
                              >
                                {item.priceType === 'yarnMana' ? '🧶' : '🖋️'} {item.price}
                              </span>
                            )}
                          </div>

                          <p className="text-[11px] text-purple-200/70 my-2 leading-relaxed">
                            {item.description}
                          </p>

                          <button
                            onClick={() => handleBuyItem(item)}
                            className={`w-full py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                              isEquipped
                                ? 'bg-rose-500/30 hover:bg-rose-500/40 text-rose-200 border border-rose-500/40'
                                : isUnlocked
                                ? 'bg-purple-600 hover:bg-purple-500 text-white'
                                : canAfford
                                ? 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white shadow-md'
                                : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
                            }`}
                          >
                            {isEquipped ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-pink-300" /> Equipped (Tap to Unequip)
                              </>
                            ) : isUnlocked ? (
                              'Equip to Pet'
                            ) : canAfford ? (
                              `Buy & Equip (${item.priceType === 'yarnMana' ? '🧶' : '🖋️'} ${item.price})`
                            ) : (
                              `Need ${item.priceType === 'yarnMana' ? '🧶' : '🖋️'} ${item.price}`
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CUSTOMIZE INTERESTS MODAL */}
      {showInterestsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="interests-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
        >
          <div className="w-full max-w-2xl bg-[#1e1938] border border-purple-500/40 rounded-2xl p-6 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 id="interests-modal-title" className="text-lg font-bold text-white">
                  Customize Your Atelier Interests
                </h3>
                <p className="text-xs text-purple-200/70 mt-0.5">
                  Pick the hobbies you love! Each hobby adapts its tracker (minutes, pages, pics, reps, or pattern uploads) and customizes your rewards.
                </p>
              </div>
              <button
                onClick={() => setShowInterestsModal(false)}
                className="p-1.5 text-purple-300 hover:text-white rounded-lg hover:bg-white/5 cursor-pointer"
                aria-label="Close interests modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Presets */}
            <div className="flex items-center gap-2 flex-wrap mb-4 text-xs">
              <button
                onClick={() => onUpdateSelectedInterests(INTEREST_CATALOG.map((i) => i.id))}
                className="px-3 py-1 bg-[#251f40] hover:bg-[#322a57] text-purple-200 rounded-lg font-bold border border-purple-700/40 cursor-pointer"
              >
                Select All ({INTEREST_CATALOG.length})
              </button>
              <button
                onClick={() =>
                  onUpdateSelectedInterests(['crochet', 'knitting', 'cross_stitch', 'embroidery', 'sewing', 'origami'])
                }
                className="px-3 py-1 bg-[#251f40] hover:bg-[#322a57] text-pink-200 rounded-lg font-bold border border-pink-700/40 cursor-pointer"
              >
                🧶 Pattern Crafts
              </button>
              <button
                onClick={() =>
                  onUpdateSelectedInterests(['drawing', 'painting', 'writing', 'reading', 'journaling'])
                }
                className="px-3 py-1 bg-[#251f40] hover:bg-[#322a57] text-amber-200 rounded-lg font-bold border border-amber-700/40 cursor-pointer"
              >
                🎨 Art & Story Studio
              </button>
            </div>

            {/* Interest Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 overflow-y-auto pr-1 py-1">
              {INTEREST_CATALOG.map((interest) => {
                const isSelected = selectedInterests.includes(interest.id);
                const subtitle =
                  interest.counterType === 'minutes'
                    ? 'Minutes timer'
                    : interest.counterType === 'pages'
                    ? 'Pages read'
                    : interest.counterType === 'pics'
                    ? '# of Pics'
                    : interest.counterType === 'music'
                    ? 'Page Reps / Mins'
                    : interest.supportsPattern
                    ? `${interest.primaryUnit}/${interest.secondaryUnit} · Patterns`
                    : `${interest.primaryUnit} / ${interest.secondaryUnit}`;

                return (
                  <button
                    key={interest.id}
                    onClick={() => toggleInterest(interest.id)}
                    className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-pink-950/40 border-pink-500/70 text-white shadow-md shadow-pink-950/30'
                        : 'bg-[#130f24] border-[#342b52] text-purple-300/80 hover:border-purple-500/50 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl shrink-0">{interest.icon}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{interest.label}</div>
                        <div className="text-[10px] text-purple-300/60 truncate">{subtitle}</div>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-pink-400 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-purple-900/40 flex items-center justify-between">
              <span className="text-xs text-purple-300/80">
                {selectedInterests.length} {selectedInterests.length === 1 ? 'hobby' : 'hobbies'} selected
              </span>
              <button
                onClick={() => setShowInterestsModal(false)}
                className="px-6 py-2.5 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
              >
                Save & Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NEW PROJECT MODAL */}
      {showNewProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#1e1938] border border-purple-500/40 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1">Add New Hobby / Creative Project</h3>
            <p className="text-xs text-purple-200/70 mb-4">
              Track progress, minutes, pages, reps, or upload patterns!
            </p>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-purple-200 mb-1">Project Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amigurumi Bunny, Fantasy Novel Draft, Floral Cross Stitch..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-[#130f24] border border-[#3b325c] rounded-xl px-3 py-2 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-purple-200 mb-1">Hobby / Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as ProjectType)}
                    className="w-full bg-[#130f24] border border-[#3b325c] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500 cursor-pointer"
                  >
                    {orderedCatalog.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.icon} {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-purple-200 mb-1">
                    Target {getInterestConfig(newType).secondaryUnit}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    className="w-full bg-[#130f24] border border-[#3b325c] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-purple-200 mb-1">Notes / ADHD Reminder</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Left off at page 42, or using 4mm hook / 2B pencil..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full bg-[#130f24] border border-[#3b325c] rounded-xl px-3 py-2 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewProjectModal(false)}
                  className="flex-1 py-2.5 px-4 bg-[#251f40] hover:bg-[#322a57] text-purple-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW CUSTOM REWARD MODAL */}
      {showNewRewardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#1e1938] border border-pink-500/40 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1">Create Custom Hobby Reward</h3>
            <p className="text-xs text-purple-200/70 mb-4">
              Design your own motivating treat to unlock with study Mana or Ink!
            </p>

            <form onSubmit={handleCreateCustomReward} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-purple-200 mb-1">Reward Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 20 mins Manga Reading, Paint 1 Watercolor Leaf..."
                  value={rewTitle}
                  onChange={(e) => setRewTitle(e.target.value)}
                  className="w-full bg-[#130f24] border border-[#3b325c] rounded-xl px-3 py-2 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-purple-200 mb-1">Icon</label>
                <div className="flex flex-wrap gap-1.5 p-2 bg-[#130f24] border border-[#3b325c] rounded-xl">
                  {REWARD_EMOJI_CHOICES.map((em) => (
                    <button
                      type="button"
                      key={em}
                      onClick={() => setRewIcon(em)}
                      className={`w-8 h-8 rounded-lg text-base flex items-center justify-center cursor-pointer transition-all ${
                        rewIcon === em
                          ? 'bg-pink-600 scale-110 shadow'
                          : 'hover:bg-white/10'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-purple-200 mb-1">Cost</label>
                  <input
                    type="number"
                    min="5"
                    max="500"
                    value={rewCost}
                    onChange={(e) => setRewCost(e.target.value)}
                    className="w-full bg-[#130f24] border border-[#3b325c] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-purple-200 mb-1">Currency</label>
                  <select
                    value={rewPriceType}
                    onChange={(e) => setRewPriceType(e.target.value as 'yarnMana' | 'sketchInk')}
                    className="w-full bg-[#130f24] border border-[#3b325c] rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-pink-500 cursor-pointer"
                  >
                    <option value="yarnMana">🧶 Mana</option>
                    <option value="sketchInk">🖋️ Ink</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-purple-200 mb-1">Interest</label>
                  <select
                    value={rewInterest}
                    onChange={(e) => setRewInterest(e.target.value as InterestId | 'general')}
                    className="w-full bg-[#130f24] border border-[#3b325c] rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-pink-500 cursor-pointer"
                  >
                    <option value="general">✨ Any</option>
                    {orderedCatalog.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.icon} {item.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewRewardModal(false)}
                  className="flex-1 py-2.5 px-4 bg-[#251f40] hover:bg-[#322a57] text-purple-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  Save Reward
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
