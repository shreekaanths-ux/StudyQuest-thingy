import React, { useState, useEffect } from 'react';
import {
  loadStats,
  saveStats,
  loadTasks,
  saveTasks,
  loadProjects,
  saveProjects,
  loadPet,
  savePet,
  loadUnlockedItems,
  saveUnlockedItems,
  loadSelectedInterests,
  saveSelectedInterests,
  loadCustomRewards,
  saveCustomRewards,
} from './utils/storage';
import {
  PlayerStats,
  Task,
  Project,
  PetEquipment,
  InterestId,
  CustomReward,
} from './types';
import { RpgHud } from './components/RpgHud';
import { StudyDungeon } from './components/StudyDungeon';
import { CraftingAtelier } from './components/CraftingAtelier';
import { BreathingModal } from './components/BreathingModal';
import { PetCompanion } from './components/PetCompanion';
import { sound } from './utils/audio';
import { Swords } from 'lucide-react';

export default function App() {
  // Global Persisted State
  const [stats, setStats] = useState<PlayerStats>(loadStats);
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [projects, setProjects] = useState<Project[]>(loadProjects);
  const [petEquipment, setPetEquipment] = useState<PetEquipment>(loadPet);
  const [unlockedItems, setUnlockedItems] = useState<string[]>(loadUnlockedItems);
  const [selectedInterests, setSelectedInterests] = useState<InterestId[]>(loadSelectedInterests);
  const [customRewards, setCustomRewards] = useState<CustomReward[]>(loadCustomRewards);

  // Active Mode: 'study' (Study Dungeon) vs 'atelier' (Crafting Atelier)
  const [activeMode, setActiveMode] = useState<'study' | 'atelier'>('study');

  // Emergency Distraction Buster Modal
  const [isBreathingModalOpen, setIsBreathingModalOpen] = useState<boolean>(false);

  // Sync state changes to localStorage
  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  useEffect(() => {
    savePet(petEquipment);
  }, [petEquipment]);

  useEffect(() => {
    saveUnlockedItems(unlockedItems);
  }, [unlockedItems]);

  useEffect(() => {
    saveSelectedInterests(selectedInterests);
  }, [selectedInterests]);

  useEffect(() => {
    saveCustomRewards(customRewards);
  }, [customRewards]);

  // Sync mute state on initial load
  useEffect(() => {
    sound.setMuted(!stats.soundEnabled);
  }, [stats.soundEnabled]);

  const toggleSound = () => {
    const next = !stats.soundEnabled;
    sound.setMuted(!next);
    setStats((prev) => ({ ...prev, soundEnabled: next }));
  };

  const handleModeSwitch = (mode: 'study' | 'atelier') => {
    sound.playStitchClick();
    setActiveMode(mode);
  };

  return (
    <div className="min-h-screen bg-[#110f1e] text-[#f1eff7] flex flex-col font-sans selection:bg-pink-500 selection:text-white">
      {/* 1. TOP STATS BAR (RPG HUD) */}
      <RpgHud
        stats={stats}
        onToggleSound={toggleSound}
        onOpenBreathing={() => setIsBreathingModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* 2. DUAL-MODE TAB NAVIGATION */}
        <nav aria-label="Mode Navigation" className="flex items-center justify-center">
          <div className="flex items-center gap-2 p-1.5 bg-[#1a172e] border border-[#3b325c] rounded-2xl shadow-xl max-w-md w-full">
            <button
              onClick={() => handleModeSwitch('study')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                activeMode === 'study'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-950/40 border border-purple-400/30'
                  : 'text-purple-300/80 hover:text-white hover:bg-white/5'
              }`}
            >
              <Swords className="w-4 h-4 text-purple-300" />
              <span>Study Dungeon (Earn)</span>
            </button>

            <button
              onClick={() => handleModeSwitch('atelier')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                activeMode === 'atelier'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg shadow-pink-950/40 border border-pink-400/30'
                  : 'text-purple-300/80 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="text-base leading-none">🧶</span>
              <span>Crafting Atelier (Spend)</span>
            </button>
          </div>
        </nav>

        {/* STUDY DUNGEON VIEW */}
        {activeMode === 'study' && (
          <div className="space-y-6 animate-fade-in">
            {/* Study Dungeon with Focus Timer, Boss Battle & Micro-goals */}
            <StudyDungeon
              stats={stats}
              tasks={tasks}
              onUpdateStats={setStats}
              onUpdateTasks={setTasks}
            />

            {/* Cheering Study Companion Bar */}
            <div className="bg-[#18142b] border border-[#322a52] rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="scale-90 shrink-0">
                  <PetCompanion
                    equipment={petEquipment}
                    size="sm"
                    showDialogue={false}
                    selectedInterests={selectedInterests}
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">Your Study Mascot Cheering You On!</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 border border-pink-500/30 font-pixel">
                      Cheer Buff active
                    </span>
                  </div>
                  <p className="text-xs text-purple-300/80 mt-0.5">
                    Defeating bosses unlocks Yarn Mana & Sketch Ink for custom hobby rewards and pet gear in the Crafting Atelier.
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleModeSwitch('atelier')}
                className="px-4 py-2 bg-[#251e44] hover:bg-[#32275c] text-pink-300 hover:text-pink-200 border border-pink-500/30 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer"
              >
                Visit Crafting Atelier →
              </button>
            </div>
          </div>
        )}

        {/* CRAFTING ATELIER VIEW */}
        {activeMode === 'atelier' && (
          <div className="animate-fade-in">
            <CraftingAtelier
              stats={stats}
              projects={projects}
              petEquipment={petEquipment}
              unlockedItems={unlockedItems}
              selectedInterests={selectedInterests}
              customRewards={customRewards}
              onUpdateStats={setStats}
              onUpdateProjects={setProjects}
              onUpdatePetEquipment={setPetEquipment}
              onUpdateUnlockedItems={setUnlockedItems}
              onUpdateSelectedInterests={setSelectedInterests}
              onUpdateCustomRewards={setCustomRewards}
            />
          </div>
        )}
      </main>

      {/* 5. ADHD EMERGENCY DISTRACTION BUSTER MODAL */}
      <BreathingModal
        isOpen={isBreathingModalOpen}
        onClose={() => setIsBreathingModalOpen(false)}
        onComplete={() => {
          setIsBreathingModalOpen(false);
          setStats((prev) => ({ ...prev, exp: prev.exp + 10 }));
        }}
      />

      {/* Footer / Anti-Slop Compliant Status Info */}
      <footer className="mt-auto border-t border-[#231e3d] py-4 text-center text-xs text-purple-400/60">
        <p>QuestKnit · The Gamified Study & Craft RPG Companion · Progress saved automatically</p>
      </footer>
    </div>
  );
}
