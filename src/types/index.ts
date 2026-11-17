export type Species = 'cat' | 'bunny' | 'frog';

export type InterestId =
  | 'drawing'
  | 'crochet'
  | 'knitting'
  | 'cross_stitch'
  | 'embroidery'
  | 'sewing'
  | 'writing'
  | 'reading'
  | 'painting'
  | 'origami'
  | 'music'
  | 'journaling'
  | 'clay'
  | 'photography';

export type CounterType = 'dual_craft' | 'minutes' | 'pages' | 'pics' | 'music';

export interface InterestConfig {
  id: InterestId;
  label: string;
  icon: string;
  color: string;
  counterType: CounterType;
  supportsPattern?: boolean;
  primaryUnit: string;    // e.g., "Stitches", "Minutes", "Pages", "Pics", "Practice Reps"
  secondaryUnit: string;  // e.g., "Rows", "Goal Mins", "Target Pages", "Target Pics", "Minutes"
  bitePrompts: string[];
}

export interface ProjectPattern {
  id: string;
  name: string;
  kind: 'image' | 'pdf' | 'text';
  dataUrl?: string;
  textContent?: string;
  addedAt: number;
}

export interface CustomReward {
  id: string;
  title: string;
  icon: string;
  cost: number;
  priceType: 'yarnMana' | 'sketchInk';
  interestId?: InterestId | 'general';
  timesClaimed: number;
}

export interface PlayerStats {
  level: number;
  title: string;
  exp: number;
  maxExp: number;
  yarnMana: number;
  sketchInk: number;
  streak: number;
  lastActiveDate: string; // YYYY-MM-DD
  soundEnabled: boolean;
  activeFocusMinutesToday: number;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  category?: 'study' | 'sketch' | 'craft' | 'habit';
  createdAt: number;
}

export type ProjectType =
  | InterestId
  | 'sketch'
  | 'knit';

export interface Project {
  id: string;
  title: string;
  type: ProjectType;
  currentRows: number;
  targetRows?: number;
  currentStitches: number;
  notes: string;
  color: string;
  patterns?: ProjectPattern[];
  patternLink?: string;
  createdAt: number;
  lastWorked: number;
}

export interface PetEquipment {
  species: Species;
  hat: string | null;
  outfit: string | null;
  tool: string | null;
  aura: string | null;
}

export interface ShopItem {
  id: string;
  name: string;
  slot: 'hat' | 'outfit' | 'tool' | 'aura';
  priceType: 'yarnMana' | 'sketchInk';
  price: number;
  icon: string;
  description: string;
  interests?: InterestId[];
  minLevel?: number;
}

export interface BossInfo {
  id: string;
  name: string;
  title: string;
  maxHp: number;
  currentHp: number;
  spriteType: 'slime' | 'goblin' | 'dragon';
  rewardMana: number;
  rewardInk: number;
  rewardExp: number;
}

