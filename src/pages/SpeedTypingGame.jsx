import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Keyboard, Trophy, Zap, RotateCcw, ArrowRight, CheckCircle2, 
  Flame, Award, ArrowLeft, Code2, Sparkles, BookOpen
} from 'lucide-react';
import { useGame } from '../context/GameContext';

// ─────────────────────────────────────────────
//  JAVASCRIPT CODE SNIPPETS (15 Across 3 Tiers)
// ─────────────────────────────────────────────
export const SNIPPETS = [
  // ── BEGINNER (5 Snippets) ──
  {
    id: 'b1',
    difficulty: 'beginner',
    title: 'Variables & Console Output',
    code: 'const greeting = "Hello, world!";\nconsole.log(greeting);',
    explanation: 'Declares an immutable string variable and prints it to the browser console.'
  },
  {
    id: 'b2',
    difficulty: 'beginner',
    title: 'Basic Addition Function',
    code: 'function add(a, b) {\n  return a + b;\n}',
    explanation: 'Defines a named function taking two parameters and returning their sum.'
  },
  {
    id: 'b3',
    difficulty: 'beginner',
    title: 'Counter Increment',
    code: 'let count = 0;\ncount += 1;\nconsole.log(count);',
    explanation: 'Creates a mutable variable and increments its value using the addition assignment operator.'
  },
  {
    id: 'b4',
    difficulty: 'beginner',
    title: 'Arrow Function & Modulo',
    code: 'const isEven = (num) => {\n  return num % 2 === 0;\n};',
    explanation: 'Uses an arrow function and remainder operator (%) to check if a number is divisible by 2.'
  },
  {
    id: 'b5',
    difficulty: 'beginner',
    title: 'Template Literals',
    code: 'const score = 100;\nconst msg = `Score: ${score}pts`;\nconsole.log(msg);',
    explanation: 'Uses backticks and ${} interpolation to embed variables inside strings dynamically.'
  },

  // ── INTERMEDIATE (5 Snippets) ──
  {
    id: 'i1',
    difficulty: 'intermediate',
    title: 'Array Transformation (map)',
    code: 'const numbers = [1, 2, 3];\nconst doubled = numbers.map((n) => n * 2);',
    explanation: 'Returns a brand-new array with each element multiplied by 2 without mutating the original.'
  },
  {
    id: 'i2',
    difficulty: 'intermediate',
    title: 'Array Filtering (filter)',
    code: 'const numbers = [1, 2, 3, 4, 5];\nconst evens = numbers.filter((n) => n % 2 === 0);',
    explanation: 'Filters elements satisfying a truthy predicate condition into a new array.'
  },
  {
    id: 'i3',
    difficulty: 'intermediate',
    title: 'Array Accumulation (reduce)',
    code: 'const prices = [10, 20, 30];\nconst total = prices.reduce((sum, p) => sum + p, 0);',
    explanation: 'Aggregates an array into a single accumulated number starting with an initial value of 0.'
  },
  {
    id: 'i4',
    difficulty: 'intermediate',
    title: 'Object Definition & Properties',
    code: 'const user = {\n  name: "Alex",\n  role: "admin",\n  active: true\n};',
    explanation: 'Creates a JavaScript object holding key-value pairs representing entity properties.'
  },
  {
    id: 'i5',
    difficulty: 'intermediate',
    title: 'For...of Iteration Loop',
    code: 'const fruits = ["apple", "banana", "orange"];\nfor (const fruit of fruits) {\n  console.log(fruit);\n}',
    explanation: 'Iterates over values of an iterable array concisely with standard block scoping.'
  },

  // ── ADVANCED (5 Snippets) ──
  {
    id: 'a1',
    difficulty: 'advanced',
    title: 'Async / Await API Fetch',
    code: 'async function fetchUser(id) {\n  const res = await fetch(`/api/users/${id}`);\n  return await res.json();\n}',
    explanation: 'Handles asynchronous HTTP requests cleanly using modern promise-based async/await syntax.'
  },
  {
    id: 'a2',
    difficulty: 'advanced',
    title: 'Promise-based Timer Delay',
    code: 'const delay = (ms) => {\n  return new Promise((resolve) => setTimeout(resolve, ms));\n};',
    explanation: 'Wraps setTimeout in a Native Promise to enable sleep/delay timing with await.'
  },
  {
    id: 'a3',
    difficulty: 'advanced',
    title: 'ES6 Class with Constructor',
    code: 'class Player {\n  constructor(name) {\n    this.name = name;\n    this.score = 0;\n  }\n}',
    explanation: 'Defines an object-oriented class blueprint with an initialization constructor.'
  },
  {
    id: 'a4',
    difficulty: 'advanced',
    title: 'Destructuring & Rest Operator',
    code: 'const config = { host: "localhost", port: 8080, secure: true };\nconst { host, ...options } = config;',
    explanation: 'Extracts properties into variables while gathering the remainder into an object via rest.'
  },
  {
    id: 'a5',
    difficulty: 'advanced',
    title: 'Function Closures & State',
    code: 'function createCounter() {\n  let count = 0;\n  return () => ++count;\n}',
    explanation: 'Leverages lexical scope to encapsulate private mutable state accessible only to the inner function.'
  }
];

// Helper to safely access localStorage
const storageHelper = {
  get: (key, fallback) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  },
  set: (key, val) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore quota errors
    }
  }
};

export default function SpeedTypingGame() {
  const navigate = useNavigate();
  const { dispatch: gameDispatch } = useGame();

  // Difficulty & Snippet State
  const [difficulty, setDifficulty] = useState('beginner');
  const [currentSnippet, setCurrentSnippet] = useState(null);
  const lastIndexRef = useRef(-1);

  // Typing Game Engine State
  const [typedIndex, setTypedIndex] = useState(0);
  const [hasMistake, setHasMistake] = useState(false);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Timer & HUD
  const [timerStarted, setTimerStarted] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const timerIntervalRef = useRef(null);
  const startTimeRef = useRef(null);

  // Gamification & Meta
  const [streak, setStreak] = useState(() => storageHelper.get('speed_typing_streak', 0));
  const [pbMap, setPbMap] = useState(() => ({
    beginner: storageHelper.get('speed_typing_pb_beginner', null),
    intermediate: storageHelper.get('speed_typing_pb_intermediate', null),
    advanced: storageHelper.get('speed_typing_pb_advanced', null),
  }));

  // Results Modal State
  const [resultsModal, setResultsModal] = useState(null);

  // Hidden Input & Window Ref
  const editorRef = useRef(null);
  const hiddenInputRef = useRef(null);

  // Select next snippet without immediate duplicate
  const pickSnippet = useCallback((diff) => {
    const list = SNIPPETS.filter(s => s.difficulty === diff);
    if (list.length === 0) return null;
    if (list.length === 1) return list[0];

    let nextIdx;
    do {
      nextIdx = Math.floor(Math.random() * list.length);
    } while (nextIdx === lastIndexRef.current && list.length > 1);

    lastIndexRef.current = nextIdx;
    return list[nextIdx];
  }, []);

  // Initialize a snippet
  const startSnippet = useCallback((snippet) => {
    if (!snippet) return;
    setCurrentSnippet(snippet);
    setTypedIndex(0);
    setHasMistake(false);
    setTotalKeystrokes(0);
    setTotalMistakes(0);
    setIsCompleted(false);
    setTimerStarted(false);
    setElapsedMs(0);
    setResultsModal(null);

    clearInterval(timerIntervalRef.current);
    startTimeRef.current = null;

    setTimeout(() => {
      hiddenInputRef.current?.focus();
    }, 50);
  }, []);

  // Change difficulty
  const handleDifficultyChange = (newDiff) => {
    setDifficulty(newDiff);
    const snip = pickSnippet(newDiff);
    startSnippet(snip);
  };

  // Initial load
  useEffect(() => {
    const snip = pickSnippet('beginner');
    startSnippet(snip);
    return () => clearInterval(timerIntervalRef.current);
  }, [pickSnippet, startSnippet]);

  // Live Timer
  useEffect(() => {
    if (timerStarted && !isCompleted) {
      startTimeRef.current = performance.now() - elapsedMs;
      timerIntervalRef.current = setInterval(() => {
        setElapsedMs(performance.now() - startTimeRef.current);
      }, 80);
    } else {
      clearInterval(timerIntervalRef.current);
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [timerStarted, isCompleted]);

  // Real-time metrics
  const elapsedSec = elapsedMs / 1000;
  const elapsedMin = elapsedSec / 60;
  const liveWpm = elapsedMin > 0.01 
    ? Math.max(0, Math.round((typedIndex / 5) / elapsedMin))
    : 0;
  const liveAccuracy = totalKeystrokes > 0
    ? Math.max(0, Math.round(((totalKeystrokes - totalMistakes) / totalKeystrokes) * 100))
    : 100;

  // Complete Snippet Handler
  const finishSnippet = useCallback(() => {
    setIsCompleted(true);
    clearInterval(timerIntervalRef.current);

    const finalSec = Math.max(0.2, elapsedMs / 1000);
    const finalMin = finalSec / 60;
    const words = (currentSnippet?.code?.length || 0) / 5;
    const finalWpm = Math.round(words / finalMin);
    const finalAccuracy = totalKeystrokes > 0
      ? Math.max(0, Math.round(((totalKeystrokes - totalMistakes) / totalKeystrokes) * 100))
      : 100;

    // Check personal best
    const currentPb = pbMap[difficulty];
    let isNewPb = false;
    if (!currentPb || finalWpm > currentPb.wpm) {
      isNewPb = true;
      const newPb = { wpm: finalWpm, acc: finalAccuracy, date: new Date().toLocaleDateString() };
      setPbMap(prev => {
        const next = { ...prev, [difficulty]: newPb };
        storageHelper.set(`speed_typing_pb_${difficulty}`, newPb);
        return next;
      });
    }

    // Streak logic (>= 90% accuracy)
    let newStreak = streak;
    if (finalAccuracy >= 90) {
      newStreak = streak + 1;
    } else {
      newStreak = 0;
    }
    setStreak(newStreak);
    storageHelper.set('speed_typing_streak', newStreak);

    // XP calculation
    const baseXP = difficulty === 'beginner' ? 50 : (difficulty === 'intermediate' ? 100 : 150);
    const xpBreakdown = [{ label: `Base completion (${difficulty})`, xp: baseXP }];
    let earnedXP = baseXP;

    if (finalAccuracy === 100) {
      earnedXP += 50;
      xpBreakdown.push({ label: 'Flawless 100% Accuracy Bonus', xp: 50 });
    } else if (finalAccuracy >= 95) {
      earnedXP += 25;
      xpBreakdown.push({ label: 'Precision 95%+ Accuracy Bonus', xp: 25 });
    }

    if (isNewPb) {
      earnedXP += 50;
      xpBreakdown.push({ label: 'Personal Best Record Bonus', xp: 50 });
    }

    if (newStreak > 1) {
      const streakBonus = Math.min(100, newStreak * 10);
      earnedXP += streakBonus;
      xpBreakdown.push({ label: `${newStreak}x Streak Bonus`, xp: streakBonus });
    }

    // Award XP to global site profile
    gameDispatch({ type: 'ADD_XP', payload: earnedXP });

    setResultsModal({
      wpm: finalWpm,
      accuracy: finalAccuracy,
      timeSec: finalSec.toFixed(1),
      mistakes: totalMistakes,
      isNewPb,
      earnedXP,
      xpBreakdown,
      title: currentSnippet.title,
      explanation: currentSnippet.explanation
    });
  }, [elapsedMs, currentSnippet, totalKeystrokes, totalMistakes, pbMap, difficulty, streak, gameDispatch]);

  // Input Engine
  const processKey = useCallback((key) => {
    if (isCompleted || !currentSnippet) return;

    // Start timer on first keystroke
    if (!timerStarted) {
      setTimerStarted(true);
    }

    // If there is an unfixed mistake, player must press Backspace
    if (hasMistake) {
      if (key === 'Backspace') {
        setHasMistake(false);
      } else {
        setTotalMistakes(m => m + 1);
        setTotalKeystrokes(k => k + 1);
      }
      return;
    }

    if (key === 'Backspace') {
      return;
    }

    setTotalKeystrokes(k => k + 1);

    const targetCode = currentSnippet.code;

    // Code-specific Tab key: if upcoming chars are 2 spaces, auto-type both
    if (key === 'Tab') {
      if (targetCode.startsWith('  ', typedIndex)) {
        const nextIdx = typedIndex + 2;
        setTypedIndex(nextIdx);
        if (nextIdx >= targetCode.length) finishSnippet();
        return;
      } else if (targetCode[typedIndex] === ' ') {
        const nextIdx = typedIndex + 1;
        setTypedIndex(nextIdx);
        if (nextIdx >= targetCode.length) finishSnippet();
        return;
      } else {
        setHasMistake(true);
        setTotalMistakes(m => m + 1);
        return;
      }
    }

    const expected = targetCode[typedIndex];

    if (key === expected) {
      const nextIdx = typedIndex + 1;
      setTypedIndex(nextIdx);
      if (nextIdx >= targetCode.length) {
        finishSnippet();
      }
    } else {
      setHasMistake(true);
      setTotalMistakes(m => m + 1);
    }
  }, [isCompleted, currentSnippet, timerStarted, hasMistake, typedIndex, finishSnippet]);

  // Global key listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Esc restarts snippet
      if (e.key === 'Escape') {
        e.preventDefault();
        startSnippet(currentSnippet);
        return;
      }

      // Enter advances if modal is open
      if (resultsModal && e.key === 'Enter') {
        e.preventDefault();
        const next = pickSnippet(difficulty);
        startSnippet(next);
        return;
      }

      if (resultsModal) return;

      if (['Control', 'Alt', 'Meta', 'Shift', 'CapsLock'].includes(e.key)) return;

      if (e.key === 'Tab') {
        e.preventDefault();
        processKey('Tab');
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        processKey('Backspace');
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        processKey('\n');
        return;
      }

      if (e.key.length === 1) {
        e.preventDefault();
        processKey(e.key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSnippet, resultsModal, startSnippet, pickSnippet, difficulty, processKey]);

  const targetCode = currentSnippet?.code || '';
  const lines = targetCode.split('\n');

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 max-w-5xl mx-auto flex flex-col gap-6 select-none">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <button 
            onClick={() => navigate('/')} 
            className="text-xs text-white/50 hover:text-white flex items-center gap-1.5 mb-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Portal
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <span className="p-2 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-900/30 text-white">
              <Keyboard className="w-6 h-6" />
            </span>
            <span className="gradient-text">Speed Typing</span> for Code
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              JS Edition
            </span>
          </h1>
        </div>

        {/* Global Streak & XP Badges */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 font-mono text-sm">
            <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>Streak: <strong>{streak}×</strong></span>
          </div>
        </div>
      </div>

      {/* Difficulty Selector & Personal Best */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center p-1 rounded-xl bg-white/5 border border-white/10 gap-1">
          {['beginner', 'intermediate', 'advanced'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => handleDifficultyChange(lvl)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all cursor-pointer ${
                difficulty === lvl
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="text-sm font-mono text-white/60">
          Personal Best (<span className="capitalize text-white/80">{difficulty}</span>):{' '}
          <strong className="text-cyan-300">
            {pbMap[difficulty] ? `${pbMap[difficulty].wpm} WPM (${pbMap[difficulty].acc}%)` : '-- WPM'}
          </strong>
        </div>
      </div>

      {/* Live HUD Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col">
          <span className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Live Speed</span>
          <span className="text-2xl font-bold font-mono text-cyan-400 mt-1">{liveWpm} <span className="text-xs text-white/40">WPM</span></span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col">
          <span className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Accuracy</span>
          <span className={`text-2xl font-bold font-mono mt-1 ${liveAccuracy >= 95 ? 'text-emerald-400' : 'text-amber-300'}`}>
            {liveAccuracy}%
          </span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col">
          <span className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Elapsed Time</span>
          <span className="text-2xl font-bold font-mono text-white/90 mt-1">{elapsedSec.toFixed(1)}s</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col">
          <span className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Mistakes</span>
          <span className={`text-2xl font-bold font-mono mt-1 ${totalMistakes > 0 ? 'text-rose-400' : 'text-white/50'}`}>
            {totalMistakes}
          </span>
        </div>
      </div>

      {/* Code Editor Window */}
      <div 
        ref={editorRef}
        onClick={() => hiddenInputRef.current?.focus()}
        className="rounded-2xl bg-[#0c101d] border border-white/15 shadow-2xl overflow-hidden flex flex-col cursor-text relative transition-transform"
      >
        {/* Editor Titlebar */}
        <div className="bg-[#13192c] px-4 py-3 border-b border-white/10 flex items-center justify-between text-xs text-white/50">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block"></span>
            <span className="ml-2 font-mono text-white/70 font-semibold">{currentSnippet?.title || 'snippet.js'}</span>
          </div>
          <div className="flex items-center gap-2 font-mono">
            <span className="hidden sm:inline text-white/40">Press</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white/80 border border-white/20">Esc</kbd>
            <span className="hidden sm:inline text-white/40">to restart</span>
          </div>
        </div>

        {/* Code Content Area */}
        <div className="p-6 flex font-mono text-base sm:text-lg leading-relaxed overflow-x-auto min-h-[190px]">
          {/* Line Numbers */}
          <div className="text-white/20 select-none pr-4 text-right border-r border-white/10 mr-4 font-mono">
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>

          {/* Code Characters */}
          <div className="flex-1 whitespace-pre outline-none">
            {targetCode.split('').map((char, i) => {
              const isTyped = i < typedIndex;
              const isCurrent = i === typedIndex;

              let charStyle = 'text-white/35'; // untyped
              if (isTyped) {
                charStyle = 'text-emerald-400 font-semibold'; // correct
              } else if (isCurrent && hasMistake) {
                charStyle = 'text-rose-400 bg-rose-500/25 underline decoration-wavy decoration-rose-400'; // error
              }

              return (
                <span 
                  key={i} 
                  className={`relative ${charStyle} ${isCurrent ? 'bg-cyan-500/20 border-b-2 border-cyan-400' : ''}`}
                >
                  {char === '\n' ? (
                    <span className="text-white/20 text-xs ml-0.5 select-none font-sans">↵{'\n'}</span>
                  ) : char}
                </span>
              );
            })}
          </div>
        </div>

        {/* Mistake Alert Banner */}
        <div className={`px-4 py-2 bg-rose-950/70 border-t border-rose-500/30 text-rose-300 text-xs font-mono flex items-center justify-between transition-opacity ${
          hasMistake ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}>
          <span>⚠️ Character mismatch! Press <kbd className="px-1.5 py-0.5 rounded bg-rose-900 border border-rose-700 text-white">Backspace</kbd> to fix it.</span>
          <span className="text-[11px] text-rose-400">Mistakes must be corrected</span>
        </div>

        {/* Hidden Mobile Input Handler */}
        <input 
          ref={hiddenInputRef}
          type="text"
          className="absolute -left-[9999px] -top-[9999px] opacity-0 w-1 h-1"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck="false"
          onChange={(e) => {
            const val = e.target.value;
            if (!val) return;
            const lastChar = val[val.length - 1];
            e.target.value = '';
            processKey(lastChar);
          }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between text-xs text-white/40 font-mono">
        <span>💡 Tip: Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white/70">Tab</kbd> to auto-indent spaces.</span>
        <span>Physical keyboard recommended for code accuracy.</span>
      </div>

      {/* Results Modal */}
      <AnimatePresence>
        {resultsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-[#141b2d] border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-5 text-white"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    Snippet Complete! ⚡
                    {resultsModal.isNewPb && (
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono uppercase font-bold animate-pulse">
                        New Record!
                      </span>
                    )}
                  </h2>
                  <p className="text-sm text-white/50 mt-0.5">{resultsModal.title}</p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-4 gap-2.5 p-3 rounded-2xl bg-black/40 border border-white/10 text-center font-mono">
                <div className="p-2">
                  <div className="text-[10px] text-white/40 uppercase">Speed</div>
                  <div className="text-xl font-bold text-cyan-400 mt-0.5">{resultsModal.wpm} <span className="text-[10px] text-white/40">WPM</span></div>
                </div>
                <div className="p-2">
                  <div className="text-[10px] text-white/40 uppercase">Accuracy</div>
                  <div className="text-xl font-bold text-emerald-400 mt-0.5">{resultsModal.accuracy}%</div>
                </div>
                <div className="p-2">
                  <div className="text-[10px] text-white/40 uppercase">Time</div>
                  <div className="text-xl font-bold text-white/90 mt-0.5">{resultsModal.timeSec}s</div>
                </div>
                <div className="p-2">
                  <div className="text-[10px] text-white/40 uppercase">Mistakes</div>
                  <div className="text-xl font-bold text-rose-400 mt-0.5">{resultsModal.mistakes}</div>
                </div>
              </div>

              {/* XP Breakdown Card */}
              <div className="p-3.5 rounded-2xl bg-amber-500/5 border border-amber-500/20">
                <div className="flex justify-between items-center text-sm font-bold text-amber-300 font-mono mb-2">
                  <span>XP Awarded</span>
                  <span className="text-base text-amber-400">+{resultsModal.earnedXP} XP</span>
                </div>
                <ul className="text-xs font-mono text-white/70 space-y-1">
                  {resultsModal.xpBreakdown.map((item, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>• {item.label}</span>
                      <span className="text-amber-300/80 font-bold">+{item.xp} XP</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Snippet Lesson Card */}
              <div className="p-3.5 rounded-2xl bg-white/5 border-l-4 border-cyan-400 border border-white/10">
                <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 font-mono mb-1">
                  JavaScript Concept
                </div>
                <div className="text-sm text-white/80 leading-relaxed">
                  {resultsModal.explanation}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  onClick={() => {
                    const next = pickSnippet(difficulty);
                    startSnippet(next);
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-cyan-900/30 cursor-pointer"
                >
                  Next Snippet <kbd className="text-xs px-1.5 py-0.5 bg-white/20 rounded font-mono">Enter</kbd>
                </button>
                <button
                  onClick={() => startSnippet(currentSnippet)}
                  className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white/80 font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer border border-white/10"
                >
                  <RotateCcw className="w-4 h-4" /> Retry
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

