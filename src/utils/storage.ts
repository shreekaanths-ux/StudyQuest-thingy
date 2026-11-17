import {
  PlayerStats,
  Task,
  Project,
  PetEquipment,
  ShopItem,
  InterestId,
  InterestConfig,
  CustomReward,
  ProjectType,
} from '../types';

export const LEVEL_TITLES = [
  'Novice Thread-Mage',
  'Spool Apprentice',
  'Needle Knight',
  'Pattern Alchemist',
  'Tapestry Sorcerer',
  'Grand Stitch-Archmage',
  'Celestial Loom Keeper',
  'Mythic Atelier Overlord',
];

export function getTitleForLevel(level: number): string {
  const index = Math.min(Math.max(0, level - 1), LEVEL_TITLES.length - 1);
  return LEVEL_TITLES[index];
}

export function calculateMaxExp(level: number): number {
  return 100 + (level - 1) * 60;
}

export const INTEREST_CATALOG: InterestConfig[] = [
  {
    id: 'drawing',
    label: 'Drawing',
    icon: '🎨',
    color: '#ec4899',
    counterType: 'minutes',
    primaryUnit: 'Minutes',
    secondaryUnit: 'Minutes',
    bitePrompts: [
      'Draw for just 5 minutes on a tiny sticky note — zero pressure to finish!',
      'Do one messy 3-minute gesture warm-up on scrap paper!',
      'Spend 2 minutes picking 3 cute colors for a palette!',
    ],
  },
  {
    id: 'crochet',
    label: 'Crochet',
    icon: '🧶',
    color: '#84cc16',
    counterType: 'dual_craft',
    supportsPattern: true,
    primaryUnit: 'Stitches',
    secondaryUnit: 'Rows',
    bitePrompts: [
      'Just crochet 2 single rows today, then step away guilt-free!',
      'Weave in exactly ONE loose yarn tail and count it as a total win!',
      'Put on your favorite playlist and crochet just 1 amigurumi round!',
    ],
  },
  {
    id: 'knitting',
    label: 'Knitting',
    icon: '🪡',
    color: '#c084fc',
    counterType: 'dual_craft',
    supportsPattern: true,
    primaryUnit: 'Stitches',
    secondaryUnit: 'Rows',
    bitePrompts: [
      'Knit just 10 stitches across the needle — you can stop right after!',
      'Check your stitch count on one row and place a cute marker!',
      'Knit 1 single row while listening to a 5-minute song!',
    ],
  },
  {
    id: 'cross_stitch',
    label: 'Cross Stitch',
    icon: '❎',
    color: '#f43f5e',
    counterType: 'dual_craft',
    supportsPattern: true,
    primaryUnit: 'Stitches',
    secondaryUnit: 'Blocks',
    bitePrompts: [
      'Stitch just one 10-stitch color block on your Aida cloth!',
      'Thread one needle with your next floss color and park it ready!',
      'Finish just 5 little X stitches — tiny pixels count!',
    ],
  },
  {
    id: 'embroidery',
    label: 'Embroidery',
    icon: '🧵',
    color: '#fb7185',
    counterType: 'dual_craft',
    supportsPattern: true,
    primaryUnit: 'Stitches',
    secondaryUnit: 'Motifs',
    bitePrompts: [
      'Stitch just 1 single leaf or petal on your hoop today!',
      'Pick out 2 floss shades and braid them so they are ready!',
      'Trace one tiny curve on fabric — prep counts as progress!',
    ],
  },
  {
    id: 'sewing',
    label: 'Sewing',
    icon: '✂️',
    color: '#38bdf8',
    counterType: 'dual_craft',
    supportsPattern: true,
    primaryUnit: 'Pins / Seams',
    secondaryUnit: 'Steps',
    bitePrompts: [
      'Pin just ONE seam together today — no need to turn on the machine yet!',
      'Cut out a single pattern piece and call it a victory!',
      'Thread your bobbin or hand-stitch 5 cm of a hem!',
    ],
  },
  {
    id: 'writing',
    label: 'Writing',
    icon: '✍️',
    color: '#fbbf24',
    counterType: 'minutes',
    primaryUnit: 'Minutes',
    secondaryUnit: 'Minutes',
    bitePrompts: [
      'Set a 5-minute sprint and write messy sentences to break the blank page!',
      'Spend 3 minutes jotting down 1 line of funny dialogue!',
      'Write for 5 minutes with zero editing or backspacing allowed!',
    ],
  },
  {
    id: 'reading',
    label: 'Reading',
    icon: '📖',
    color: '#34d399',
    counterType: 'pages',
    primaryUnit: 'Pages',
    secondaryUnit: 'Pages',
    bitePrompts: [
      'Read just 3 pages of your book or manga right now!',
      'Open your current read and finish just 2 pages before taking a break!',
      'Re-read the last page you left off on to spark curiosity!',
    ],
  },
  {
    id: 'painting',
    label: 'Painting',
    icon: '🖌️',
    color: '#fb923c',
    counterType: 'minutes',
    primaryUnit: 'Minutes',
    secondaryUnit: 'Minutes',
    bitePrompts: [
      'Paint for 5 minutes laying down just the flat background wash!',
      'Swirl 2 watercolor gradients on a scrap card for 3 minutes!',
      'Spend 2 minutes cleaning brushes and picking 1 palette!',
    ],
  },
  {
    id: 'origami',
    label: 'Origami',
    icon: '🦢',
    color: '#2dd4bf',
    counterType: 'dual_craft',
    supportsPattern: true,
    primaryUnit: 'Folds',
    secondaryUnit: 'Models',
    bitePrompts: [
      'Pick one pretty square of paper and make just the first 4 folds!',
      'Fold 1 tiny paper star to drop in a jar!',
      'Crease a base fold and keep it on your desk for later!',
    ],
  },
  {
    id: 'music',
    label: 'Music',
    icon: '🎵',
    color: '#818cf8',
    counterType: 'music',
    primaryUnit: 'Practice Reps',
    secondaryUnit: 'Minutes',
    bitePrompts: [
      'Play just 4 bars of a page 3 times slowly — and done!',
      'Practice for 5 minutes focusing on just one tricky transition!',
      'Tune your instrument and run 2 reps of your favorite chorus!',
    ],
  },
  {
    id: 'journaling',
    label: 'Journaling',
    icon: '📓',
    color: '#f472b6',
    counterType: 'minutes',
    primaryUnit: 'Minutes',
    secondaryUnit: 'Minutes',
    bitePrompts: [
      'Spend 3 minutes sticking 2 cute washi tapes or stickers onto a page!',
      'Write for 5 minutes about 3 tiny things that made you smile today!',
      'Take 2 minutes to doodle today’s date header — nothing else needed!',
    ],
  },
  {
    id: 'clay',
    label: 'Clay & Sculpting',
    icon: '🏺',
    color: '#a78bfa',
    counterType: 'dual_craft',
    primaryUnit: 'Parts',
    secondaryUnit: 'Sculpts',
    bitePrompts: [
      'Condition a small ball of polymer clay for 2 minutes in your hands!',
      'Sculpt just one tiny charm berry, frog eye, or mushroom cap!',
      'Sketch a silly 3-shape blueprint of your next clay buddy!',
    ],
  },
  {
    id: 'photography',
    label: 'Photography',
    icon: '📷',
    color: '#60a5fa',
    counterType: 'pics',
    primaryUnit: 'Pics',
    secondaryUnit: 'Pics',
    bitePrompts: [
      'Snap 3 cozy aesthetic pics of light or shadows right in your room!',
      'Edit just 1 favorite pic from your camera roll!',
      'Take 2 quick flatlay pics of your current craft or book!',
    ],
  },
];

export function normalizeInterestId(type: ProjectType): InterestId {
  if (type === 'sketch') return 'drawing';
  if (type === 'knit') return 'knitting';
  return type;
}

export function getInterestConfig(type: ProjectType): InterestConfig {
  const normalized = normalizeInterestId(type);
  return (
    INTEREST_CATALOG.find((i) => i.id === normalized) || INTEREST_CATALOG[1]
  );
}

export const SHOP_ITEMS: ShopItem[] = [
  // Hats
  {
    id: 'hat_spool',
    name: 'Yarn Spool Beanie',
    slot: 'hat',
    priceType: 'yarnMana',
    price: 25,
    icon: '🧶',
    description: 'A cozy knitted beanie crowned with a miniature yarn spool.',
    interests: ['crochet', 'knitting', 'embroidery', 'sewing'],
  },
  {
    id: 'hat_beret_artist',
    name: 'Velvet Studio Beret',
    slot: 'hat',
    priceType: 'sketchInk',
    price: 30,
    icon: '🎨',
    description: 'Classic anime manga-artist beret tilted at an inspired angle.',
    interests: ['drawing', 'painting', 'photography'],
  },
  {
    id: 'hat_reading_glasses',
    name: 'Scholar Round Glasses',
    slot: 'hat',
    priceType: 'sketchInk',
    price: 25,
    icon: '👓',
    description: 'Golden wire-frame specs for cozy late-night reading & writing.',
    interests: ['reading', 'writing', 'journaling'],
  },
  {
    id: 'hat_headphones',
    name: 'Lo-Fi Cat Headphones',
    slot: 'hat',
    priceType: 'yarnMana',
    price: 40,
    icon: '🎧',
    description: 'Glowing pastel cat-ear headphones tuned to cozy study beats.',
    interests: ['music', 'writing', 'drawing', 'reading'],
  },
  {
    id: 'hat_wizard',
    name: 'Starlight Wizard Hat',
    slot: 'hat',
    priceType: 'yarnMana',
    price: 45,
    icon: '🧙‍♂️',
    description: 'Imbued with ancient focus runes to ward off distractions.',
    interests: ['crochet', 'writing', 'reading', 'origami'],
  },
  {
    id: 'hat_strawberry',
    name: 'Strawberry Beret',
    slot: 'hat',
    priceType: 'yarnMana',
    price: 35,
    icon: '🍓',
    description: 'Super sweet beret stitched with golden strawberry seeds.',
    interests: ['crochet', 'embroidery', 'cross_stitch', 'clay'],
  },
  {
    id: 'hat_halo',
    name: 'Glowing Ink Halo',
    slot: 'hat',
    priceType: 'sketchInk',
    price: 30,
    icon: '✨',
    description: 'Floating golden ring forged from pure creative ink.',
    interests: ['drawing', 'writing', 'painting'],
  },
  {
    id: 'hat_flower',
    name: 'Spring Blossom Crown',
    slot: 'hat',
    priceType: 'yarnMana',
    price: 30,
    icon: '🌸',
    description: 'Fresh hand-crafted daisy blossoms & woven ribbon.',
    interests: ['embroidery', 'origami', 'journaling', 'photography'],
  },

  // Outfits
  {
    id: 'outfit_sweater',
    name: 'Pastel Patchwork Sweater',
    slot: 'outfit',
    priceType: 'yarnMana',
    price: 50,
    icon: '🧥',
    description: 'Warm oversized knit cardigan with pastel rainbow squares.',
    interests: ['crochet', 'knitting', 'cross_stitch'],
  },
  {
    id: 'outfit_cardigan_book',
    name: 'Bookworm Cozy Vest',
    slot: 'outfit',
    priceType: 'sketchInk',
    price: 40,
    icon: '📚',
    description: 'Plaid academia vest with a secret bookmark pocket.',
    interests: ['reading', 'writing', 'journaling'],
  },
  {
    id: 'outfit_apron',
    name: 'Maker Utility Apron',
    slot: 'outfit',
    priceType: 'yarnMana',
    price: 35,
    icon: '🏺',
    description: 'Sturdy pocketed apron for clay tools, pins, and brushes.',
    interests: ['clay', 'sewing', 'painting', 'origami'],
  },
  {
    id: 'outfit_cape',
    name: "Hero's Velvet Cape",
    slot: 'outfit',
    priceType: 'yarnMana',
    price: 45,
    icon: '🦸',
    description: 'Fluttering RPG adventurer cape pinned with a golden clasp.',
  },
  {
    id: 'outfit_dungarees',
    name: 'Artist Overalls',
    slot: 'outfit',
    priceType: 'sketchInk',
    price: 40,
    icon: '🎨',
    description: 'Dungarees with special pockets for hooks, pens, and pencils.',
    interests: ['drawing', 'painting', 'sewing', 'photography'],
  },
  {
    id: 'outfit_scarf',
    name: 'Chunky Wool Scarf',
    slot: 'outfit',
    priceType: 'yarnMana',
    price: 30,
    icon: '🧣',
    description: 'Extra fluffy scarf wrapped snuggly three times.',
    interests: ['knitting', 'crochet', 'reading'],
  },

  // Tools
  {
    id: 'tool_hook',
    name: 'Golden Ergonomic Hook',
    slot: 'tool',
    priceType: 'yarnMana',
    price: 35,
    icon: '🧶',
    description: 'Crafted for effortless speed and smooth slip-stitches.',
    interests: ['crochet'],
  },
  {
    id: 'tool_knit_needles',
    name: 'Bamboo Knitting Needles',
    slot: 'tool',
    priceType: 'yarnMana',
    price: 35,
    icon: '🪡',
    description: 'Smooth wooden needles trailing a loop of pastel yarn.',
    interests: ['knitting'],
  },
  {
    id: 'tool_hoop',
    name: 'Floral Stitch Hoop',
    slot: 'tool',
    priceType: 'yarnMana',
    price: 35,
    icon: '🧵',
    description: 'Wooden hoop stretched tight for cross stitch & embroidery.',
    interests: ['cross_stitch', 'embroidery'],
  },
  {
    id: 'tool_scissors',
    name: 'Crane Tailor Shears',
    slot: 'tool',
    priceType: 'yarnMana',
    price: 35,
    icon: '✂️',
    description: 'Classic gold bird-shaped scissors for sewing & threadwork.',
    interests: ['sewing', 'embroidery', 'cross_stitch', 'origami'],
  },
  {
    id: 'tool_stylus',
    name: 'Prism Sketch Stylus',
    slot: 'tool',
    priceType: 'sketchInk',
    price: 35,
    icon: '✏️',
    description: 'Draws crisp anime lineart with zero hand cramps.',
    interests: ['drawing', 'journaling'],
  },
  {
    id: 'tool_paintbrush',
    name: 'Cloud Paint Palette',
    slot: 'tool',
    priceType: 'sketchInk',
    price: 40,
    icon: '🖌️',
    description: 'Tiny cloud-shaped palette filled with dreamy gouache.',
    interests: ['painting', 'drawing', 'clay'],
  },
  {
    id: 'tool_quill',
    name: 'Phoenix Feather Quill',
    slot: 'tool',
    priceType: 'sketchInk',
    price: 35,
    icon: '🖋️',
    description: 'Gives +20 inspiration on every chapter, journal entry, or doodle.',
    interests: ['writing', 'journaling', 'drawing'],
  },
  {
    id: 'tool_book',
    name: 'Starlight Hardcover',
    slot: 'tool',
    priceType: 'sketchInk',
    price: 30,
    icon: '📖',
    description: 'A glowing spellbook of favorite novels & manga.',
    interests: ['reading', 'writing'],
  },
  {
    id: 'tool_guitar',
    name: 'Pastel Mini Ukulele',
    slot: 'tool',
    priceType: 'yarnMana',
    price: 45,
    icon: '🎸',
    description: 'Strums gentle lo-fi chords during study breaks.',
    interests: ['music'],
  },
  {
    id: 'tool_camera',
    name: 'Retro Instant Camera',
    slot: 'tool',
    priceType: 'sketchInk',
    price: 45,
    icon: '📷',
    description: 'Captures cozy craft flatlays and golden-hour aesthetics.',
    interests: ['photography', 'journaling'],
  },
  {
    id: 'tool_yarn_ball',
    name: 'Giant Cotton Yarn Cake',
    slot: 'tool',
    priceType: 'yarnMana',
    price: 30,
    icon: '🧶',
    description: 'A center-pull dream yarn cake that never tangles.',
    interests: ['crochet', 'knitting'],
  },
  {
    id: 'tool_wand',
    name: 'Magic Star Wand',
    slot: 'tool',
    priceType: 'yarnMana',
    price: 55,
    icon: '🪄',
    description: 'Dispenses bursts of motivation whenever you feel stuck.',
  },

  // Auras
  {
    id: 'aura_sparkles',
    name: 'Focus Star Dust',
    slot: 'aura',
    priceType: 'yarnMana',
    price: 30,
    icon: '✨',
    description: 'Gentle twinkling particles indicating intense concentration.',
  },
  {
    id: 'aura_wisps',
    name: 'Yarn Spirit Wisps',
    slot: 'aura',
    priceType: 'yarnMana',
    price: 40,
    icon: '🌀',
    description: 'Two tiny playful craft spirits floating in orbit.',
    interests: ['crochet', 'knitting', 'sewing', 'clay'],
  },
  {
    id: 'aura_coffee',
    name: 'Steaming Matcha Cup',
    slot: 'aura',
    priceType: 'sketchInk',
    price: 35,
    icon: '🍵',
    description: 'Warm cozy beverage generating calming vapor.',
    interests: ['reading', 'writing', 'journaling', 'drawing'],
  },
  {
    id: 'aura_notes',
    name: 'Floating Melody Notes',
    slot: 'aura',
    priceType: 'yarnMana',
    price: 35,
    icon: '🎶',
    description: 'Soft musical notes drifting around your companion.',
    interests: ['music', 'reading', 'drawing'],
  },
  {
    id: 'aura_pages',
    name: 'Orbiting Story Pages',
    slot: 'aura',
    priceType: 'sketchInk',
    price: 35,
    icon: '📜',
    description: 'Tiny illustrated pages & origami cranes floating softly.',
    interests: ['writing', 'reading', 'origami', 'journaling'],
  },
];

export const DEFAULT_CUSTOM_REWARDS: CustomReward[] = [
  {
    id: 'rew-1',
    title: '15 Mins Guilt-Free Drawing / Doodle',
    icon: '🎨',
    cost: 20,
    priceType: 'sketchInk',
    interestId: 'drawing',
    timesClaimed: 0,
  },
  {
    id: 'rew-2',
    title: 'Cozy Crochet + Favorite Episode',
    icon: '🧶',
    cost: 25,
    priceType: 'yarnMana',
    interestId: 'crochet',
    timesClaimed: 0,
  },
  {
    id: 'rew-3',
    title: 'Read 1 Chapter With Warm Tea',
    icon: '📖',
    cost: 20,
    priceType: 'sketchInk',
    interestId: 'reading',
    timesClaimed: 0,
  },
  {
    id: 'rew-4',
    title: '20 Mins Creative Writing Sprint',
    icon: '✍️',
    cost: 20,
    priceType: 'sketchInk',
    interestId: 'writing',
    timesClaimed: 0,
  },
  {
    id: 'rew-5',
    title: '10 Mins Cross Stitch / Embroidery',
    icon: '🧵',
    cost: 20,
    priceType: 'yarnMana',
    interestId: 'embroidery',
    timesClaimed: 0,
  },
  {
    id: 'rew-6',
    title: 'Knitting Break With Lo-Fi Music',
    icon: '🪡',
    cost: 20,
    priceType: 'yarnMana',
    interestId: 'knitting',
    timesClaimed: 0,
  },
  {
    id: 'rew-7',
    title: 'Sewing / Pattern Prep Session',
    icon: '✂️',
    cost: 25,
    priceType: 'yarnMana',
    interestId: 'sewing',
    timesClaimed: 0,
  },
  {
    id: 'rew-8',
    title: 'Pick 1 Small Art or Craft Supply Treat',
    icon: '🎁',
    cost: 80,
    priceType: 'yarnMana',
    interestId: 'general',
    timesClaimed: 0,
  },
];

const STORAGE_KEYS = {
  STATS: 'questknit_stats_v1',
  TASKS: 'questknit_tasks_v1',
  PROJECTS: 'questknit_projects_v1',
  PET: 'questknit_pet_v1',
  INVENTORY: 'questknit_unlocked_items_v1',
  INTERESTS: 'questknit_interests_v1',
  REWARDS: 'questknit_custom_rewards_v1',
};

export function getTodayDateString(): string {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

export function loadStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STATS);
    const today = getTodayDateString();
    if (raw) {
      const parsed: PlayerStats = JSON.parse(raw);
      // Check streak
      if (parsed.lastActiveDate !== today) {
        const lastDate = new Date(parsed.lastActiveDate);
        const todayDate = new Date(today);
        const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));
        if (diffDays === 1) {
          parsed.streak += 1;
        } else if (diffDays > 1) {
          parsed.streak = 1;
        }
        parsed.lastActiveDate = today;
        parsed.activeFocusMinutesToday = 0;
      }
      return parsed;
    }
  } catch (e) {
    console.error('Error loading stats', e);
  }

  // Default starting stats
  return {
    level: 1,
    title: getTitleForLevel(1),
    exp: 25,
    maxExp: calculateMaxExp(1),
    yarnMana: 50,
    sketchInk: 35,
    streak: 1,
    lastActiveDate: getTodayDateString(),
    soundEnabled: true,
    activeFocusMinutesToday: 0,
  };
}

export function saveStats(stats: PlayerStats) {
  try {
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
  } catch (e) {
    console.error('Error saving stats', e);
  }
}

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Write title & 1st sentence of homework',
    completed: false,
    category: 'study',
    createdAt: Date.now() - 3600000,
  },
  {
    id: 'task-2',
    title: 'Crochet 2 rows of current WIP',
    completed: false,
    category: 'craft',
    createdAt: Date.now() - 7200000,
  },
  {
    id: 'task-3',
    title: 'Sketch quick 3-min anime character pose',
    completed: true,
    category: 'sketch',
    createdAt: Date.now() - 10800000,
  },
];

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error loading tasks', e);
  }
  return INITIAL_TASKS;
}

export function saveTasks(tasks: Task[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (e) {
    console.error('Error saving tasks', e);
  }
}

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    title: 'Amigurumi Matcha Froggy',
    type: 'crochet',
    currentRows: 12,
    targetRows: 24,
    currentStitches: 4,
    notes: 'Single crochet in spiral. Remember to place safety eyes at row 14!',
    color: '#84cc16',
    patterns: [
      {
        id: 'pat-sample-1',
        name: 'Froggy Head & Body Quick Guide',
        kind: 'text',
        textContent:
          'Rnd 1: 6 sc in magic ring (6)\nRnd 2: inc around (12)\nRnd 3: (sc, inc) x6 (18)\nRnd 4: (2 sc, inc) x6 (24)\nRnd 5-12: sc around (24)\nRnd 13-14: Place safety eyes between Rnd 8-9, 6 sts apart!',
        addedAt: Date.now() - 86400000 * 3,
      },
    ],
    createdAt: Date.now() - 86400000 * 3,
    lastWorked: Date.now() - 3600000 * 2,
  },
  {
    id: 'proj-2',
    title: 'Manga OC Character Portrait',
    type: 'drawing',
    currentRows: 15,
    targetRows: 45,
    currentStitches: 0,
    notes: 'Rough sketch done. Spending drawing minutes on hair lineart and shading!',
    color: '#ec4899',
    createdAt: Date.now() - 86400000 * 5,
    lastWorked: Date.now() - 86400000,
  },
  {
    id: 'proj-3',
    title: 'Lavender Pastel Scarf',
    type: 'knitting',
    currentRows: 45,
    targetRows: 120,
    currentStitches: 18,
    notes: 'Seed stitch pattern (k1, p1). Soft merino wool.',
    color: '#c084fc',
    createdAt: Date.now() - 86400000 * 7,
    lastWorked: Date.now() - 3600000 * 5,
  },
];

export function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error loading projects', e);
  }
  return INITIAL_PROJECTS;
}

export function saveProjects(projects: Project[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
  } catch (e) {
    console.error('Error saving projects', e);
  }
}

export const INITIAL_PET: PetEquipment = {
  species: 'cat',
  hat: 'hat_spool',
  outfit: 'outfit_scarf',
  tool: 'tool_hook',
  aura: 'aura_sparkles',
};

export function loadPet(): PetEquipment {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PET);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error loading pet', e);
  }
  return INITIAL_PET;
}

export function savePet(pet: PetEquipment) {
  try {
    localStorage.setItem(STORAGE_KEYS.PET, JSON.stringify(pet));
  } catch (e) {
    console.error('Error saving pet', e);
  }
}

export function loadUnlockedItems(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INVENTORY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error loading inventory', e);
  }
  // Free starter items
  return ['hat_spool', 'outfit_scarf', 'tool_hook', 'aura_sparkles'];
}

export function saveUnlockedItems(items: string[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(items));
  } catch (e) {
    console.error('Error saving inventory', e);
  }
}

export const DEFAULT_INTERESTS: InterestId[] = [
  'drawing',
  'crochet',
  'knitting',
  'cross_stitch',
  'embroidery',
  'sewing',
  'writing',
  'reading',
];

export function loadSelectedInterests(): InterestId[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INTERESTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error loading interests', e);
  }
  return DEFAULT_INTERESTS;
}

export function saveSelectedInterests(interests: InterestId[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.INTERESTS, JSON.stringify(interests));
  } catch (e) {
    console.error('Error saving interests', e);
  }
}

export function loadCustomRewards(): CustomReward[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REWARDS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error loading custom rewards', e);
  }
  return DEFAULT_CUSTOM_REWARDS;
}

export function saveCustomRewards(rewards: CustomReward[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(rewards));
  } catch (e) {
    console.error('Error saving custom rewards', e);
  }
}

