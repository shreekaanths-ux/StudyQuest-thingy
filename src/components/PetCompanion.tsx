import React, { useState } from 'react';
import { PetEquipment, InterestId } from '../types';
import { sound } from '../utils/audio';

interface PetCompanionProps {
  equipment: PetEquipment;
  size?: 'sm' | 'md' | 'lg';
  showDialogue?: boolean;
  selectedInterests?: InterestId[];
  onPet?: () => void;
}

const GENERAL_QUOTES = [
  "You don't have to finish everything today, just 2 minutes!",
  "Taking a sip of water gives +10 Mana in real life! 💧",
  "Breathe in... you're doing wonderfully! 🌸",
  "Tiny micro-goals are a legitimate superpower! ⚡",
  "Brain full of bees? Let's write down just 1 small thing! 🐝",
  "Look at that streak! Your focus flame is burning bright! 🔥",
];

const INTEREST_QUOTES: Partial<Record<InterestId, string[]>> = {
  drawing: [
    "Every rough sketch is leveling up your art hand! 🎨",
    "Mistakes in your lineart just add handmade soul! ✨",
  ],
  crochet: [
    "One single crochet stitch is infinitely more than zero! 🧶",
    "I'm keeping your yarn tension cozy while you study!",
  ],
  knitting: [
    "Knit one, purl one, one calm breath at a time! 🪡",
  ],
  cross_stitch: [
    "Tiny pixel X's build something magical bit by bit! ❎",
  ],
  embroidery: [
    "Just one little petal stitch today is pure magic! 🧵",
  ],
  sewing: [
    "Measure once, pin one seam, celebrate the win! ✂️",
  ],
  writing: [
    "Even 3 messy sentences beat a blank page every time! ✍️",
  ],
  reading: [
    "Just 3 pages of a cozy story is waiting as your reward! 📖",
  ],
  painting: [
    "Happy little brushstrokes count even for 5 minutes! 🖌️",
  ],
  origami: [
    "One crisp fold at a time turns flat paper into magic! 🦢",
  ],
  music: [
    "Four slow bars of practice still build muscle memory! 🎵",
  ],
  journaling: [
    "One sticker or two lines in your journal is plenty! 📓",
  ],
  clay: [
    "Warming up the clay in your hands is already starting! 🏺",
  ],
  photography: [
    "Notice one patch of pretty light around you today! 📷",
  ],
};

export const PetCompanion: React.FC<PetCompanionProps> = ({
  equipment,
  size = 'md',
  showDialogue = true,
  selectedInterests,
  onPet,
}) => {
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [currentQuote, setCurrentQuote] = useState<string>("Ready to weave some focus magic today!");
  const [isWiggling, setIsWiggling] = useState(false);

  const handlePet = (e: React.MouseEvent) => {
    sound.playCoin();
    setIsWiggling(true);
    setTimeout(() => setIsWiggling(false), 500);

    // Add heart particle
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const newHeart = { id: Date.now() + Math.random(), x, y };
    setHearts((prev) => [...prev.slice(-4), newHeart]);

    setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id !== newHeart.id));
    }, 1200);

    // Pick a cute ADHD encouragement tailored to user interests
    const pool = [...GENERAL_QUOTES];
    if (selectedInterests && selectedInterests.length > 0) {
      selectedInterests.forEach((id) => {
        const extra = INTEREST_QUOTES[id];
        if (extra) pool.push(...extra);
      });
    }
    const next = pool[Math.floor(Math.random() * pool.length)];
    setCurrentQuote(next);

    if (onPet) onPet();
  };

  const scaleClass =
    size === 'sm' ? 'w-28 h-28' : size === 'lg' ? 'w-56 h-56' : 'w-40 h-40';

  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Dialogue Speech Bubble */}
      {showDialogue && (
        <div className="relative mb-2 px-3 py-1.5 bg-[#25213b] text-[#f5d0fe] border border-[#ec4899]/30 rounded-xl text-xs max-w-[210px] text-center shadow-lg animate-fade-in">
          <p className="font-medium leading-relaxed font-sans">{currentQuote}</p>
          {/* Arrow */}
          <div className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 bg-[#25213b] border-r border-b border-[#ec4899]/30 rotate-45"></div>
        </div>
      )}

      {/* Interactive Pet Character Area */}
      <div
        onClick={handlePet}
        role="button"
        tabIndex={0}
        aria-label="Pet your amigurumi companion"
        className={`relative ${scaleClass} cursor-pointer group flex items-center justify-center transition-transform active:scale-95`}
      >
        {/* Floating Heart Particles */}
        {hearts.map((h) => (
          <span
            key={h.id}
            className="absolute pointer-events-none text-rose-400 text-lg font-bold animate-ping"
            style={{ left: `${h.x - 10}px`, top: `${h.y - 20}px` }}
          >
            💖
          </span>
        ))}

        {/* Aura Layer */}
        {equipment.aura === 'aura_sparkles' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="absolute -top-1 -right-1 text-yellow-300 text-sm animate-bounce">✨</span>
            <span className="absolute -bottom-1 -left-1 text-pink-300 text-xs animate-pulse">⭐</span>
            <span className="absolute top-1/2 -right-3 text-cyan-300 text-xs animate-ping">✦</span>
          </div>
        )}

        {equipment.aura === 'aura_wisps' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-spin" style={{ animationDuration: '8s' }}>
            <div className="absolute -top-3 w-4 h-4 rounded-full bg-pink-400/80 blur-[2px] shadow-lg shadow-pink-500/50"></div>
            <div className="absolute -bottom-3 w-4 h-4 rounded-full bg-indigo-400/80 blur-[2px] shadow-lg shadow-indigo-500/50"></div>
          </div>
        )}

        {equipment.aura === 'aura_coffee' && (
          <div className="absolute -right-2 bottom-2 pointer-events-none flex flex-col items-center">
            <span className="text-[10px] text-emerald-300 animate-pulse">~♨️~</span>
            <span className="text-base">🍵</span>
          </div>
        )}

        {equipment.aura === 'aura_notes' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="absolute -top-2 -left-2 text-indigo-300 text-sm animate-bounce">🎵</span>
            <span className="absolute top-2 -right-3 text-pink-300 text-xs animate-pulse">🎶</span>
            <span className="absolute bottom-2 -left-3 text-purple-300 text-xs animate-bounce" style={{ animationDelay: '0.4s' }}>♪</span>
          </div>
        )}

        {equipment.aura === 'aura_pages' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="absolute -top-2 -right-2 text-amber-200 text-sm animate-bounce">📜</span>
            <span className="absolute bottom-1 -left-3 text-teal-200 text-xs animate-pulse">🦢</span>
            <span className="absolute top-1/2 -left-4 text-yellow-200 text-xs animate-bounce" style={{ animationDelay: '0.3s' }}>📖</span>
          </div>
        )}

        {/* SVG Amigurumi Pet Character */}
        <div
          className={`w-full h-full relative transition-transform duration-300 ease-out ${
            isWiggling ? 'scale-110 rotate-3' : 'group-hover:scale-105'
          }`}
        >
          <svg viewBox="0 0 120 120" className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.4)]">
            <defs>
              {/* Radial gradient for plush yarn texture */}
              <radialGradient id="yarnPlush" cx="40%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#fbcfe8" />
                <stop offset="65%" stopColor="#f472b6" />
                <stop offset="100%" stopColor="#db2777" />
              </radialGradient>
              <radialGradient id="catPlush" cx="40%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="70%" stopColor="#facc15" />
                <stop offset="100%" stopColor="#eab308" />
              </radialGradient>
              <radialGradient id="bunnyPlush" cx="40%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="75%" stopColor="#f1f5f9" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </radialGradient>
              <radialGradient id="frogPlush" cx="40%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#bbf7d0" />
                <stop offset="70%" stopColor="#4ade80" />
                <stop offset="100%" stopColor="#16a34a" />
              </radialGradient>
            </defs>

            {/* BASE BODY & EARS DEPENDING ON SPECIES */}
            {equipment.species === 'cat' && (
              <g id="cat-body">
                {/* Cat Ears */}
                <polygon points="32,48 42,22 56,40" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
                <polygon points="36,44 43,26 52,38" fill="#fda4af" />
                <polygon points="88,48 78,22 64,40" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
                <polygon points="84,44 77,26 68,38" fill="#fda4af" />

                {/* Cat Tail with yarn tip */}
                <path d="M 85 85 Q 110 85 106 60 Q 102 52 95 56" fill="none" stroke="#facc15" strokeWidth="7" strokeLinecap="round" />
                <circle cx="95" cy="56" r="5" fill="#ec4899" />

                {/* Body */}
                <ellipse cx="60" cy="80" rx="30" ry="24" fill="url(#catPlush)" stroke="#ca8a04" strokeWidth="2.5" />
                {/* Belly patch */}
                <ellipse cx="60" cy="82" rx="18" ry="14" fill="#fef9c3" />
                {/* Head */}
                <circle cx="60" cy="52" r="28" fill="url(#catPlush)" stroke="#ca8a04" strokeWidth="2.5" />
                {/* Cheek blush */}
                <circle cx="43" cy="58" r="5.5" fill="#fda4af" opacity="0.75" />
                <circle cx="77" cy="58" r="5.5" fill="#fda4af" opacity="0.75" />
                {/* Eyes (glossy anime safety eyes) */}
                <circle cx="48" cy="50" r="4.5" fill="#1e1b4b" />
                <circle cx="46.5" cy="48" r="1.8" fill="#ffffff" />
                <circle cx="72" cy="50" r="4.5" fill="#1e1b4b" />
                <circle cx="70.5" cy="48" r="1.8" fill="#ffffff" />
                {/* Mouth & Nose */}
                <polygon points="58,54 62,54 60,56.5" fill="#e11d48" />
                <path d="M 56 57 Q 60 61 64 57" fill="none" stroke="#854d0e" strokeWidth="1.5" strokeLinecap="round" />
                {/* Whiskers */}
                <line x1="36" y1="52" x2="24" y2="50" stroke="#a16207" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="36" y1="55" x2="24" y2="57" stroke="#a16207" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="84" y1="52" x2="96" y2="50" stroke="#a16207" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="84" y1="55" x2="96" y2="57" stroke="#a16207" strokeWidth="1.2" strokeLinecap="round" />
                {/* Paws */}
                <ellipse cx="44" cy="98" rx="8" ry="6" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
                <ellipse cx="76" cy="98" rx="8" ry="6" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
              </g>
            )}

            {equipment.species === 'bunny' && (
              <g id="bunny-body">
                {/* Long Floppy Bunny Ears */}
                <ellipse cx="42" cy="22" rx="9" ry="24" transform="rotate(-12 42 22)" fill="url(#bunnyPlush)" stroke="#94a3b8" strokeWidth="2" />
                <ellipse cx="42" cy="22" rx="4.5" ry="17" transform="rotate(-12 42 22)" fill="#fda4af" />
                <ellipse cx="78" cy="22" rx="9" ry="24" transform="rotate(12 78 22)" fill="url(#bunnyPlush)" stroke="#94a3b8" strokeWidth="2" />
                <ellipse cx="78" cy="22" rx="4.5" ry="17" transform="rotate(12 78 22)" fill="#fda4af" />

                {/* Bunny Fluff Tail */}
                <circle cx="88" cy="85" r="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />

                {/* Body */}
                <ellipse cx="60" cy="82" rx="28" ry="22" fill="url(#bunnyPlush)" stroke="#94a3b8" strokeWidth="2" />
                {/* Head */}
                <circle cx="60" cy="52" r="27" fill="url(#bunnyPlush)" stroke="#94a3b8" strokeWidth="2" />
                {/* Cheeks */}
                <circle cx="43" cy="58" r="5" fill="#f472b6" opacity="0.6" />
                <circle cx="77" cy="58" r="5" fill="#f472b6" opacity="0.6" />
                {/* Eyes */}
                <circle cx="48" cy="51" r="4.2" fill="#be185d" />
                <circle cx="46.5" cy="49" r="1.6" fill="#ffffff" />
                <circle cx="72" cy="51" r="4.2" fill="#be185d" />
                <circle cx="70.5" cy="49" r="1.6" fill="#ffffff" />
                {/* Bunny nose & mouth */}
                <polygon points="58,55 62,55 60,57" fill="#fb7185" />
                <path d="M 57 58 Q 60 61 63 58" fill="none" stroke="#64748b" strokeWidth="1.5" />
                {/* Paws */}
                <ellipse cx="45" cy="98" rx="8" ry="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
                <ellipse cx="75" cy="98" rx="8" ry="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
              </g>
            )}

            {equipment.species === 'frog' && (
              <g id="frog-body">
                {/* Frog Big Eyes atop head */}
                <circle cx="40" cy="35" r="14" fill="url(#frogPlush)" stroke="#15803d" strokeWidth="2" />
                <circle cx="80" cy="35" r="14" fill="url(#frogPlush)" stroke="#15803d" strokeWidth="2" />
                {/* Pupils */}
                <circle cx="40" cy="35" r="6" fill="#0f172a" />
                <circle cx="38" cy="32" r="2.5" fill="#ffffff" />
                <circle cx="80" cy="35" r="6" fill="#0f172a" />
                <circle cx="78" cy="32" r="2.5" fill="#ffffff" />

                {/* Frog Body */}
                <ellipse cx="60" cy="80" rx="32" ry="24" fill="url(#frogPlush)" stroke="#15803d" strokeWidth="2.5" />
                {/* Belly */}
                <ellipse cx="60" cy="82" rx="19" ry="15" fill="#fef08a" />
                {/* Head */}
                <ellipse cx="60" cy="54" rx="29" ry="22" fill="url(#frogPlush)" stroke="#15803d" strokeWidth="2.5" />
                {/* Rosy Cheeks */}
                <circle cx="37" cy="57" r="5" fill="#fb7185" opacity="0.7" />
                <circle cx="83" cy="57" r="5" fill="#fb7185" opacity="0.7" />
                {/* Wide smile */}
                <path d="M 44 56 Q 60 67 76 56" fill="none" stroke="#14532d" strokeWidth="2" strokeLinecap="round" />
                {/* Paws */}
                <ellipse cx="44" cy="98" rx="8" ry="6" fill="#86efac" stroke="#15803d" strokeWidth="1.5" />
                <ellipse cx="76" cy="98" rx="8" ry="6" fill="#86efac" stroke="#15803d" strokeWidth="1.5" />
              </g>
            )}

            {/* OUTFIT LAYER */}
            {equipment.outfit === 'outfit_sweater' && (
              <g id="outfit-sweater">
                {/* Cozy Granny Square Cardigan */}
                <path d="M 38 72 Q 60 66 82 72 L 86 96 Q 60 100 34 96 Z" fill="#818cf8" stroke="#4338ca" strokeWidth="1.8" />
                {/* Patchwork squares */}
                <rect x="42" y="75" width="10" height="9" fill="#f472b6" rx="2" stroke="#312e81" strokeWidth="0.8" />
                <rect x="55" y="75" width="10" height="9" fill="#fde047" rx="2" stroke="#312e81" strokeWidth="0.8" />
                <rect x="68" y="75" width="10" height="9" fill="#34d399" rx="2" stroke="#312e81" strokeWidth="0.8" />
                <rect x="42" y="86" width="10" height="8" fill="#38bdf8" rx="2" stroke="#312e81" strokeWidth="0.8" />
                <rect x="55" y="86" width="10" height="8" fill="#fb923c" rx="2" stroke="#312e81" strokeWidth="0.8" />
                <rect x="68" y="86" width="10" height="8" fill="#c084fc" rx="2" stroke="#312e81" strokeWidth="0.8" />
              </g>
            )}

            {equipment.outfit === 'outfit_cape' && (
              <g id="outfit-cape">
                <path d="M 35 68 Q 15 88 24 102 Q 60 98 96 102 Q 105 88 85 68 Z" fill="#9333ea" stroke="#581c87" strokeWidth="1.8" />
                <circle cx="60" cy="71" r="4.5" fill="#facc15" stroke="#b45309" strokeWidth="1" />
              </g>
            )}

            {equipment.outfit === 'outfit_dungarees' && (
              <g id="outfit-dungarees">
                {/* Overalls */}
                <path d="M 40 76 L 80 76 L 82 96 L 38 96 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
                {/* Straps */}
                <line x1="44" y1="67" x2="44" y2="76" stroke="#0284c7" strokeWidth="3" />
                <line x1="76" y1="67" x2="76" y2="76" stroke="#0284c7" strokeWidth="3" />
                <circle cx="44" cy="76" r="1.8" fill="#facc15" />
                <circle cx="76" cy="76" r="1.8" fill="#facc15" />
                {/* Front pocket with pencil */}
                <rect x="52" y="80" width="16" height="11" rx="2" fill="#0284c7" />
                <line x1="58" y1="78" x2="58" y2="84" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
              </g>
            )}

            {equipment.outfit === 'outfit_scarf' && (
              <g id="outfit-scarf">
                {/* Chunky knit scarf */}
                <ellipse cx="60" cy="71" rx="22" ry="7" fill="#fb7185" stroke="#e11d48" strokeWidth="1.8" />
                {/* Scarf tails with fringe */}
                <path d="M 66 74 L 74 94 L 83 93 L 73 73 Z" fill="#fb7185" stroke="#e11d48" strokeWidth="1.5" />
                <line x1="74" y1="94" x2="73" y2="99" stroke="#be123c" strokeWidth="1.5" />
                <line x1="78" y1="94" x2="78" y2="99" stroke="#be123c" strokeWidth="1.5" />
                <line x1="82" y1="93" x2="83" y2="98" stroke="#be123c" strokeWidth="1.5" />
              </g>
            )}

            {equipment.outfit === 'outfit_cardigan_book' && (
              <g id="outfit-cardigan-book">
                <path d="M 38 71 Q 60 66 82 71 L 85 96 Q 60 100 35 96 Z" fill="#78350f" stroke="#451a03" strokeWidth="1.8" />
                {/* V-neck cream shirt inside */}
                <polygon points="52,70 68,70 60,86" fill="#fef3c7" />
                {/* Little bow tie */}
                <polygon points="55,72 60,75 55,78" fill="#dc2626" />
                <polygon points="65,72 60,75 65,78" fill="#dc2626" />
                {/* Bookmark pocket */}
                <rect x="66" y="81" width="11" height="9" rx="1.5" fill="#92400e" />
                <rect x="70" y="77" width="3" height="6" fill="#fbbf24" />
              </g>
            )}

            {equipment.outfit === 'outfit_apron' && (
              <g id="outfit-apron">
                <path d="M 41 73 L 79 73 L 82 97 Q 60 101 38 97 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" />
                <line x1="44" y1="67" x2="44" y2="73" stroke="#d97706" strokeWidth="2.5" />
                <line x1="76" y1="67" x2="76" y2="73" stroke="#d97706" strokeWidth="2.5" />
                <rect x="49" y="80" width="22" height="11" rx="2" fill="#fde68a" stroke="#d97706" strokeWidth="1" />
                {/* Paint/clay smudges */}
                <circle cx="53" cy="77" r="2" fill="#ec4899" opacity="0.8" />
                <circle cx="67" cy="94" r="2.2" fill="#38bdf8" opacity="0.8" />
              </g>
            )}

            {/* HAT LAYER */}
            {equipment.hat === 'hat_spool' && (
              <g id="hat-spool">
                {/* Knitted beanie base */}
                <path d="M 40 38 Q 60 22 80 38 Z" fill="#ec4899" stroke="#be185d" strokeWidth="1.8" />
                {/* Mini spool topper */}
                <rect x="54" y="16" width="12" height="10" rx="1.5" fill="#fbcfe8" stroke="#be185d" strokeWidth="1" />
                <rect x="52" y="14" width="16" height="3" rx="1" fill="#f59e0b" />
                <rect x="52" y="25" width="16" height="3" rx="1" fill="#f59e0b" />
                {/* Yarn string curly */}
                <path d="M 64 16 Q 72 8 80 14" fill="none" stroke="#ec4899" strokeWidth="1.5" strokeLinecap="round" />
              </g>
            )}

            {equipment.hat === 'hat_wizard' && (
              <g id="hat-wizard">
                {/* Pointy wizard cone with bend */}
                <path d="M 32 38 Q 60 33 88 38 L 72 8 Q 66 2 54 4 L 32 38 Z" fill="#4f46e5" stroke="#312e81" strokeWidth="2" />
                {/* Brim */}
                <ellipse cx="60" cy="38" rx="29" ry="6" fill="#3730a3" stroke="#1e1b4b" strokeWidth="1.8" />
                {/* Golden star */}
                <polygon points="60,18 62,24 68,24 63,27 65,33 60,29 55,33 57,27 52,24 58,24" fill="#facc15" stroke="#ca8a04" strokeWidth="0.8" />
              </g>
            )}

            {equipment.hat === 'hat_strawberry' && (
              <g id="hat-strawberry">
                {/* Strawberry beret */}
                <ellipse cx="60" cy="32" rx="24" ry="12" fill="#ef4444" stroke="#b91c1c" strokeWidth="2" />
                {/* Green leaf cap */}
                <path d="M 60 22 Q 54 16 52 20 Q 60 22 60 22 Q 66 16 68 20 Z" fill="#22c55e" stroke="#15803d" strokeWidth="1.2" />
                <circle cx="60" cy="18" r="1.5" fill="#15803d" />
                {/* Strawberry seeds */}
                <circle cx="52" cy="30" r="1" fill="#fef08a" />
                <circle cx="60" cy="33" r="1" fill="#fef08a" />
                <circle cx="68" cy="29" r="1" fill="#fef08a" />
                <circle cx="56" cy="36" r="1" fill="#fef08a" />
                <circle cx="65" cy="36" r="1" fill="#fef08a" />
              </g>
            )}

            {equipment.hat === 'hat_halo' && (
              <g id="hat-halo">
                <ellipse cx="60" cy="20" rx="22" ry="5.5" fill="none" stroke="#facc15" strokeWidth="3" />
                <ellipse cx="60" cy="20" rx="22" ry="5.5" fill="none" stroke="#fef08a" strokeWidth="1.5" filter="drop-shadow(0 0 4px #eab308)" />
              </g>
            )}

            {equipment.hat === 'hat_flower' && (
              <g id="hat-flower">
                {/* Daisy flower crown */}
                <circle cx="44" cy="33" r="4" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
                <circle cx="44" cy="33" r="1.8" fill="#facc15" />
                <circle cx="60" cy="30" r="5" fill="#f472b6" stroke="#db2777" strokeWidth="1" />
                <circle cx="60" cy="30" r="2.2" fill="#fef08a" />
                <circle cx="76" cy="33" r="4" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
                <circle cx="76" cy="33" r="1.8" fill="#facc15" />
                {/* Vine band */}
                <path d="M 38 36 Q 60 32 82 36" fill="none" stroke="#16a34a" strokeWidth="1.8" />
              </g>
            )}

            {equipment.hat === 'hat_beret_artist' && (
              <g id="hat-beret-artist" transform="rotate(-10 60 30)">
                <ellipse cx="60" cy="29" rx="25" ry="10" fill="#7c3aed" stroke="#4c1d95" strokeWidth="2" />
                <line x1="60" y1="19" x2="62" y2="14" stroke="#4c1d95" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            )}

            {equipment.hat === 'hat_reading_glasses' && (
              <g id="hat-reading-glasses">
                <circle cx="48" cy="50" r="7.5" fill="none" stroke="#fbbf24" strokeWidth="1.8" />
                <circle cx="72" cy="50" r="7.5" fill="none" stroke="#fbbf24" strokeWidth="1.8" />
                <line x1="55.5" y1="50" x2="64.5" y2="50" stroke="#fbbf24" strokeWidth="1.8" />
              </g>
            )}

            {equipment.hat === 'hat_headphones' && (
              <g id="hat-headphones">
                <path d="M 31 50 Q 32 18 60 18 Q 88 18 89 50" fill="none" stroke="#ec4899" strokeWidth="4" strokeLinecap="round" />
                {/* Cat ears on headband */}
                <polygon points="36,26 39,14 48,22" fill="#f472b6" stroke="#be185d" strokeWidth="1.5" />
                <polygon points="84,26 81,14 72,22" fill="#f472b6" stroke="#be185d" strokeWidth="1.5" />
                {/* Earcups */}
                <rect x="25" y="43" width="8" height="16" rx="4" fill="#be185d" stroke="#fbcfe8" strokeWidth="1.5" />
                <rect x="87" y="43" width="8" height="16" rx="4" fill="#be185d" stroke="#fbcfe8" strokeWidth="1.5" />
              </g>
            )}

            {/* HELD TOOL LAYER */}
            {equipment.tool === 'tool_hook' && (
              <g id="tool-hook" transform="translate(10, 0)">
                {/* Golden ergonomic crochet hook */}
                <line x1="72" y1="94" x2="94" y2="64" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
                {/* Hook tip */}
                <path d="M 94 64 Q 97 60 94 58 Q 91 59 93 62" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
                {/* Soft rubber grip */}
                <line x1="72" y1="94" x2="81" y2="82" stroke="#ec4899" strokeWidth="5.5" strokeLinecap="round" />
                {/* Little yarn loop hanging */}
                <path d="M 92 62 Q 88 56 82 65 Q 86 70 90 64" fill="none" stroke="#f472b6" strokeWidth="1.5" />
              </g>
            )}

            {equipment.tool === 'tool_knit_needles' && (
              <g id="tool-knit-needles" transform="translate(8, 0)">
                <line x1="70" y1="96" x2="96" y2="60" stroke="#fde68a" strokeWidth="2.8" strokeLinecap="round" />
                <line x1="78" y1="96" x2="88" y2="56" stroke="#fcd34d" strokeWidth="2.8" strokeLinecap="round" />
                <circle cx="70" cy="96" r="2.5" fill="#ec4899" />
                <circle cx="78" cy="96" r="2.5" fill="#ec4899" />
              </g>
            )}

            {equipment.tool === 'tool_hoop' && (
              <g id="tool-hoop">
                <circle cx="88" cy="80" r="13" fill="#fef3c7" stroke="#b45309" strokeWidth="3" />
                <rect x="86" y="64" width="4" height="4" fill="#facc15" />
                {/* Embroidered flower inside hoop */}
                <circle cx="88" cy="80" r="2.5" fill="#facc15" />
                <circle cx="88" cy="75" r="2" fill="#ec4899" />
                <circle cx="93" cy="80" r="2" fill="#ec4899" />
                <circle cx="88" cy="85" r="2" fill="#ec4899" />
                <circle cx="83" cy="80" r="2" fill="#ec4899" />
              </g>
            )}

            {equipment.tool === 'tool_scissors' && (
              <g id="tool-scissors" transform="translate(8, 0)">
                <line x1="76" y1="88" x2="94" y2="64" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="84" y1="91" x2="94" y2="64" stroke="#eab308" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="75" cy="91" r="4" fill="none" stroke="#facc15" strokeWidth="2" />
                <circle cx="85" cy="94" r="4" fill="none" stroke="#facc15" strokeWidth="2" />
              </g>
            )}

            {equipment.tool === 'tool_stylus' && (
              <g id="tool-stylus" transform="translate(10, 0)">
                <line x1="72" y1="95" x2="94" y2="62" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
                <polygon points="72,95 69,99 75,97" fill="#1e293b" />
                <line x1="87" y1="73" x2="94" y2="62" stroke="#f472b6" strokeWidth="4" strokeLinecap="round" />
              </g>
            )}

            {equipment.tool === 'tool_paintbrush' && (
              <g id="tool-paintbrush">
                {/* Palette */}
                <ellipse cx="86" cy="84" rx="12" ry="9" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
                <circle cx="81" cy="81" r="2.2" fill="#ec4899" />
                <circle cx="88" cy="79" r="2.2" fill="#38bdf8" />
                <circle cx="92" cy="84" r="2.2" fill="#facc15" />
                <circle cx="85" cy="88" r="2.2" fill="#34d399" />
                {/* Brush */}
                <line x1="74" y1="95" x2="95" y2="64" stroke="#a855f7" strokeWidth="2.5" strokeLinecap="round" />
                <polygon points="95,64 98,58 92,61" fill="#ec4899" />
              </g>
            )}

            {equipment.tool === 'tool_quill' && (
              <g id="tool-quill" transform="translate(10, 0)">
                {/* Feather quill */}
                <path d="M 74 94 Q 85 80 98 52 Q 95 65 82 82 Z" fill="#c084fc" stroke="#7e22ce" strokeWidth="1.2" />
                <line x1="74" y1="94" x2="98" y2="52" stroke="#581c87" strokeWidth="1.8" strokeLinecap="round" />
                {/* Ink droplet */}
                <circle cx="72" cy="97" r="2" fill="#312e81" />
              </g>
            )}

            {equipment.tool === 'tool_book' && (
              <g id="tool-book">
                <rect x="74" y="72" width="22" height="26" rx="3" fill="#4f46e5" stroke="#312e81" strokeWidth="1.8" transform="rotate(-12 85 85)" />
                <rect x="77" y="74" width="16" height="22" rx="1.5" fill="#fef3c7" transform="rotate(-12 85 85)" />
                <polygon points="85,80 87,84 91,84 88,87 89,91 85,88 81,91 82,87 79,84 83,84" fill="#facc15" transform="rotate(-12 85 85)" />
              </g>
            )}

            {equipment.tool === 'tool_guitar' && (
              <g id="tool-guitar">
                <ellipse cx="86" cy="86" rx="9" ry="12" fill="#f472b6" stroke="#be185d" strokeWidth="1.5" transform="rotate(20 86 86)" />
                <circle cx="86" cy="86" r="3" fill="#831843" />
                <line x1="88" y1="77" x2="98" y2="58" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
              </g>
            )}

            {equipment.tool === 'tool_camera' && (
              <g id="tool-camera">
                <rect x="74" y="76" width="24" height="17" rx="3.5" fill="#f8fafc" stroke="#64748b" strokeWidth="1.5" />
                <rect x="74" y="83" width="24" height="5" fill="#f472b6" />
                <circle cx="86" cy="84" r="5" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
                <circle cx="84.5" cy="82.5" r="1.5" fill="#38bdf8" />
                <rect x="91" y="78" width="4" height="2.5" rx="0.8" fill="#facc15" />
              </g>
            )}

            {equipment.tool === 'tool_yarn_ball' && (
              <g id="tool-yarn-ball">
                {/* Big yarn cake in paw */}
                <circle cx="84" cy="84" r="11" fill="#f43f5e" stroke="#9f1239" strokeWidth="1.5" />
                <path d="M 76 81 Q 84 76 92 84" fill="none" stroke="#fda4af" strokeWidth="1.8" />
                <path d="M 78 88 Q 86 92 90 82" fill="none" stroke="#fecdd3" strokeWidth="1.8" />
              </g>
            )}

            {equipment.tool === 'tool_wand' && (
              <g id="tool-wand" transform="translate(12, 0)">
                <line x1="70" y1="95" x2="88" y2="60" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
                <polygon points="88,52 90,58 96,58 91,62 93,68 88,64 83,68 85,62 80,58 86,58" fill="#facc15" stroke="#b45309" strokeWidth="1" />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Pet interact prompt */}
      <span className="mt-1 text-[11px] font-medium text-[#c084fc]/70 flex items-center gap-1 group-hover:text-[#f472b6] transition-colors">
        <span className="text-xs">✨</span> Tap pet to get focus encouragement!
      </span>
    </div>
  );
};
