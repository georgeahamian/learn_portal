import { useState, useMemo } from 'react';
import { useGame } from '../context/GameContext';
import { LEVELS, TERRAIN_THEMES } from '../data/levels';
import { Trophy, Star, Zap, Lock, CheckCircle2, Play, Flame, Sparkles } from 'lucide-react';

const ACTS = [
  { id: 'all', label: 'All Quests', range: [1, 45], emoji: '🗺️' },
  { id: 'act1', label: 'Act I: Origins', range: [1, 10], emoji: '🌲' },
  { id: 'act2', label: 'Act II: Data & Spells', range: [11, 20], emoji: '⚡' },
  { id: 'act3', label: 'Act III: Deep Magic', range: [21, 30], emoji: '🌌' },
  { id: 'act4', label: 'Act IV: Architecture', range: [31, 40], emoji: '⚙️' },
  { id: 'act5', label: 'Act V: Omega Finale', range: [41, 45], emoji: '👑' },
];

export default function LevelMap({ onSelectLevel }) {
  const { state } = useGame();
  const [selectedAct, setSelectedAct] = useState('all');

  const playerLevel = Math.floor(state.totalXp / 500) + 1;
  const xpForNext = playerLevel * 500;
  const xpProgress = ((state.totalXp % 500) / 500) * 100;

  // Filter levels by selected act
  const filteredLevels = useMemo(() => {
    const act = ACTS.find(a => a.id === selectedAct) || ACTS[0];
    return LEVELS.filter(l => l.id >= act.range[0] && l.id <= act.range[1]);
  }, [selectedAct]);

  // Highest unlocked level index
  const highestUnlockedIdx = useMemo(() => {
    return Math.max(...state.unlockedLevels, 0);
  }, [state.unlockedLevels]);

  // Generate dynamic SVG serpentine trail
  const trailSvgPath = useMemo(() => {
    const count = filteredLevels.length;
    if (count <= 1) return '';
    const points = [];
    const stepHeight = 160; // approximate distance between cards
    for (let i = 0; i < count; i++) {
      const y = i * stepHeight + 40;
      const x = i % 2 === 0 ? 32 : 8;
      points.push({ x, y });
    }
    return points.map((pt, idx) => {
      if (idx === 0) return `M ${pt.x} ${pt.y}`;
      const prev = points[idx - 1];
      const midY = (prev.y + pt.y) / 2;
      return `C ${prev.x} ${midY}, ${pt.x} ${midY}, ${pt.x} ${pt.y}`;
    }).join(' ');
  }, [filteredLevels]);

  const totalTrailHeight = Math.max(800, filteredLevels.length * 160 + 60);

  return (
    <div className="w-full max-w-5xl mx-auto pb-12">
      {/* Player stats bar */}
      <div className="glass rounded-3xl p-6 sm:p-8 mb-8 border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between flex-wrap gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 via-pink-600 to-amber-500 flex items-center justify-center text-3xl shadow-xl shadow-purple-900/40 ring-2 ring-white/20">
              🧙‍♂️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-white">
                  {state.playerName || 'Vibe Coder'}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  Level {playerLevel}
                </span>
              </div>
              <p className="text-sm text-white/50">Cosmic Code Apprentice</p>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10">
              <Zap className="w-5 h-5 text-yellow-400" />
              <div>
                <span className="text-lg font-bold text-yellow-300">{state.totalXp}</span>
                <span className="text-xs text-white/40 ml-1">XP</span>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10">
              <Trophy className="w-5 h-5 text-amber-400" />
              <div>
                <span className="text-lg font-bold text-amber-300">{state.completedLevels.length}</span>
                <span className="text-xs text-white/40 ml-1">/ {LEVELS.length}</span>
              </div>
            </div>

            {/* Quick Continue button */}
            <button
              onClick={() => onSelectLevel(highestUnlockedIdx)}
              className="neon-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              Continue Quest (L{LEVELS[highestUnlockedIdx]?.id || 1})
            </button>
          </div>
        </div>

        {/* XP Progress bar */}
        <div className="mt-6 relative z-10">
          <div className="flex justify-between text-xs text-white/40 mb-1.5 font-mono">
            <span>Progress to Level {playerLevel + 1}</span>
            <span>{state.totalXp} / {xpForNext} XP</span>
          </div>
          <div className="h-2.5 bg-white/5 rounded-full overflow-hidden p-0.5 border border-white/5">
            <div
              className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400 rounded-full transition-all duration-700 shadow-sm"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Act / Chapter Filter Tabs */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 scrollbar-none">
        {ACTS.map(act => {
          const isSelected = selectedAct === act.id;
          const completedInAct = LEVELS.filter(
            l => l.id >= act.range[0] && l.id <= act.range[1] && state.completedLevels.includes(l.id)
          ).length;
          const totalInAct = act.range[1] - act.range[0] + 1;

          return (
            <button
              key={act.id}
              onClick={() => setSelectedAct(act.id)}
              className={`
                px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer
                ${isSelected
                  ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white shadow-lg shadow-purple-900/30 ring-1 ring-white/30 scale-105'
                  : 'glass text-white/60 hover:text-white hover:bg-white/10'
                }
              `}
            >
              <span>{act.emoji}</span>
              <span>{act.label}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                isSelected ? 'bg-black/30 text-white' : 'bg-white/10 text-white/60'
              }`}>
                {completedInAct}/{totalInAct}
              </span>
            </button>
          );
        })}
      </div>

      {/* Level path */}
      <div className="relative">
        {/* Animated Serpentine Connecting Trail */}
        {trailSvgPath && (
          <div
            className="absolute left-1/2 top-4 w-12 -translate-x-1/2 hidden lg:flex items-center justify-center pointer-events-none"
            style={{ height: `${totalTrailHeight}px` }}
          >
            <svg
              className="w-full h-full overflow-visible"
              viewBox={`0 0 40 ${totalTrailHeight}`}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="mapTrailGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity="0.8" />
                  <stop offset="25%" stopColor="#06b6d4" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.8" />
                  <stop offset="75%" stopColor="#ea580c" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#ec4899" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              <path
                d={trailSvgPath}
                fill="none"
                stroke="url(#mapTrailGrad)"
                strokeWidth="4"
                strokeDasharray="8 8"
                className="animate-dash"
              />
            </svg>
          </div>
        )}

        <div className="grid gap-6">
          {filteredLevels.map((level) => {
            const index = LEVELS.findIndex(l => l.id === level.id);
            const isUnlocked = state.unlockedLevels.includes(index);
            const isCompleted = state.completedLevels.includes(level.id);
            const isCurrent = index === state.currentLevel;
            const isBoss = level.difficulty === 'boss';
            const isFinalBoss = level.id === 45;

            const diffColors = {
              beginner: 'from-emerald-600 to-teal-600',
              intermediate: 'from-blue-600 to-indigo-600',
              advanced: 'from-purple-600 to-violet-600',
              boss: 'from-red-600 via-rose-600 to-orange-600',
            };

            const diffBadge = {
              beginner: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
              intermediate: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
              advanced: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
              boss: 'bg-red-500/20 text-red-300 border-red-500/30',
            };

            const theme = TERRAIN_THEMES[level.terrain] || TERRAIN_THEMES.forest;

            return (
              <div
                key={level.id}
                className={`
                  level-node relative group
                  ${level.id % 2 === 1 ? 'lg:pr-[52%]' : 'lg:pl-[52%]'}
                `}
              >
                {/* Node dot on the center line */}
                <div className={`
                  hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10
                  w-9 h-9 rounded-full items-center justify-center text-sm font-bold
                  ${isCompleted
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/50 ring-2 ring-emerald-300'
                    : isUnlocked
                      ? isFinalBoss
                        ? 'bg-gradient-to-r from-red-600 via-purple-600 to-pink-600 text-white shadow-xl ring-2 ring-amber-300 animate-pulse'
                        : `bg-gradient-to-br ${diffColors[level.difficulty]} text-white shadow-lg ring-1 ring-white/30`
                      : 'bg-gray-800 text-gray-500 border border-gray-700'
                  }
                `}>
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : isUnlocked ? (isFinalBoss ? '👑' : level.id) : <Lock className="w-3.5 h-3.5" />}
                </div>

                {/* Level card */}
                <button
                  onClick={() => isUnlocked && onSelectLevel(index)}
                  disabled={!isUnlocked}
                  className={`
                    w-full text-left p-6 rounded-3xl border transition-all duration-300 relative overflow-hidden
                    ${isUnlocked
                      ? 'glass cursor-pointer hover:border-white/30 hover:scale-[1.02] active:scale-[0.99] shadow-xl'
                      : 'bg-white/[0.02] border-white/5 cursor-not-allowed opacity-50'
                    }
                    ${isCurrent && isUnlocked ? 'ring-2 ring-purple-500/60 border-purple-500/40 shadow-purple-900/40' : ''}
                    ${isCompleted ? 'border-emerald-500/30' : ''}
                    ${isFinalBoss && isUnlocked ? 'border-red-500/50 ring-2 ring-red-500/40 shadow-2xl shadow-red-950/70' : ''}
                  `}
                >
                  {/* Subtle terrain glow background */}
                  {isUnlocked && (
                    <div
                      className="absolute -right-12 -bottom-12 w-36 h-36 rounded-full opacity-20 blur-2xl pointer-events-none"
                      style={{ background: theme.accent }}
                    />
                  )}

                  {/* Mega-Boss Banner on Card */}
                  {isFinalBoss && (
                    <div className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-red-600 to-amber-500 text-white text-[11px] font-black uppercase tracking-widest shadow-lg animate-pulse">
                      <span>👑</span>
                      <span>ULTIMATE FINAL BOSS · MULTIVERSE CONQUEST</span>
                    </div>
                  )}

                  {isBoss && !isFinalBoss && (
                    <div className="mb-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 text-[10px] font-bold uppercase tracking-wider border border-red-500/30">
                      <Flame className="w-3 h-3 text-red-400" />
                      <span>BOSS BATTLE</span>
                    </div>
                  )}

                  <div className="flex items-start gap-4">
                    {/* Level icon */}
                    <div className={`
                      w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 transition-transform group-hover:scale-110 duration-300
                      ${isCompleted
                        ? 'bg-emerald-950/60 border border-emerald-500/40 shadow-lg shadow-emerald-950/50'
                        : isUnlocked
                          ? isFinalBoss
                            ? 'bg-gradient-to-br from-red-600 via-purple-600 to-amber-500 shadow-xl ring-2 ring-amber-300 animate-pulse text-3xl'
                            : `bg-gradient-to-br ${diffColors[level.difficulty]} shadow-lg ring-1 ring-white/20`
                          : 'bg-gray-800/50'
                      }
                    `}>
                      {isFinalBoss ? '👑' : (theme.emoji || '🎮')}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`text-lg font-bold truncate ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>
                          <span className="text-white/40 mr-2 text-sm font-mono">#{level.id}</span>
                          {level.title}
                        </h3>
                        {isCompleted && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        )}
                      </div>

                      <p className="text-xs sm:text-sm text-white/40 mb-2 font-medium">{level.subtitle}</p>

                      <p className={`text-xs sm:text-sm mb-3 line-clamp-2 ${isUnlocked ? 'text-white/70' : 'text-gray-600'}`}>
                        {isUnlocked ? level.description : 'Complete earlier challenges to unlock this level...'}
                      </p>

                      <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${diffBadge[level.difficulty]}`}>
                          {level.difficulty}
                        </span>
                        <div className="flex items-center gap-1 text-yellow-400/90 bg-yellow-500/10 px-2 py-0.5 rounded-full border border-yellow-500/20">
                          <Star className="w-3 h-3 fill-yellow-400" />
                          <span className="text-xs font-bold">+{level.xpReward} XP</span>
                        </div>
                        <span className="text-[11px] text-white/40 font-mono bg-white/[0.04] px-2 py-0.5 rounded-full border border-white/5">
                          {level.concept}
                        </span>
                        <span className="text-[11px] text-cyan-300/70 font-mono hidden sm:inline">
                          〰️ {level.path ? `${level.path.length - 1} steps` : `${level.gridSize} steps`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Story preview on hover */}
                  {isUnlocked && (
                    <div className="mt-4 pt-3 border-t border-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <p className="text-xs text-white/50 italic line-clamp-2">
                        📖 {level.story}
                      </p>
                    </div>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
