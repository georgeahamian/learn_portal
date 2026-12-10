import { useState, useCallback, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { LEVELS, TERRAIN_THEMES } from '../data/levels';
import GameWorld from '../components/GameWorld';
import CodeEditor from '../components/CodeEditor';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronRight, BookOpen, Zap, Star } from 'lucide-react';
import Confetti from 'react-confetti';

export default function GamePage() {
  const { levelIndex } = useParams();
  const navigate = useNavigate();
  const { state, dispatch } = useGame();
  const idx = parseInt(levelIndex);
  const level = LEVELS[idx];

  // Game state
  const [characterPos, setCharacterPos] = useState(
    level ? { ...level.startPos, facing: 'right', stepIndex: 0 } : { x: 0, y: 0, facing: 'right', stepIndex: 0 }
  );
  const [isMoving, setIsMoving] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [collectedItems, setCollectedItems] = useState([]);
  const [clearedObstacles, setClearedObstacles] = useState([]);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showStory, setShowStory] = useState(true);

  const moveTimeoutRef = useRef(null);

  // Redirect if invalid level
  useEffect(() => {
    if (!level) navigate('/play');
  }, [level, navigate]);

  // Sync state whenever level changes
  useEffect(() => {
    if (level) {
      setCharacterPos({ ...level.startPos, facing: 'right', stepIndex: 0 });
      setCollectedItems([]);
      setClearedObstacles([]);
      setIsVictory(false);
      setIsError(false);
      setFeedback(null);
    }
  }, [level]);

  // Clean up timeouts on unmount
  useEffect(() => {
    return () => {
      if (moveTimeoutRef.current) clearTimeout(moveTimeoutRef.current);
    };
  }, []);

  const animateMovement = useCallback((steps, callback) => {
    if (steps <= 0) {
      callback?.();
      return;
    }

    setIsMoving(true);
    let currentStep = 0;
    const path = level?.path;

    const moveStep = () => {
      if (currentStep >= steps) {
        setIsMoving(false);
        callback?.();
        return;
      }

      currentStep++;

      let nextPos = null;
      if (path && path[currentStep]) {
        const pt = path[currentStep];
        const prevPt = path[currentStep - 1] || level.startPos;
        const facing = pt.x < prevPt.x ? 'left' : 'right';
        nextPos = { x: pt.x, y: pt.y, facing, stepIndex: currentStep };
      } else {
        // Fallback
        setCharacterPos(prev => {
          const newX = Math.min(prev.x + 1, (level?.gridSize || 10) - 1);
          return { ...prev, x: newX, facing: 'right', stepIndex: currentStep };
        });
      }

      if (nextPos) {
        setCharacterPos(nextPos);

        // Check collectibles
        const collectible = level?.collectibles?.find(
          c => c.x === nextPos.x && c.y === nextPos.y
        );
        if (collectible && !collectedItems.some(ci => ci.x === nextPos.x && ci.y === nextPos.y)) {
          setCollectedItems(prev => [...prev, { x: nextPos.x, y: nextPos.y }]);
        }
      }

      moveTimeoutRef.current = setTimeout(moveStep, 320);
    };

    moveStep();
  }, [level, collectedItems]);

  const handleRunCode = useCallback((code) => {
    if (!level) return;

    setIsRunning(true);
    setFeedback(null);
    setIsError(false);
    setIsVictory(false);

    // Reset position to path start
    setCharacterPos({ ...level.startPos, facing: 'right', stepIndex: 0 });
    setCollectedItems([]);
    setClearedObstacles([]);

    // Small delay for visual feedback of reset
    setTimeout(() => {
      const result = level.validateCode(code);

      if (result.success) {
        // Clear obstacles if applicable
        setClearedObstacles((level.obstacles || []).map(o => ({ x: o.x, y: o.y })));

        // Animate movement
        animateMovement(result.steps, () => {
          setIsVictory(true);
          setFeedback(result);
          setIsRunning(false);
          setShowConfetti(true);
          setShowVictoryModal(true);

          // Complete level in state
          dispatch({ type: 'COMPLETE_LEVEL', payload: level.id });

          // Hide confetti after a while
          setTimeout(() => setShowConfetti(false), 6000);
        });
      } else {
        // Partial movement or error
        if (result.steps > 0) {
          animateMovement(result.steps, () => {
            setIsError(true);
            setFeedback(result);
            setIsRunning(false);
            setTimeout(() => setIsError(false), 600);
          });
        } else {
          setIsError(true);
          setFeedback(result);
          setIsRunning(false);
          setTimeout(() => setIsError(false), 600);
        }
      }
    }, 400);
  }, [level, animateMovement, dispatch]);

  const handleReset = useCallback(() => {
    if (!level) return;
    setCharacterPos({ ...level.startPos, facing: 'right', stepIndex: 0 });
    setIsMoving(false);
    setIsVictory(false);
    setIsError(false);
    setFeedback(null);
    setCollectedItems([]);
    setClearedObstacles([]);
    if (moveTimeoutRef.current) clearTimeout(moveTimeoutRef.current);
  }, [level]);

  const handleUseHint = useCallback((hintIndex) => {
    if (!level) return;
    dispatch({ type: 'USE_HINT', payload: { levelId: level.id, hintIndex } });
  }, [level, dispatch]);

  const handleNextLevel = useCallback(() => {
    setShowVictoryModal(false);
    const nextIdx = idx + 1;
    if (nextIdx < LEVELS.length) {
      navigate(`/play/level/${nextIdx}`);
      const nextLevel = LEVELS[nextIdx];
      setCharacterPos({ ...nextLevel.startPos, facing: 'right', stepIndex: 0 });
      setIsVictory(false);
      setFeedback(null);
      setCollectedItems([]);
      setClearedObstacles([]);
    } else {
      navigate('/play');
    }
  }, [idx, navigate]);

  if (!level) return null;

  const hintsUsed = state.hintsUsed[level.id] || [];
  const isCompleted = state.completedLevels.includes(level.id);

  return (
    <div className="min-h-screen pt-20 pb-4 px-3 sm:px-6 xl:px-8 2xl:px-12 relative">
      {/* Confetti */}
      {showConfetti && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={300}
          colors={['#a855f7', '#06b6d4', '#ec4899', '#10b981', '#eab308']}
        />
      )}

      {/* Story intro modal */}
      <AnimatePresence>
        {showStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass p-8 rounded-3xl max-w-lg w-full mx-4 text-center"
            >
              <div className="text-5xl mb-4">
                {level.id === 45 ? '👑' : (TERRAIN_THEMES[level.terrain]?.emoji || '🎮')}
              </div>
              {level.id === 45 && (
                <div className="mb-2 text-xs font-mono font-black tracking-widest text-red-400 uppercase animate-pulse">
                  ⚡ FINAL SHOWDOWN · MULTIVERSE AT STAKE ⚡
                </div>
              )}
              <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium mb-4 ${
                level.difficulty === 'boss'
                  ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                  : level.difficulty === 'advanced'
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    : level.difficulty === 'intermediate'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              }`}>
                {level.id === 45 ? 'FINAL BOSS' : `Level ${level.id} · ${level.difficulty}`}
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">{level.title}</h2>
              <p className="text-white/40 text-sm mb-4">{level.subtitle}</p>
              <p className="text-white/60 mb-6 italic leading-relaxed">
                📖 {level.story}
              </p>
              <p className="text-sm text-white/50 mb-6">{level.description}</p>
              <button
                onClick={() => setShowStory(false)}
                className={`neon-btn inline-flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-lg hover:scale-105 active:scale-95 transition-all cursor-pointer ${
                  level.id === 45
                    ? 'bg-gradient-to-r from-red-600 via-purple-600 to-pink-600 text-white shadow-xl shadow-red-950/60'
                    : 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white'
                }`}
              >
                {level.id === 45 ? 'Begin Final Battle!' : "Let's Code!"} <ChevronRight className="w-5 h-5" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Victory modal */}
      <AnimatePresence>
        {showVictoryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className={`glass p-8 rounded-3xl max-w-md w-full mx-4 text-center ${
                level.id === 45 ? 'border-amber-400/60 shadow-2xl shadow-purple-900/50' : ''
              }`}
            >
              <div className="text-6xl mb-4 animate-bounce">
                {level.id === 45 ? '👑' : '🏆'}
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">
                {level.id === 45 ? 'GRANDMASTER VICTORY!' : 'Level Complete!'}
              </h2>
              {level.id === 45 && (
                <div className="mb-4 inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40">
                  🎉 ALL 45 LEVELS CONQUERED! 🎉
                </div>
              )}
              <p className="text-white/60 mb-6 text-sm leading-relaxed">{feedback?.message}</p>

              <div className="flex items-center justify-center gap-6 mb-8">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-400" />
                  <span className="text-xl font-bold text-yellow-300">+{level.xpReward} XP</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400" />
                  <span className="text-lg font-bold text-amber-300">
                    {collectedItems.length} collected
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => { setShowVictoryModal(false); navigate('/play'); }}
                  className="flex-1 px-6 py-3 rounded-xl glass text-white/80 font-semibold hover:bg-white/10 transition-all cursor-pointer"
                >
                  Quest Map
                </button>
                {idx + 1 < LEVELS.length ? (
                  <button
                    onClick={handleNextLevel}
                    className="flex-1 neon-btn flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-bold hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  >
                    Next Level <ChevronRight className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    onClick={() => { setShowVictoryModal(false); navigate('/play'); }}
                    className="flex-1 neon-btn flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white font-bold hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-lg shadow-amber-500/30"
                  >
                    Hall of Fame 👑
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header bar */}
      <div className="relative z-10 max-w-[1720px] mx-auto mb-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/play')}
            className="flex items-center gap-2 text-white/50 hover:text-white transition-all cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Quest Map</span>
          </button>

          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-white">
              <span className="text-white/40 mr-2">L{level.id}</span>
              {level.title}
            </h2>
            {isCompleted && (
              <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                ✓ Completed
              </span>
            )}
          </div>

          <button
            onClick={() => setShowStory(true)}
            className="flex items-center gap-2 text-white/50 hover:text-white transition-all cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span className="text-sm">Story</span>
          </button>
        </div>
      </div>

      {/* Main game area */}
      <div className="relative z-10 max-w-[1720px] mx-auto">
        <div className="grid lg:grid-cols-2 gap-5 h-[calc(100vh-130px)]">
          {/* Left: Code Editor */}
          <div className="glass rounded-2xl overflow-hidden flex flex-col min-h-[400px]">
            <CodeEditor
              level={level}
              onRunCode={handleRunCode}
              onReset={handleReset}
              hintsUsed={hintsUsed}
              onUseHint={handleUseHint}
              isRunning={isRunning}
              feedback={feedback}
            />
          </div>

          {/* Right: Game World + Info */}
          <div className="flex flex-col gap-4 min-h-[400px]">
            {/* Game world */}
            <div className="flex-1">
              <GameWorld
                level={level}
                characterPos={characterPos}
                isMoving={isMoving}
                isVictory={isVictory}
                isError={isError}
                collectedItems={collectedItems}
                clearedObstacles={clearedObstacles}
              />
            </div>

            {/* Info panel */}
            <div className="glass rounded-2xl p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-cyan-600 flex items-center justify-center text-lg shrink-0">
                  📖
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-white mb-1">{level.subtitle}</h4>
                  <p className="text-sm text-white/50 leading-relaxed">{level.description}</p>
                </div>
                <div className="flex items-center gap-1 text-yellow-400/60 shrink-0">
                  <Zap className="w-4 h-4" />
                  <span className="text-sm font-semibold">{level.xpReward} XP</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
