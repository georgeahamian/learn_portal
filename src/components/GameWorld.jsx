import { useEffect, useRef, useMemo } from 'react';
import { TERRAIN_THEMES, OBSTACLE_EMOJIS, COLLECTIBLE_EMOJIS } from '../data/levels';

export default function GameWorld({
  level,
  characterPos,
  isMoving,
  isVictory,
  isError,
  collectedItems,
  clearedObstacles
}) {
  const theme = TERRAIN_THEMES[level.terrain] || TERRAIN_THEMES.forest;
  const worldRef = useRef(null);

  const gridWidth = level.gridWidth || level.gridSize || 10;
  const gridHeight = level.gridHeight || 6;
  const tileSize = 60; // in px
  const tileGap = 6;  // in px
  const padding = 16; // in px

  // Auto-scroll smoothly to keep character in view
  useEffect(() => {
    if (worldRef.current && characterPos) {
      const charPxX = padding + characterPos.x * (tileSize + tileGap) + tileSize / 2;
      const charPxY = padding + characterPos.y * (tileSize + tileGap) + tileSize / 2;
      
      const scrollX = charPxX - worldRef.current.clientWidth / 2;
      const scrollY = charPxY - worldRef.current.clientHeight / 2;

      worldRef.current.scrollTo({
        left: Math.max(0, scrollX),
        top: Math.max(0, scrollY),
        behavior: 'smooth'
      });
    }
  }, [characterPos]);

  // SVG Guide Path calculation
  const pathD = useMemo(() => {
    if (!level.path || level.path.length === 0) return '';
    return level.path.map((pt, idx) => {
      const cx = padding + pt.x * (tileSize + tileGap) + tileSize / 2;
      const cy = padding + pt.y * (tileSize + tileGap) + tileSize / 2;
      return `${idx === 0 ? 'M' : 'L'} ${cx} ${cy}`;
    }).join(' ');
  }, [level.path]);

  // Visited path segment for glowing trail
  const visitedPathD = useMemo(() => {
    if (!level.path || !characterPos) return '';
    const currentIdx = level.path.findIndex(
      p => p.x === characterPos.x && p.y === characterPos.y
    );
    if (currentIdx <= 0) return '';
    
    return level.path.slice(0, currentIdx + 1).map((pt, idx) => {
      const cx = padding + pt.x * (tileSize + tileGap) + tileSize / 2;
      const cy = padding + pt.y * (tileSize + tileGap) + tileSize / 2;
      return `${idx === 0 ? 'M' : 'L'} ${cx} ${cy}`;
    }).join(' ');
  }, [level.path, characterPos]);

  // Build grid tiles
  const gridRows = useMemo(() => {
    const rows = [];
    const decorations = theme.decorations || [theme.groundEmoji];

    for (let y = 0; y < gridHeight; y++) {
      const cols = [];
      for (let x = 0; x < gridWidth; x++) {
        // Path logic
        const pathIndex = level.path
          ? level.path.findIndex(p => p.x === x && p.y === y)
          : (y === level.startPos.y ? x : -1);

        const isPath = pathIndex !== -1;
        const isStart = x === level.startPos.x && y === level.startPos.y;
        const isGoal = x === level.goalPos.x && y === level.goalPos.y;
        const obstacle = (level.obstacles || []).find(o => o.x === x && o.y === y);
        const collectible = (level.collectibles || []).find(c => c.x === x && c.y === y);
        const isCharHere = characterPos && characterPos.x === x && characterPos.y === y;
        const isCollected = collectedItems.some(c => c.x === x && c.y === y);
        const isCleared = clearedObstacles.some(o => o.x === x && o.y === y);

        // Deterministic environmental scenery
        const decorSeed = (x * 43 + y * 23 + level.id * 17) % 100;
        const hasScenery = !isPath && decorSeed > 25;
        const decorItem = decorations[decorSeed % decorations.length];

        // Is this path tile already visited?
        const currentCharIdx = level.path && characterPos
          ? level.path.findIndex(p => p.x === characterPos.x && p.y === characterPos.y)
          : -1;
        const isVisited = isPath && currentCharIdx >= 0 && pathIndex <= currentCharIdx;

        cols.push(
          <div
            key={`${x}-${y}`}
            style={{ width: `${tileSize}px`, height: `${tileSize}px` }}
            className={`
              relative rounded-xl border transition-all duration-300 flex items-center justify-center select-none
              ${isPath
                ? `${theme.tile} shadow-md backdrop-blur-sm z-10 ${
                    isVisited ? 'border-emerald-400/50 shadow-emerald-500/20' : ''
                  } ${isCharHere ? theme.activeTile + ' ring-2 ring-white/70 shadow-lg scale-105 z-20' : ''}`
                : 'bg-black/25 border-white/[0.04] hover:border-white/10'
              }
              ${isGoal ? 'ring-2 ring-amber-400/80 animate-pulse-glow z-10' : ''}
              ${isStart ? 'ring-2 ring-emerald-400/60 z-10' : ''}
            `}
          >
            {/* Scenery for non-path tiles */}
            {hasScenery && (
              <span
                className="select-none transition-transform hover:scale-125 duration-300"
                style={{
                  opacity: (decorSeed % 40 + 30) / 100,
                  fontSize: decorSeed % 2 === 0 ? '1.1rem' : '0.9rem'
                }}
              >
                {decorItem}
              </span>
            )}

            {/* Stepping stone waypoint number badge for path */}
            {isPath && !isStart && !isGoal && !obstacle && !collectible && !isCharHere && (
              <div className="flex flex-col items-center justify-center opacity-40 hover:opacity-80 transition-opacity">
                <span className="text-[10px] font-mono font-bold text-white/50 tracking-tighter">
                  {pathIndex}
                </span>
                <span className="text-xs">{theme.groundEmoji}</span>
              </div>
            )}

            {/* Start flag marker */}
            {isStart && !isCharHere && (
              <div className="flex flex-col items-center">
                <span className="text-2xl filter drop-shadow">🚩</span>
                <span className="text-[9px] font-bold text-emerald-300 tracking-wider uppercase">Start</span>
              </div>
            )}

            {/* Goal trophy marker */}
            {isGoal && (
              <div className="flex flex-col items-center">
                <span className="text-2xl animate-float filter drop-shadow-lg">🏆</span>
                <span className="text-[9px] font-bold text-yellow-300 tracking-wider uppercase">Goal</span>
              </div>
            )}

            {/* Obstacle */}
            {obstacle && !isCleared && (
              <div className="relative flex flex-col items-center justify-center animate-bounce-subtle">
                {['boss', 'hydra', 'titan', 'finalboss'].includes(obstacle.type) && (
                  <span className="absolute -top-3.5 z-20 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider rounded bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg animate-pulse ring-1 ring-red-300">
                    {obstacle.type === 'finalboss' ? 'MEGA BOSS' : 'BOSS'}
                  </span>
                )}
                <span className={`filter drop-shadow-xl select-none ${
                  ['boss', 'hydra', 'titan', 'finalboss'].includes(obstacle.type)
                    ? 'text-3xl sm:text-4xl scale-110 animate-pulse'
                    : 'text-2xl'
                }`}>
                  {OBSTACLE_EMOJIS[obstacle.type] || '🪨'}
                </span>
                <div
                  className={`absolute -inset-2 rounded-full blur-md -z-10 ${
                    ['boss', 'hydra', 'titan', 'finalboss'].includes(obstacle.type)
                      ? 'bg-red-600/50 animate-pulse'
                      : 'bg-red-500/20'
                  }`}
                />
              </div>
            )}
            {obstacle && isCleared && (
              <div className="flex flex-col items-center justify-center">
                <span className="text-xl animate-ping">💥</span>
                <span className="text-xs opacity-60 text-emerald-400 font-mono font-bold">DEFEATED</span>
              </div>
            )}

            {/* Collectible */}
            {collectible && !isCollected && !isGoal && (
              <div className="relative animate-float" style={{ animationDelay: `${(x + y) * 0.2}s` }}>
                <span className="text-xl filter drop-shadow">
                  {COLLECTIBLE_EMOJIS[collectible.type] || '💎'}
                </span>
                <div
                  className="absolute -inset-1 rounded-full blur-sm -z-10"
                  style={{ background: theme.accentGlow }}
                />
              </div>
            )}
            {collectible && isCollected && !isGoal && (
              <span className="text-xs opacity-30 text-amber-300">✨</span>
            )}

            {/* Hero Character */}
            {isCharHere && (
              <div className={`
                absolute inset-0 flex items-center justify-center z-30 pointer-events-none
                ${isMoving ? 'animate-walk' : ''}
                ${isVictory ? 'animate-victory' : ''}
                ${isError ? 'animate-shake' : ''}
                ${!isMoving && !isVictory && !isError ? 'animate-idle' : ''}
              `}>
                <div
                  className="relative transition-transform duration-200"
                  style={{
                    transform: characterPos.facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)'
                  }}
                >
                  <span className="text-3xl filter drop-shadow-xl select-none">🧙‍♂️</span>
                  {/* Glowing magical aura */}
                  <div
                    className="absolute -inset-3 rounded-full opacity-60 blur-md -z-10 animate-pulse"
                    style={{ background: `radial-gradient(circle, ${theme.accent} 0%, transparent 70%)` }}
                  />
                  {/* Dust particles when running */}
                  {isMoving && (
                    <span className="absolute -bottom-1 -left-1 text-xs opacity-75 animate-ping">✨</span>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      }
      rows.push(
        <div key={y} className="flex gap-[6px]">
          {cols}
        </div>
      );
    }
    return rows;
  }, [
    level,
    gridWidth,
    gridHeight,
    tileSize,
    theme,
    characterPos,
    isMoving,
    isVictory,
    isError,
    collectedItems,
    clearedObstacles
  ]);

  const totalPixelWidth = padding * 2 + gridWidth * (tileSize + tileGap) - tileGap;
  const totalPixelHeight = padding * 2 + gridHeight * (tileSize + tileGap) - tileGap;

  const currentStep = characterPos?.stepIndex || (
    level.path && characterPos
      ? Math.max(0, level.path.findIndex(p => p.x === characterPos.x && p.y === characterPos.y))
      : 0
  );
  const totalSteps = level.path ? level.path.length - 1 : level.gridSize;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-void shadow-2xl flex flex-col h-full">
      {/* Terrain gradient background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${theme.bg} opacity-90`} />

      {/* Grid overlay */}
      <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />

      {/* Top HUD bar */}
      <div className="relative z-20 px-4 py-2.5 bg-black/40 border-b border-white/10 flex items-center justify-between backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="text-lg">{theme.emoji}</span>
          <div>
            <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span>{level.terrain.replace('-', ' ')}</span>
              <span className="text-white/40">·</span>
              <span className="text-emerald-400 font-mono">Winding Route</span>
            </div>
            <div className="text-[11px] text-white/50">
              Waypoint {currentStep} of {totalSteps}
            </div>
          </div>
        </div>

        {/* Boss Encounter Badge if applicable */}
        {level.difficulty === 'boss' && (
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/25 border border-red-500/40 text-red-300 animate-pulse text-xs font-bold tracking-wide shadow-lg shadow-red-950/50">
            <span className="text-sm">{level.id === 45 ? '👑' : '👾'}</span>
            <span>{level.id === 45 ? 'FINAL SHOWDOWN: VOID EMPEROR' : 'BOSS ENCOUNTER'}</span>
          </div>
        )}

        {/* Trail progress indicator */}
        <div className="flex items-center gap-3">
          <div className="w-28 h-2 bg-white/10 rounded-full overflow-hidden hidden sm:block">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, (currentStep / (totalSteps || 1)) * 100)}%`,
                background: `linear-gradient(90deg, ${theme.accent}, #ec4899)`
              }}
            />
          </div>
          <div className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-white/10 text-white/80 border border-white/10">
            {Math.round(Math.min(100, (currentStep / (totalSteps || 1)) * 100))}%
          </div>
        </div>
      </div>

      {/* Interactive Game Canvas / Scrollable World */}
      <div
        ref={worldRef}
        className="relative flex-1 p-4 overflow-auto scroll-smooth flex items-center justify-center"
        style={{ minHeight: '360px' }}
      >
        <div
          className="relative min-w-max"
          style={{ width: `${totalPixelWidth}px`, height: `${totalPixelHeight}px` }}
        >
          {/* SVG Connecting Path Trail */}
          {pathD && (
            <svg
              className="absolute inset-0 pointer-events-none z-0 overflow-visible"
              width={totalPixelWidth}
              height={totalPixelHeight}
            >
              {/* Outer soft neon ambient line */}
              <path
                d={pathD}
                fill="none"
                stroke={theme.accent}
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.2"
              />
              {/* Dashed animated guide line */}
              <path
                d={pathD}
                fill="none"
                stroke={theme.accent}
                strokeWidth="3.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.8"
              />
              {/* Completed / Visited trail highlight */}
              {visitedPathD && (
                <path
                  d={visitedPathD}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.9"
                />
              )}
            </svg>
          )}

          {/* Tiles Grid */}
          <div className="relative z-10 flex flex-col gap-[6px]">
            {gridRows}
          </div>
        </div>
      </div>
    </div>
  );
}
