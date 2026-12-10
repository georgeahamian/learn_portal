import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, RotateCcw, ChevronRight, Trophy, Zap, Heart, Timer, 
  Maximize2, Minimize2, Code2, BookOpen, CheckCircle2, XCircle, 
  Sparkles, Terminal as TerminalIcon, Lightbulb, Target, Copy, Check, HelpCircle, Play
} from 'lucide-react';
import { useGame } from '../context/GameContext'; 

// ─────────────────────────────────────────────
//  JAVASCRIPT PARKOUR CURRICULUM & LEVEL DEFS
// ─────────────────────────────────────────────
const TILE = 40; // px per grid unit

function mkPlat(x, y, w, color = '#6d28d9') {
  return { x: x * TILE, y: y * TILE, w: w * TILE, h: TILE * 0.55, color };
}

function mkSpike(x, y) {
  return { x: x * TILE + TILE * 0.15, y: y * TILE - TILE * 0.45, w: TILE * 0.7, h: TILE * 0.45, type: 'spike' };
}

function mkCoin(x, y, symbol = '{ }', color = '#38bdf8') {
  return { 
    x: x * TILE + TILE * 0.35, 
    y: y * TILE - TILE * 0.7, 
    r: TILE * 0.36, 
    symbol, 
    color, 
    collected: false 
  };
}

function mkPortal(x, y) {
  return { x: x * TILE + TILE * 0.1, y: y * TILE - TILE * 1.4, w: TILE * 0.8, h: TILE * 1.4 };
}

function mkMovingPlat(x, y, w, rangeX, speed, color = '#0e7490') {
  return {
    x: x * TILE, y: y * TILE, w: w * TILE, h: TILE * 0.55, color,
    moving: true, startX: x * TILE, rangeX: rangeX * TILE, speed, dir: 1,
  };
}

function mkFallingPlat(x, y, w, color = '#b45309') {
  return {
    x: x * TILE, y: y * TILE, w: w * TILE, h: TILE * 0.55, color,
    falling: true, triggered: false, fallSpeed: 0, originalY: y * TILE,
  };
}

const LEVEL_DEFS = [
  {
    id: 1,
    name: 'Variables & Constants',
    topic: 'let vs const',
    lesson: {
      summary: 'Variables store data in memory. Use "let" when values need to change, and "const" for constant values that should never be reassigned.',
      code: `let speed = 40;     // can be reassigned\nspeed = 60;        // valid update!\n\nconst gravity = 9.8; // permanent constant\n// gravity = 10;    // Error: Assignment to constant`,
    },
    challenge: {
      prompt: 'Declare a variable that CAN change. Type: let speed = 60;',
      hint: 'Use "let" for values that change, "const" for permanent ones.',
      commands: ['let speed = 60;', 'let speed=60;', 'let speed = 60', 'let speed=60', 'let speed= 60', 'let speed =60'],
      successMsg: '✅ Correct! "let" allows reassignment. Runner online!',
      explanation: '"let" declares a mutable variable. Unlike "const", it can be reassigned later.',
    },
    theme: { sky: ['#0f0c29', '#302b63'], ground: '#4c1d95' },
    gravity: 0.45, startX: 1, startY: 11,
    platforms: [mkPlat(0, 11, 4), mkPlat(5, 10, 3), mkPlat(9, 8, 3), mkPlat(13, 7, 4)],
    coins: [mkCoin(6, 10, 'let', '#38bdf8'), mkCoin(10, 8, 'const', '#a855f7'), mkCoin(14, 7, 'val', '#34d399')],
    spikes: [],
    portal: mkPortal(16, 7),
    tips: ['Collect syntax tokens: "let" & "const"', 'Reach the exit portal to conquer the level!'],
  },
  {
    id: 2,
    name: 'Data Types & typeof',
    topic: 'Primitive vs Object Types',
    lesson: {
      summary: 'JavaScript has 7 primitive types (number, string, boolean, undefined, null, symbol, bigint) and objects (including arrays). Use "typeof" to inspect types.',
      code: `typeof 42;          // "number"\ntypeof "Parkour";   // "string"\ntypeof true;        // "boolean"\ntypeof [1, 2, 3];   // "object" (Arrays are objects!)`,
    },
    challenge: {
      prompt: 'Check the type of an array. Type: typeof []',
      hint: 'Arrays in JS are actually objects under the hood!',
      commands: ['typeof []', 'typeof([])', 'typeof([])', 'typeof []', 'typeof([]);', 'typeof [];'],
      successMsg: '✅ Returns "object"! Arrays are objects in JS. Runner online!',
      explanation: 'typeof [] returns "object" — arrays ARE objects in JavaScript. Use Array.isArray() to specifically check for arrays.',
    },
    theme: { sky: ['#1a1a2e', '#16213e'], ground: '#1e3a5f' },
    gravity: 0.47, startX: 1, startY: 11,
    platforms: [mkPlat(0, 11, 3), mkPlat(4, 10, 2), mkPlat(7, 9, 2), mkPlat(10, 8, 2), mkPlat(13, 7, 3)],
    coins: [mkCoin(5, 10, 'typeof', '#38bdf8'), mkCoin(8, 9, 'bool', '#f59e0b'), mkCoin(14, 7, 'null', '#ec4899')],
    spikes: [mkSpike(4, 11)],
    portal: mkPortal(15, 7),
    tips: ['Dodge red spikes!', 'Arrays are objects under the hood!'],
  },
  {
    id: 3,
    name: 'Strict Equality ===',
    topic: '=== vs == Type Coercion',
    lesson: {
      summary: 'Strict equality (===) checks both value AND type without coercion. The loose operator (==) converts types automatically, causing sneaky bugs.',
      code: `5 == "5";   // true (string coerced to number!)\n5 === "5";  // false (number !== string)\n\n0 == false;  // true\n0 === false; // false`,
    },
    challenge: {
      prompt: 'Use STRICT equality to compare 5 and "5". Type: 5 === "5"',
      hint: '=== checks both value AND type — no coercion!',
      commands: ['5 === "5"', "5 === '5'", '5==="5"', "5==='5'", '5 === "5";', "5 === '5';"],
      successMsg: '✅ Returns false! Different types mean strict equality fails. Runner online!',
      explanation: '5 === "5" is false because number 5 and string "5" are different types. Strict equality never coerces types.',
    },
    theme: { sky: ['#0a0a1a', '#0d3b8e'], ground: '#1e3a5f' },
    gravity: 0.44, startX: 1, startY: 11,
    platforms: [mkPlat(0, 11, 2), mkPlat(3, 10, 1), mkPlat(5, 9, 2), mkPlat(8, 7, 1), mkPlat(10, 6, 2), mkPlat(13, 5, 4)],
    coins: [mkCoin(5, 9, '===', '#38bdf8'), mkCoin(10, 6, '!==', '#f43f5e'), mkCoin(14, 5, '==', '#a855f7'), mkCoin(15, 5, 'true', '#10b981')],
    spikes: [mkSpike(3, 11), mkSpike(8, 8)],
    portal: mkPortal(16, 5),
    tips: ['Always prefer === over ==', 'Time your jump momentum on single tiles'],
  },
  {
    id: 4,
    name: 'Ternary Operator',
    topic: 'condition ? true : false',
    lesson: {
      summary: 'The ternary operator is an elegant one-line conditional expression. If the condition is truthy, it evaluates branch 1; otherwise, branch 2.',
      code: `const score = 1500;\nconst rank = score >= 1000 ? "Gold" : "Bronze";\nconsole.log(rank); // "Gold"`,
    },
    challenge: {
      prompt: 'Write a ternary that returns "Fast" if speed > 50. Type: speed > 50 ? "Fast" : "Slow"',
      hint: 'Format: condition ? valueIfTrue : valueIfFalse',
      commands: ['speed > 50 ? "Fast" : "Slow"', "speed > 50 ? 'Fast' : 'Slow'", 'speed>50?"Fast":"Slow"', "speed>50?'Fast':'Slow'"],
      successMsg: '✅ Ternary mastered! Evaluates to "Fast". Runner online!',
      explanation: 'The ternary operator is a compact if/else. condition ? trueVal : falseVal returns the first value when condition is truthy.',
    },
    theme: { sky: ['#0d0d1a', '#1a0533'], ground: '#2d1b69' },
    gravity: 0.46, startX: 1, startY: 11,
    platforms: [mkPlat(0, 11, 3), mkMovingPlat(4, 10, 2, 3, 1.2), mkMovingPlat(9, 8, 2, 2, 1.6, '#065f46'), mkPlat(14, 7, 3)],
    coins: [mkCoin(5, 10, '?', '#f59e0b'), mkCoin(10, 8, ':', '#ec4899'), mkCoin(15, 7, 'if', '#38bdf8')],
    spikes: [mkSpike(7, 12)],
    portal: mkPortal(16, 7),
    tips: ['Ride the moving floors!', 'condition ? ifTrue : ifFalse'],
  },
  {
    id: 5,
    name: 'Array Manipulation',
    topic: '.push(), .pop(), & .length',
    lesson: {
      summary: 'Arrays maintain order and have built-in methods. .push() appends items to the end and returns new length; .pop() removes the last item.',
      code: `const gems = ["Ruby", "Sapphire"];\ngems.push("Emerald"); // gems now has 3 items\nconst last = gems.pop(); // "Emerald" removed`,
    },
    challenge: {
      prompt: 'Push "DoubleJump" into the spells array. Type: spells.push("DoubleJump")',
      hint: '.push() adds to the end and returns the new length.',
      commands: ['spells.push("DoubleJump")', "spells.push('DoubleJump')", 'spells.push("DoubleJump");', "spells.push('DoubleJump');"],
      successMsg: '✅ Pushed! Array length is now 3. Runner online!',
      explanation: '.push() appends elements to the end of an array and returns the new length. The original array is mutated.',
    },
    theme: { sky: ['#1a0000', '#4a0404'], ground: '#7f1d1d' },
    gravity: 0.48, startX: 1, startY: 11,
    platforms: [mkPlat(0, 11, 2, '#991b1b'), mkPlat(3, 10, 1, '#991b1b'), mkPlat(5, 9, 1, '#991b1b'), mkPlat(7, 8, 1, '#991b1b'), mkPlat(9, 7, 2, '#991b1b'), mkPlat(12, 6, 3, '#991b1b')],
    coins: [mkCoin(3, 10, '[ ]', '#fbbf24'), mkCoin(7, 8, 'push', '#38bdf8'), mkCoin(13, 6, 'len', '#34d399')],
    spikes: [mkSpike(5, 10), mkSpike(9, 8)],
    portal: mkPortal(14, 6),
    tips: ['Lava below — watch your step!', 'Array indices start at 0'],
  },
  {
    id: 6,
    name: 'Modern Loops: for...of',
    topic: 'Array Iteration',
    lesson: {
      summary: 'The for...of loop cleanly iterates over the values of an array or iterable without managing index counters.',
      code: `const checkpoints = [100, 200, 300];\nfor (const cp of checkpoints) {\n  console.log(cp); // 100, 200, 300\n}`,
    },
    challenge: {
      prompt: 'Write a for...of loop header for an array. Type: for (const cp of checkpoints)',
      hint: 'for...of iterates VALUES, not indices. No counter needed!',
      commands: ['for (const cp of checkpoints)', 'for(const cp of checkpoints)', 'for (const cp of checkpoints) {}', 'for(const cp of checkpoints){}'],
      successMsg: '✅ Loop syntax correct! Iterates each value cleanly. Runner online!',
      explanation: 'for...of gives you each VALUE in the iterable directly — no index juggling needed like a classic for loop.',
    },
    theme: { sky: ['#0a0a0f', '#1a103a'], ground: '#312e81' },
    gravity: 0.5, startX: 1, startY: 11,
    platforms: [mkPlat(0, 11, 2), mkMovingPlat(3, 10, 2, 2, 1.8, '#4338ca'), mkPlat(7, 9, 2), mkMovingPlat(10, 7, 2, 3, 2.2, '#7c3aed'), mkPlat(15, 6, 3)],
    coins: [mkCoin(4, 10, 'for', '#a855f7'), mkCoin(8, 9, 'of', '#38bdf8'), mkCoin(16, 6, 'loop', '#f59e0b')],
    spikes: [mkSpike(7, 10), mkSpike(12, 8)],
    portal: mkPortal(17, 6),
    tips: ['Fast platforms ahead!', 'for...of iterates values, for...in iterates keys'],
  },
  {
    id: 7,
    name: 'Functions & Default Params',
    topic: 'Parameter Defaults & Scope',
    lesson: {
      summary: 'Default parameters allow functions to specify fallback values if no arguments or undefined are passed.',
      code: `function sprint(power = 10) {\n  return power * 2;\n}\nsprint();   // returns 20\nsprint(5);  // returns 10`,
    },
    challenge: {
      prompt: 'Define a function with a default param. Type: function sprint(power = 10)',
      hint: 'Default params use = inside the parameter list.',
      commands: ['function sprint(power = 10)', 'function sprint(power=10)', 'function sprint(power = 10) {}', 'function sprint(power=10){}'],
      successMsg: '✅ Default param syntax correct! If no arg passed, power = 10. Runner online!',
      explanation: 'Default parameters give a fallback value when the argument is undefined or not passed. They make functions more flexible.',
    },
    theme: { sky: ['#0c1445', '#1a237e'], ground: '#283593' },
    gravity: 0.42, startX: 1, startY: 12,
    platforms: [mkPlat(0, 12, 2), mkPlat(3, 10, 1), mkPlat(5, 9, 1), mkPlat(7, 7, 1), mkPlat(9, 6, 1), mkPlat(11, 5, 1), mkPlat(13, 4, 3)],
    coins: [mkCoin(3, 10, 'fn()', '#38bdf8'), mkCoin(7, 7, 'def', '#34d399'), mkCoin(11, 5, 'ret', '#fbbf24'), mkCoin(14, 4, 'args', '#a855f7')],
    spikes: [mkSpike(5, 10), mkSpike(9, 7)],
    portal: mkPortal(15, 4),
    tips: ['Going vertical!', 'Functions bundle reusable logic'],
  },
  {
    id: 8,
    name: 'Arrow Functions & =>',
    topic: 'Modern ES6 Lambdas',
    lesson: {
      summary: 'Arrow functions (() => {}) provide concise syntax and don\'t bind their own "this". Single-expression arrows have implicit returns.',
      code: `// Standard function:\nfunction add(a, b) { return a + b; }\n\n// Arrow equivalent:\nconst add = (a, b) => a + b;`,
    },
    challenge: {
      prompt: 'Write an arrow function that doubles x. Type: const double = x => x * 2',
      hint: 'Single-expression arrows implicitly return without needing "return".',
      commands: ['const double = x => x * 2', 'const double = (x) => x * 2', 'const double=x=>x*2', 'const double = x => x * 2;', 'const double = (x) => x * 2;'],
      successMsg: '✅ Arrow function defined! Implicit return — no curly braces needed. Runner online!',
      explanation: 'Arrow functions with a single expression implicitly return it. const double = x => x * 2 is equivalent to function double(x) { return x * 2; }',
    },
    theme: { sky: ['#1a1a0a', '#3d3400'], ground: '#713f12' },
    gravity: 0.48, startX: 1, startY: 11,
    platforms: [mkPlat(0, 11, 2), mkFallingPlat(3, 10, 3), mkPlat(7, 9, 2), mkFallingPlat(10, 8, 3), mkPlat(14, 7, 3)],
    coins: [mkCoin(4, 10, '=>', '#38bdf8'), mkCoin(8, 9, '()', '#fbbf24'), mkCoin(15, 7, 'eval', '#34d399')],
    spikes: [],
    portal: mkPortal(16, 7),
    tips: ['Falling bridges crumble on touch!', 'x => x * 2 has implicit return'],
  },
  {
    id: 9,
    name: 'Object Destructuring',
    topic: 'Unpacking Properties',
    lesson: {
      summary: 'Destructuring allows direct extraction of object properties into named variables in a single clean statement.',
      code: `const hero = { name: "Volt", agility: 95 };\nconst { name, agility } = hero;\nconsole.log(name); // "Volt"`,
    },
    challenge: {
      prompt: 'Destructure name & agility from hero. Type: const { name, agility } = hero',
      hint: 'Wrap property names in { } on the left side of =.',
      commands: ['const { name, agility } = hero', 'const {name, agility} = hero', 'const {name,agility} = hero', 'const { name, agility } = hero;', 'const {name,agility}=hero'],
      successMsg: '✅ Destructured! name and agility extracted from hero object. Runner online!',
      explanation: 'Object destructuring unpacks properties into variables in one clean statement. The variable names must match the object keys.',
    },
    theme: { sky: ['#000000', '#0f0520'], ground: '#2e1065' },
    gravity: 0.52, startX: 1, startY: 11,
    platforms: [mkPlat(0, 11, 2, '#581c87'), mkMovingPlat(3, 10, 2, 2, 2, '#6d28d9'), mkMovingPlat(7, 8, 2, 3, 2.5, '#7e22ce'), mkFallingPlat(12, 7, 3, '#4c1d95'), mkPlat(16, 6, 2, '#581c87')],
    coins: [mkCoin(4, 10, '{ }', '#ec4899'), mkCoin(8, 8, 'destr', '#38bdf8'), mkCoin(17, 6, 'prop', '#fbbf24')],
    spikes: [mkSpike(10, 11), mkSpike(11, 9)],
    portal: mkPortal(17, 6),
    tips: ['Moving & falling platforms combo', 'Destructure with const { key } = obj'],
  },
  {
    id: 10,
    name: 'Array .map() Method',
    topic: 'Functional Transformation',
    lesson: {
      summary: '.map() iterates over every item in an array, applies a transformation callback, and returns a new array of the exact same length.',
      code: `const speeds = [1, 2, 3];\nconst turbo = speeds.map(s => s * 10);\nconsole.log(turbo); // [10, 20, 30]`,
    },
    challenge: {
      prompt: 'Map speeds array to multiply each by 10. Type: speeds.map(s => s * 10)',
      hint: '.map() returns a NEW array — the original is untouched.',
      commands: ['speeds.map(s => s * 10)', 'speeds.map((s) => s * 10)', 'speeds.map(s=>s*10)', 'speeds.map(s => s * 10);', 'speeds.map((s) => s * 10);'],
      successMsg: '✅ Mapped! Returns [10, 20, 30] — a brand new array. Runner online!',
      explanation: '.map() transforms every element using a callback and returns a new array of the same length. It never mutates the original.',
    },
    theme: { sky: ['#0a0019', '#1a0038'], ground: '#3b0764' },
    gravity: 0.5, startX: 1, startY: 12,
    platforms: [mkPlat(0, 12, 2, '#86198f'), mkPlat(3, 11, 1, '#a21caf'), mkPlat(5, 10, 1, '#c026d3'), mkPlat(7, 8, 1, '#d946ef'), mkPlat(9, 7, 1, '#e879f9'), mkPlat(11, 5, 1, '#c026d3'), mkPlat(13, 4, 3, '#a21caf')],
    coins: [mkCoin(3, 11, '.map', '#38bdf8'), mkCoin(7, 8, 'trans', '#34d399'), mkCoin(11, 5, 'new[]', '#f43f5e'), mkCoin(14, 4, 'pure', '#fbbf24'), mkCoin(15, 4, 'item', '#a855f7')],
    spikes: [mkSpike(5, 11), mkSpike(9, 8), mkSpike(11, 6)],
    portal: mkPortal(15, 4),
    tips: ['Spike gauntlet ahead!', '.map never mutates the original array'],
  },
  {
    id: 11,
    name: 'Array .filter() Method',
    topic: 'Conditional Sifting',
    lesson: {
      summary: '.filter() loops through an array and keeps only elements that return truthy for the predicate function.',
      code: `const scores = [80, 45, 95, 30];\nconst passed = scores.filter(s => s >= 70);\nconsole.log(passed); // [80, 95]`,
    },
    challenge: {
      prompt: 'Filter scores to keep only passing (>= 70). Type: scores.filter(s => s >= 70)',
      hint: '.filter() keeps elements where the callback returns truthy.',
      commands: ['scores.filter(s => s >= 70)', 'scores.filter((s) => s >= 70)', 'scores.filter(s=>s>=70)', 'scores.filter(s => s >= 70);', 'scores.filter((s) => s >= 70);'],
      successMsg: '✅ Filtered! Only [80, 95] pass the >= 70 threshold. Runner online!',
      explanation: '.filter() returns a new array containing only elements for which the callback returns a truthy value. The original array is unchanged.',
    },
    theme: { sky: ['#001a1a', '#003333'], ground: '#164e63' },
    gravity: 0.53, startX: 1, startY: 11,
    platforms: [mkPlat(0, 11, 2, '#155e75'), mkMovingPlat(3, 10, 2, 4, 2.5, '#0e7490'), mkFallingPlat(8, 9, 2, '#0891b2'), mkMovingPlat(11, 7, 2, 3, 3, '#06b6d4'), mkPlat(16, 6, 2, '#0e7490')],
    coins: [mkCoin(4, 10, '.filt', '#06b6d4'), mkCoin(9, 9, 'pred', '#34d399'), mkCoin(17, 6, 'keep', '#fbbf24')],
    spikes: [mkSpike(6, 12), mkSpike(13, 8)],
    portal: mkPortal(17, 6),
    tips: ['High speed cyber shift!', '.filter returns elements where predicate is true'],
  },
  {
    id: 12,
    name: 'Array .reduce() Method',
    topic: 'Accumulator Power',
    lesson: {
      summary: '.reduce() iterates through an array to distill it down to a single accumulated value (sum, tally, object).',
      code: `const gems = [10, 20, 30];\nconst total = gems.reduce((acc, val) => acc + val, 0);\nconsole.log(total); // 60`,
    },
    challenge: {
      prompt: 'Reduce gems array to a sum starting at 0. Type: gems.reduce((acc, val) => acc + val, 0)',
      hint: 'Second argument to .reduce() is the initial accumulator value.',
      commands: ['gems.reduce((acc, val) => acc + val, 0)', 'gems.reduce((acc,val) => acc + val, 0)', 'gems.reduce((acc,val)=>acc+val,0)', 'gems.reduce((acc, val) => acc + val, 0);'],
      successMsg: '✅ Reduced! Sum = 60. Accumulator pattern mastered. Runner online!',
      explanation: '.reduce() distills an array to a single value. The callback receives the accumulator and current value; the second argument is the starting accumulator.',
    },
    theme: { sky: ['#1a0500', '#4a1500'], ground: '#9a3412' },
    gravity: 0.55, startX: 1, startY: 12,
    platforms: [mkPlat(0, 12, 2, '#c2410c'), mkPlat(3, 11, 1, '#ea580c'), mkPlat(5, 9, 1, '#f97316'), mkMovingPlat(7, 8, 2, 3, 3, '#c2410c'), mkFallingPlat(12, 6, 2, '#9a3412'), mkPlat(15, 5, 3, '#7c2d12')],
    coins: [mkCoin(3, 11, '.red', '#f97316'), mkCoin(5, 9, 'acc', '#fbbf24'), mkCoin(16, 5, 'curr', '#38bdf8')],
    spikes: [mkSpike(5, 10), mkSpike(9, 9), mkSpike(12, 7)],
    portal: mkPortal(17, 5),
    tips: ['Heavy gravity zone!', 'reduce((acc, curr) => acc + curr, init)'],
  },
  {
    id: 13,
    name: 'Spread Operator ...',
    topic: 'Spreading & Cloning',
    lesson: {
      summary: 'The spread operator (...) expands arrays or objects into individual elements, ideal for merging or making shallow copies.',
      code: `const arr1 = [1, 2];\nconst arr2 = [...arr1, 3, 4]; // [1, 2, 3, 4]\n\nconst obj1 = { a: 1 };\nconst obj2 = { ...obj1, b: 2 }; // { a: 1, b: 2 }`,
    },
    challenge: {
      prompt: 'Merge two arrays using spread. Type: [...arr1, ...arr2]',
      hint: '... expands array elements in-place — great for merging!',
      commands: ['[...arr1, ...arr2]', '[...arr1,...arr2]', '[...arr1, ...arr2];', '[...arr1,...arr2];'],
      successMsg: '✅ Spread used! Creates a merged shallow copy. Runner online!',
      explanation: 'The spread operator (...) unpacks iterables. [...arr1, ...arr2] merges both arrays into a brand new array without mutating either.',
    },
    theme: { sky: ['#050014', '#150033'], ground: '#1e1b4b' },
    gravity: 0.5, startX: 1, startY: 12,
    platforms: [mkPlat(0, 12, 2, '#3730a3'), mkFallingPlat(3, 11, 2, '#4338ca'), mkMovingPlat(6, 9, 2, 2, 3.5, '#4f46e5'), mkFallingPlat(10, 8, 2, '#6366f1'), mkMovingPlat(13, 6, 2, 3, 4, '#818cf8'), mkPlat(17, 4, 2, '#6366f1')],
    coins: [mkCoin(4, 11, '...', '#818cf8'), mkCoin(7, 9, 'copy', '#38bdf8'), mkCoin(11, 8, 'merge', '#34d399'), mkCoin(18, 4, 'rest', '#f43f5e')],
    spikes: [mkSpike(8, 10), mkSpike(12, 9)],
    portal: mkPortal(18, 4),
    tips: ['Thunder ascent!', 'Spread unpacks elements into a new array'],
  },
  {
    id: 14,
    name: 'Promises & Async/Await',
    topic: 'Asynchronous JavaScript',
    lesson: {
      summary: 'Async functions always return a Promise. The "await" keyword pauses function execution until the Promise resolves.',
      code: `async function fetchLevel() {\n  const data = await api.getLevel(14);\n  return data.name;\n}`,
    },
    challenge: {
      prompt: 'Declare an async function. Type: async function fetchData()',
      hint: 'async functions always return a Promise, even if you return a plain value.',
      commands: ['async function fetchData()', 'async function fetchData() {}', 'async function fetchData(){}', 'async function fetchdata()', 'async function fetchData();'],
      successMsg: '✅ Async function declared! It auto-wraps returns in a Promise. Runner online!',
      explanation: 'The async keyword makes a function always return a Promise. Inside, you can use await to pause execution until a Promise resolves.',
    },
    theme: { sky: ['#000000', '#0a001a'], ground: '#0f0720' },
    gravity: 0.54, startX: 1, startY: 12,
    platforms: [mkPlat(0, 12, 2, '#7e22ce'), mkMovingPlat(3, 11, 1, 2, 3, '#9333ea'), mkFallingPlat(6, 10, 1, '#a855f7'), mkMovingPlat(8, 8, 1, 3, 4, '#c084fc'), mkFallingPlat(12, 7, 1, '#d8b4fe'), mkMovingPlat(14, 5, 1, 2, 3.5, '#a855f7'), mkPlat(17, 4, 2, '#7e22ce')],
    coins: [mkCoin(4, 11, 'async', '#a855f7'), mkCoin(9, 8, 'await', '#38bdf8'), mkCoin(15, 5, 'prom', '#fbbf24'), mkCoin(18, 4, 'then', '#34d399')],
    spikes: [mkSpike(6, 11), mkSpike(10, 9), mkSpike(13, 8)],
    portal: mkPortal(18, 4),
    tips: ['1-tile wide platforms!', 'async functions return Promises'],
  },
  {
    id: 15,
    name: 'ES6 Classes & Master Challenge',
    topic: 'OOP & Class Inheritance',
    lesson: {
      summary: 'ES6 classes provide syntactic sugar over prototypal inheritance. Child classes use "extends" and invoke "super()" to call the parent constructor.',
      code: `class Runner {\n  constructor(name) { this.name = name; }\n}\nclass Champion extends Runner {\n  constructor(name) { super(name); }\n}`,
    },
    challenge: {
      prompt: 'Create a class that extends Hero. Type: class Legend extends Hero',
      hint: 'Use "extends" for inheritance and "super()" in the constructor to call parent.',
      commands: ['class Legend extends Hero', 'class Legend extends Hero {}', 'class Legend extends Hero{}', 'class Legend extends Hero;'],
      successMsg: '✅ Class inheritance mastered! Legend inherits from Hero. You are a JS Architect! Runner online!',
      explanation: 'ES6 classes use "extends" to inherit from another class. The child class gains all parent methods and properties through prototype inheritance.',
    },
    theme: { sky: ['#000000', '#1a0000'], ground: '#3b0000' },
    gravity: 0.52, startX: 1, startY: 12,
    platforms: [mkPlat(0, 12, 2, '#dc2626'), mkMovingPlat(3, 11, 1, 3, 4, '#ef4444'), mkFallingPlat(7, 10, 1, '#f87171'), mkMovingPlat(9, 8, 1, 2, 4.5, '#dc2626'), mkFallingPlat(12, 7, 1, '#ef4444'), mkMovingPlat(14, 5, 2, 3, 5, '#b91c1c'), mkFallingPlat(18, 4, 2, '#991b1b'), mkPlat(21, 3, 2, '#7f1d1d')],
    coins: [mkCoin(4, 11, 'class', '#f43f5e'), mkCoin(10, 8, 'super', '#fbbf24'), mkCoin(15, 5, 'ext', '#38bdf8'), mkCoin(19, 4, 'new', '#a855f7'), mkCoin(22, 3, 'this', '#34d399')],
    spikes: [mkSpike(7, 11), mkSpike(12, 8), mkSpike(16, 6)],
    portal: mkPortal(22, 3),
    tips: ['FINAL BOSS RUN! Maximum intensity', 'Classes blueprint reusable game entities'],
  },
];

const CANVAS_W = 1280;
const CANVAS_H = 720;
const PLAYER_W = 34;
const PLAYER_H = 46;
const SCROLL_THRESHOLD = CANVAS_W * 0.35;
const JUMP_FORCE = -12.5;
const MOVE_SPEED = 4.8;
const FALL_KILL_Y = CANVAS_H + 120;

function lighten(hex, pct) {
  try {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, ((num >> 16) & 0xff) + pct);
    const g = Math.min(255, ((num >> 8) & 0xff) + pct);
    const b = Math.min(255, (num & 0xff) + pct);
    return `rgb(${r},${g},${b})`;
  } catch { return hex; }
}

export default function ParkourGame() {
  const navigate = useNavigate();
  const { dispatch } = useGame();
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const stateRef = useRef(null);
  const animRef = useRef(null);
  const keysRef = useRef({});
  const touchRef = useRef({ left: false, right: false, jump: false });

  // ── Load saved progress from localStorage on first mount ──
  const savedProgress = (() => {
    try { return JSON.parse(localStorage.getItem('parkour_save') || 'null'); } catch { return null; }
  })();

  const [currentLevel, setCurrentLevel] = useState(savedProgress?.currentLevel ?? 0);
  const [gamePhase, setGamePhase] = useState('menu');
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(savedProgress?.score ?? 0);
  const [coinsThisRun, setCoinsThisRun] = useState(0);
  const [bestTimes, setBestTimes] = useState(savedProgress?.bestTimes ?? {});
  const [elapsedTime, setElapsedTime] = useState('0.0');
  const [levelSelectOpen, setLevelSelectOpen] = useState(false);
  const [completedLevels, setCompletedLevels] = useState(savedProgress?.completedLevels ?? []);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyCode = useCallback((codeText) => {
    try {
      navigator.clipboard?.writeText?.(codeText);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch (err) {}
  }, []);

  const closeBriefingAndFocus = useCallback((fillCommand = null) => {
    setLessonModalOpen(false);
    if (fillCommand) {
      setLiveCmd(fillCommand);
    }
    setTimeout(() => {
      liveInputRef.current?.focus();
    }, 120);
  }, []);
  
  // Live Player Command Runner State
  const [liveCmd, setLiveCmd] = useState('');
  const [liveHistory, setLiveHistory] = useState([
    { text: '🎮 JS Runner Console active. Type commands to move & jump!', type: 'info' },
    { text: '⚡ Type the level boot command below to power up and start playing!', type: 'hint' }
  ]);
  const liveConsoleLogRef = useRef(null);
  const liveInputRef = useRef(null);

  const runLiveCommand = useCallback((rawText) => {
    const text = (rawText !== undefined ? rawText : liveCmd).trim();
    if (!text) return;
    setLiveCmd('');

    const gs = stateRef.current;
    if (!gs || gs.player.dead || gs.player.won) return;

    const def = LEVEL_DEFS[currentLevel];

    // If runner is locked at level start, verify the boot command right here!
    if (gs.runnerLocked) {
      // Flexible matching: strip semicolons, collapse whitespace, try both exact and keyword-based matching
      const normalize = (s) => s.replace(/;+$/, '').replace(/\s+/g, ' ').trim().toLowerCase();
      const normInput = normalize(text);
      const correct = def.challenge.commands.some(cmd => {
        const normCmd = normalize(cmd);
        // Exact match (case-insensitive, no trailing semicolon)
        if (normInput === normCmd) return true;
        // Also accept if input starts with the key keyword structure (lenient)
        // e.g. "let speed=60" matches "let speed = 60"
        const stripped = (s) => s.replace(/\s/g, '').replace(/['"]/g, '"');
        if (stripped(normInput) === stripped(normCmd)) return true;
        return false;
      });

      if (correct) {
        gs.runnerLocked = false;
        gs.terminalCompleted = true;
        gs.startTime = performance.now();
        const p = gs.player;
        for (let i = 0; i < 28; i++) {
          gs.particles.push({
            x: p.x + PLAYER_W / 2,
            y: p.y + PLAYER_H / 2,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            life: 1,
            size: Math.random() * 6 + 2,
            color: '#34d399',
          });
        }
        gs.floatingTexts.push({
          x: gs.player.x,
          y: gs.player.y - 28,
          text: '⚡ RUNNER ONLINE! GO!',
          color: '#34d399',
          life: 1.8,
        });
        setScore(s => s + 500);
        setLiveHistory(prev => [
          ...prev.slice(-14),
          { text: `> ${text}`, type: 'input' },
          { text: def.challenge.successMsg || '✅ Verified! Runner online! Parkour to the exit portal!', type: 'success' },
          { text: `💡 ${def.challenge.explanation}`, type: 'hint' }
        ]);
        try { dispatch?.({ type: 'COMPLETE_LEVEL', payload: currentLevel + 1 }); } catch (err) {}
      } else {
        gs.floatingTexts.push({
          x: gs.player.x,
          y: gs.player.y - 25,
          text: '✗ Try again',
          color: '#f87171',
          life: 1.2,
        });
        setLiveHistory(prev => [
          ...prev.slice(-14),
          { text: `> ${text}`, type: 'input' },
          { text: `✗ Incorrect boot command. Hint: ${def.challenge.hint}`, type: 'error' }
        ]);
      }

      setTimeout(() => {
        if (liveConsoleLogRef.current) {
          liveConsoleLogRef.current.scrollTop = liveConsoleLogRef.current.scrollHeight;
        }
      }, 20);
      return;
    }

    // Runner is online: execute movement commands!
    const actions = [];
    const moveRight = (steps = 1) => {
      actions.push({ type: 'moveRight', frames: Math.max(10, Math.round(20 * Math.min(Number(steps || 1), 10))) });
    };
    const moveLeft = (steps = 1) => {
      actions.push({ type: 'moveLeft', frames: Math.max(10, Math.round(20 * Math.min(Number(steps || 1), 10))) });
    };
    const jump = (power = 1) => {
      actions.push({ type: 'jump', power: Number(power || 1) });
    };
    const dash = () => {
      actions.push({ type: 'dash', frames: 14 });
    };
    const wait = (sec = 0.3) => {
      actions.push({ type: 'wait', frames: Math.round(Number(sec || 0.3) * 60) });
    };
    const right = moveRight;
    const left = moveLeft;

    const player = {
      moveRight,
      moveLeft,
      right: moveRight,
      left: moveLeft,
      jump,
      dash,
      wait,
      speed: MOVE_SPEED,
    };

    try {
      const fn = new Function('player', 'moveRight', 'moveLeft', 'jump', 'dash', 'right', 'left', 'wait', text);
      fn(player, moveRight, moveLeft, jump, dash, right, left, wait);

      if (actions.length > 0) {
        gs.actionQueue = [...(gs.actionQueue || []), ...actions];
        gs.hasMoved = true;
        gs.floatingTexts.push({
          x: gs.player.x,
          y: gs.player.y - 25,
          text: `⚡ ${text.slice(0, 24)}`,
          color: '#38bdf8',
          life: 1.4,
        });
        setLiveHistory(prev => [
          ...prev.slice(-14),
          { text: `> ${text}`, type: 'input' },
          { text: `✓ Executing ${actions.length} action${actions.length > 1 ? 's' : ''}...`, type: 'success' }
        ]);
      } else {
        setLiveHistory(prev => [
          ...prev.slice(-14),
          { text: `> ${text}`, type: 'input' },
          { text: 'ℹ Command evaluated.', type: 'info' }
        ]);
      }
    } catch (err) {
      setLiveHistory(prev => [
        ...prev.slice(-14),
        { text: `> ${text}`, type: 'input' },
        { text: `✗ Error: ${err.message}`, type: 'error' }
      ]);
    }

    setTimeout(() => {
      if (liveConsoleLogRef.current) {
        liveConsoleLogRef.current.scrollTop = liveConsoleLogRef.current.scrollHeight;
      }
    }, 20);
  }, [liveCmd, currentLevel]);


  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // ── Auto-save progress whenever key state changes ──
  useEffect(() => {
    try {
      localStorage.setItem('parkour_save', JSON.stringify({
        score,
        completedLevels,
        bestTimes,
        currentLevel,
      }));
    } catch { /* storage full or unavailable */ }
  }, [score, completedLevels, bestTimes, currentLevel]);

  const buildState = useCallback((levelIdx, livesCount, isAlreadyUnlocked = false) => {
    const def = LEVEL_DEFS[levelIdx];
    return {
      player: {
        x: def.startX * TILE,
        y: def.startY * TILE - PLAYER_H,
        vx: 0, vy: 0,
        onGround: true,
        facing: 1,
        jumpCount: 0,
        walkFrame: 0,
        walkTimer: 0,
        dead: false,
        won: false,
        trailParticles: [],
      },
      actionQueue: [],
      spawnTime: performance.now(),
      hasMoved: false,
      cameraX: 0,
      platforms: def.platforms.map(p => ({ ...p })),
      coins: def.coins.map(c => ({ ...c, collected: false })),
      spikes: def.spikes.map(s => ({ ...s })),
      portal: { ...def.portal },
      gravity: def.gravity,
      livesCount,
      coinCount: 0,
      particles: [],
      floatingTexts: [],
      terminalCompleted: isAlreadyUnlocked,
      runnerLocked: !isAlreadyUnlocked,
      startTime: performance.now(),
      _winHandled: false,
      _deadHandled: false,
    };
  }, []);

  const startLevel = useCallback((idx, livesCount = 3, showBriefing = true) => {
    setCurrentLevel(idx);
    setLives(livesCount);
    setCoinsThisRun(0);
    setElapsedTime('0.0');
    const newState = buildState(idx, livesCount, false);
    newState.runnerLocked = true;
    newState.terminalCompleted = false;
    stateRef.current = newState;
    setGamePhase('playing');
    if (showBriefing) {
      setLessonModalOpen(true);
    }

    const def = LEVEL_DEFS[idx];
    setLiveHistory([
      { text: `⚡ LEVEL ${def.id}: ${def.topic.toUpperCase()} — Runner boot required!`, type: 'info' },
      { text: `📋 TASK: ${def.challenge.prompt}`, type: 'hint' },
      { text: `💡 Hint: ${def.challenge.hint}`, type: 'hint' },
      { text: '▶ Type the boot command below and press Enter to unlock your runner!', type: 'info' },
    ]);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (!showBriefing) {
        liveInputRef.current?.focus();
      }
    }, 150);
  }, [buildState]);

  useEffect(() => {
    const onKeyDown = (e) => {
      // Don't capture keys when any input is focused
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      if (lessonModalOpen) {
        if (e.key === 'Escape' || e.key === 'Enter') {
          e.preventDefault();
          closeBriefingAndFocus();
        }
        return;
      }
      keysRef.current[e.code] = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    };
    const onKeyUp = (e) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [lessonModalOpen, closeBriefingAndFocus]);

  const handleTouch = (dir, active) => { touchRef.current[dir] = active; };

  useEffect(() => {
    if (gamePhase !== 'playing') {
      cancelAnimationFrame(animRef.current);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let lastTime = performance.now();

    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 16.67, 3);
      lastTime = now;

      const gs = stateRef.current;
      if (!gs) { animRef.current = requestAnimationFrame(loop); return; }

      const def = LEVEL_DEFS[currentLevel];
      let left = keysRef.current['ArrowLeft'] || keysRef.current['KeyA'] || touchRef.current.left;
      let right = keysRef.current['ArrowRight'] || keysRef.current['KeyD'] || touchRef.current.right;
      let jumpPressed = keysRef.current['Space'] || keysRef.current['ArrowUp'] || keysRef.current['KeyW'] || touchRef.current.jump;

      const p = gs.player;

      // Process queued JavaScript actions from command runner
      if (gs.actionQueue && gs.actionQueue.length > 0 && !gs.runnerLocked && !p.dead && !p.won) {
        const action = gs.actionQueue[0];
        gs.hasMoved = true;
        if (action.type === 'moveRight') {
          right = true;
          action.frames -= dt;
          if (action.frames <= 0) gs.actionQueue.shift();
        } else if (action.type === 'moveLeft') {
          left = true;
          action.frames -= dt;
          if (action.frames <= 0) gs.actionQueue.shift();
        } else if (action.type === 'jump') {
          if (p.onGround || p.jumpCount < 2) {
            p.vy = JUMP_FORCE * (action.power || 1);
            p.onGround = false;
            p.jumpCount++;
            for (let i = 0; i < 8; i++) {
              gs.particles.push({
                x: p.x + PLAYER_W / 2, y: p.y + PLAYER_H,
                vx: (Math.random() - 0.5) * 4, vy: Math.random() * 2 + 0.5,
                life: 1, size: Math.random() * 5 + 2,
                color: '#38bdf8',
              });
            }
          }
          gs.actionQueue.shift();
        } else if (action.type === 'dash') {
          p.vx = p.facing * 14;
          action.frames -= dt;
          if (action.frames <= 0) gs.actionQueue.shift();
        } else if (action.type === 'wait') {
          action.frames -= dt;
          if (action.frames <= 0) gs.actionQueue.shift();
        }
      }

      if (!p.dead && !p.won && !gs.runnerLocked) {
        if (left || right || jumpPressed) { gs.hasMoved = true; }
        if (left) { p.vx -= 1.2 * dt; p.facing = -1; }
        if (right) { p.vx += 1.2 * dt; p.facing = 1; }
        p.vx *= 0.78;
        if (Math.abs(p.vx) > MOVE_SPEED) p.vx = MOVE_SPEED * Math.sign(p.vx);

        if (jumpPressed && !keysRef.current['_jumpHeld']) {
          if (p.onGround || p.jumpCount < 1) {
            p.vy = JUMP_FORCE;
            p.onGround = false;
            p.jumpCount++;
            for (let i = 0; i < 6; i++) {
              gs.particles.push({
                x: p.x + PLAYER_W / 2, y: p.y + PLAYER_H,
                vx: (Math.random() - 0.5) * 3, vy: Math.random() * 2 + 0.5,
                life: 1, size: Math.random() * 5 + 2,
                color: `hsl(${260 + Math.random() * 60}, 80%, 70%)`,
              });
            }
          }
          keysRef.current['_jumpHeld'] = true;
        }
        if (!jumpPressed) keysRef.current['_jumpHeld'] = false;

        p.vy += gs.gravity * dt;
        if (p.vy > 18) p.vy = 18;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < 0) { p.x = 0; p.vx = 0; }

        p.onGround = false;
        for (const plat of gs.platforms) {
          if (plat.moving) {
            plat.x += plat.speed * plat.dir * dt;
            if (plat.x > plat.startX + plat.rangeX || plat.x < plat.startX) plat.dir *= -1;
          }
          if (plat.falling && plat.triggered) {
            plat.fallSpeed = (plat.fallSpeed || 0) + 0.4 * dt;
            plat.y += plat.fallSpeed * dt;
          }

          const pw = PLAYER_W, ph = PLAYER_H;
          if (p.x + pw > plat.x && p.x < plat.x + plat.w) {
            if (p.y + ph > plat.y && p.y + ph < plat.y + plat.h + 12 && p.vy >= 0) {
              p.y = plat.y - ph;
              p.vy = 0;
              p.onGround = true;
              p.jumpCount = 0;
              if (plat.moving) p.x += plat.speed * plat.dir * dt;
              if (plat.falling && !plat.triggered) plat.triggered = true;
            }
          }
        }

        for (const spike of gs.spikes) {
          if (p.x + PLAYER_W > spike.x && p.x < spike.x + spike.w &&
              p.y + PLAYER_H > spike.y && p.y < spike.y + spike.h) {
            p.dead = true;
          }
        }

        for (const coin of gs.coins) {
          if (!coin.collected) {
            const dx = (p.x + PLAYER_W / 2) - coin.x;
            const dy = (p.y + PLAYER_H / 2) - coin.y;
            if (Math.sqrt(dx * dx + dy * dy) < coin.r + 15) {
              coin.collected = true;
              gs.coinCount++;
              gs.floatingTexts.push({
                x: coin.x,
                y: coin.y - 12,
                text: `+100 XP: ${coin.symbol}`,
                color: coin.color || '#38bdf8',
                life: 1.0,
              });
              for (let i = 0; i < 8; i++) {
                gs.particles.push({
                  x: coin.x, y: coin.y,
                  vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5,
                  life: 1, size: Math.random() * 4 + 2, color: coin.color || '#38bdf8',
                });
              }
            }
          }
        }

        // Exit Portal collision: Direct level clear (no typing at the end gate!)
        const portal = gs.portal;
        if (p.x + PLAYER_W > portal.x && p.x < portal.x + portal.w &&
            p.y + PLAYER_H > portal.y && p.y < portal.y + portal.h) {
          if (!p.won) {
            p.won = true;
            for (let i = 0; i < 40; i++) {
              gs.particles.push({
                x: portal.x + portal.w / 2, y: portal.y + portal.h / 2,
                vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14,
                life: 1, size: Math.random() * 8 + 3,
                color: `hsl(${Math.random() * 360}, 90%, 70%)`,
              });
            }
          }
        }

        if (p.y > FALL_KILL_Y) p.dead = true;

        if (Math.abs(p.vx) > 0.5 && p.onGround) {
          p.walkTimer += dt;
          if (p.walkTimer > 6) { p.walkTimer = 0; p.walkFrame = (p.walkFrame + 1) % 4; }
        } else { p.walkFrame = 0; }

        if (Math.abs(p.vx) > 1.5 || Math.abs(p.vy) > 2) {
          p.trailParticles.push({
            x: p.x + PLAYER_W / 2, y: p.y + PLAYER_H * 0.7,
            life: 1, size: Math.random() * 4 + 1,
            color: `hsla(${270 + Math.random() * 40}, 80%, 70%, 0.6)`,
          });
        }
        if (p.trailParticles.length > 20) p.trailParticles.shift();
      }

      for (const ft of gs.floatingTexts) {
        ft.y -= 0.8 * dt;
        ft.life -= 0.022 * dt;
      }
      gs.floatingTexts = gs.floatingTexts.filter(ft => ft.life > 0);

      for (const part of gs.particles) {
        part.x += part.vx * dt;
        part.y += part.vy * dt;
        part.vy += 0.15 * dt;
        part.life -= 0.04 * dt;
      }
      gs.particles = gs.particles.filter(pt => pt.life > 0);
      for (const tp of p.trailParticles) tp.life -= 0.1 * dt;
      p.trailParticles = p.trailParticles.filter(tp => tp.life > 0);

      const targetCamX = p.x - SCROLL_THRESHOLD;
      gs.cameraX += (targetCamX - gs.cameraX) * 0.1;
      if (gs.cameraX < 0) gs.cameraX = 0;

      if (!p.dead && !p.won && !gs.runnerLocked) {
        setElapsedTime(((now - gs.startTime) / 1000).toFixed(1));
      }

      if (p.won && !gs._winHandled) {
        gs._winHandled = true;
        const elapsed = ((now - gs.startTime) / 1000).toFixed(1);
        const totalCoins = gs.coinCount;
        setTimeout(() => {
          setScore(s => s + def.coins.length * 100 + Math.max(0, Math.round(5000 - parseFloat(elapsed) * 50)));
          setCoinsThisRun(totalCoins);
          setBestTimes(prev => {
            if (!prev[currentLevel] || parseFloat(elapsed) < parseFloat(prev[currentLevel])) {
              return { ...prev, [currentLevel]: elapsed };
            }
            return prev;
          });
          setCompletedLevels(prev => prev.includes(currentLevel) ? prev : [...prev, currentLevel]);
          setGamePhase(currentLevel < LEVEL_DEFS.length - 1 ? 'won' : 'complete');
        }, 800);
      }

      if (p.dead && !gs._deadHandled) {
        gs._deadHandled = true;
        setTimeout(() => {
          setLives(prev => {
            const newLives = prev - 1;
            if (newLives <= 0) {
              setGamePhase('dead');
            } else {
              stateRef.current = buildState(currentLevel, newLives, true);
            }
            return newLives;
          });
        }, 600);
      }

      // ── DRAW ──
      const cam = gs.cameraX;
      const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      skyGrad.addColorStop(0, def.theme.sky[0]);
      skyGrad.addColorStop(1, def.theme.sky[1]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Stars
      ctx.save();
      for (let i = 0; i < 60; i++) {
        const sx = ((i * 137.5 + def.id * 30) % (CANVAS_W * 2)) - cam * 0.05;
        const sy = (i * 97.3) % (CANVAS_H * 0.7);
        const tw = Math.sin(now / 1000 + i) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255,255,255,${0.2 + tw * 0.5})`;
        ctx.beginPath();
        ctx.arc(((sx % CANVAS_W) + CANVAS_W) % CANVAS_W, sy, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Trail
      for (const tp of p.trailParticles) {
        ctx.globalAlpha = tp.life * 0.5;
        ctx.fillStyle = tp.color;
        ctx.beginPath();
        ctx.arc(tp.x - cam, tp.y, tp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Platforms
      for (const plat of gs.platforms) {
        const px = plat.x - cam;
        if (px + plat.w < -50 || px > CANVAS_W + 50) continue;
        ctx.shadowColor = plat.color;
        ctx.shadowBlur = 12;
        const grad = ctx.createLinearGradient(px, plat.y, px, plat.y + plat.h);
        grad.addColorStop(0, lighten(plat.color, 30));
        grad.addColorStop(1, plat.color);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(px, plat.y, plat.w, plat.h, 6);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px + 6, plat.y + 2);
        ctx.lineTo(px + plat.w - 6, plat.y + 2);
        ctx.stroke();
      }

      // Spikes
      for (const spike of gs.spikes) {
        const sx = spike.x - cam;
        ctx.fillStyle = '#f43f5e';
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(sx, spike.y + spike.h);
        ctx.lineTo(sx + spike.w / 2, spike.y);
        ctx.lineTo(sx + spike.w, spike.y + spike.h);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // JavaScript Syntax Tokens
      for (const coin of gs.coins) {
        if (coin.collected) continue;
        const cx = coin.x - cam;
        const bob = Math.sin(now / 400 + coin.x) * 3.5;
        const pulse = Math.sin(now / 300 + coin.x) * 0.15 + 0.85;

        ctx.save();
        ctx.shadowColor = coin.color || '#38bdf8';
        ctx.shadowBlur = 14 * pulse;

        // Token badge background
        const badgeGrad = ctx.createLinearGradient(cx - coin.r, coin.y + bob - coin.r, cx + coin.r, coin.y + bob + coin.r);
        badgeGrad.addColorStop(0, '#1e1b4b');
        badgeGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = badgeGrad;
        ctx.beginPath();
        ctx.arc(cx, coin.y + bob, coin.r, 0, Math.PI * 2);
        ctx.fill();

        // Neon outline
        ctx.strokeStyle = coin.color || '#38bdf8';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Syntax Label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(coin.symbol || '{ }', cx, coin.y + bob + 0.5);
        ctx.restore();
      }

      // Portal / JS Security Gate
      const portal = gs.portal;
      const portalX = portal.x - cam;
      const pulse = Math.sin(now / 400) * 0.15 + 0.85;
      ctx.save();

      if (!gs.terminalCompleted) {
        // Locked Gate: Cyber Security Barrier
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 24 * pulse;
        const gateGrad = ctx.createLinearGradient(portalX, portal.y, portalX + portal.w, portal.y + portal.h);
        gateGrad.addColorStop(0, `rgba(245, 158, 11, ${0.4 * pulse})`);
        gateGrad.addColorStop(1, `rgba(239, 68, 68, ${0.5 * pulse})`);
        ctx.fillStyle = gateGrad;
        ctx.beginPath();
        ctx.roundRect(portalX, portal.y, portal.w, portal.h, 8);
        ctx.fill();

        ctx.strokeStyle = `rgba(251, 191, 36, ${0.9 * pulse})`;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 16px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('🔒', portalX + portal.w / 2, portal.y + portal.h / 2 - 4);

        ctx.font = 'bold 9px ui-monospace, monospace';
        ctx.fillStyle = '#fef08a';
        ctx.fillText('JS GATE', portalX + portal.w / 2, portal.y + portal.h / 2 + 14);
      } else {
        // Unlocked Quantum Portal
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 35 * pulse;
        const portalGrad = ctx.createLinearGradient(portalX, portal.y, portalX + portal.w, portal.y + portal.h);
        portalGrad.addColorStop(0, `rgba(56, 189, 248, ${0.8 * pulse})`);
        portalGrad.addColorStop(0.5, `rgba(168, 85, 247, ${0.6 * pulse})`);
        portalGrad.addColorStop(1, `rgba(34, 211, 238, ${0.8 * pulse})`);
        ctx.fillStyle = portalGrad;
        ctx.beginPath();
        ctx.roundRect(portalX, portal.y, portal.w, portal.h, 8);
        ctx.fill();

        ctx.strokeStyle = `rgba(103, 232, 249, ${0.95 * pulse})`;
        ctx.lineWidth = 3.5;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.round(20 * pulse)}px system-ui`;
        ctx.textAlign = 'center';
        ctx.fillText('⚡', portalX + portal.w / 2, portal.y + portal.h / 2 + 8);
      }
      ctx.restore();

      // Floating XP & Syntax Text
      for (const ft of gs.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, ft.life));
        ctx.shadowColor = ft.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = ft.color;
        ctx.font = 'bold 13px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(ft.text, ft.x - cam, ft.y);
        ctx.restore();
      }

      // Particles
      for (const part of gs.particles) {
        ctx.globalAlpha = part.life;
        ctx.fillStyle = part.color;
        ctx.beginPath();
        ctx.arc(part.x - cam, part.y, part.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Player Screen Coordinates
      const screenX = p.x - cam;

      // Spawn Beacon Indicator (Shows prominently at start until player moves or for first 3.5s)
      if (!p.dead && (!gs.hasMoved || now - gs.spawnTime < 3500)) {
        ctx.save();
        const arrowBob = Math.sin(now / 180) * 6;

        // Ground sonar rings
        const ringProg = ((now - gs.spawnTime) % 1000) / 1000;
        ctx.strokeStyle = `rgba(6, 182, 212, ${1 - ringProg})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(screenX + PLAYER_W / 2, p.y + PLAYER_H, 20 + ringProg * 25, 8 + ringProg * 10, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Spotlight vertical cone
        const spotGrad = ctx.createLinearGradient(screenX + PLAYER_W / 2, p.y - 70, screenX + PLAYER_W / 2, p.y + PLAYER_H);
        spotGrad.addColorStop(0, 'rgba(34, 211, 238, 0.4)');
        spotGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = spotGrad;
        ctx.beginPath();
        ctx.moveTo(screenX + PLAYER_W / 2, p.y - 70);
        ctx.lineTo(screenX - 22, p.y + PLAYER_H);
        ctx.lineTo(screenX + PLAYER_W + 22, p.y + PLAYER_H);
        ctx.closePath();
        ctx.fill();

        // Floating marker "▼ YOU" or "🔒 TYPE CODE TO PLAY"
        ctx.shadowColor = gs.runnerLocked ? '#f59e0b' : '#06b6d4';
        ctx.shadowBlur = 18;
        ctx.fillStyle = gs.runnerLocked ? '#fbbf24' : '#22d3ee';
        ctx.font = '900 13px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(gs.runnerLocked ? '🔒 TYPE CODE TO PLAY' : '▼ YOU', screenX + PLAYER_W / 2, p.y - 18 + arrowBob);
        ctx.restore();
      }

      // Player Sprite
      ctx.save();
      ctx.translate(screenX + PLAYER_W / 2, p.y + PLAYER_H / 2);
      if (p.facing === -1) ctx.scale(-1, 1);
      if (p.dead) { ctx.rotate(Math.PI / 2); ctx.globalAlpha = 0.5; }

      // Outer Glow Aura
      ctx.shadowColor = p.won ? '#fbbf24' : '#06b6d4';
      ctx.shadowBlur = p.won ? 25 : 18;

      // Flowing Neon Scarf / Energy Trail behind player
      if (!p.dead) {
        const scarfWave = Math.sin(now / 140) * 5;
        const speedLag = Math.abs(p.vx) * 2;
        ctx.fillStyle = p.won ? '#f59e0b' : '#06b6d4';
        ctx.beginPath();
        ctx.moveTo(-PLAYER_W / 4, -PLAYER_H / 2 + 10);
        ctx.quadraticCurveTo(
          -PLAYER_W / 2 - 12 - speedLag,
          -PLAYER_H / 2 + 6 + scarfWave,
          -PLAYER_W / 2 - 22 - speedLag * 1.4,
          -PLAYER_H / 2 + 15 + scarfWave
        );
        ctx.lineTo(-PLAYER_W / 2 - 12 - speedLag, -PLAYER_H / 2 + 19 + scarfWave);
        ctx.lineTo(-PLAYER_W / 4, -PLAYER_H / 2 + 15);
        ctx.closePath();
        ctx.fill();
      }

      // Cyber Runner Body (High-contrast Cyber Suit)
      const bodyGrad = ctx.createLinearGradient(-PLAYER_W / 2, -PLAYER_H / 2, PLAYER_W / 2, PLAYER_H / 2);
      if (p.won) {
        bodyGrad.addColorStop(0, '#fef08a');
        bodyGrad.addColorStop(1, '#eab308');
      } else {
        bodyGrad.addColorStop(0, '#22d3ee');
        bodyGrad.addColorStop(0.45, '#3b82f6');
        bodyGrad.addColorStop(1, '#6366f1');
      }
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(-PLAYER_W / 2, -PLAYER_H / 2, PLAYER_W, PLAYER_H - 12, 7);
      ctx.fill();

      // Cyber Suit Neon Trim
      ctx.strokeStyle = p.won ? '#ffffff' : '#a5f3fc';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Cyber Visor
      const visorGrad = ctx.createLinearGradient(-2, 0, PLAYER_W / 2 + 2, 0);
      visorGrad.addColorStop(0, '#ffffff');
      visorGrad.addColorStop(0.5, '#38bdf8');
      visorGrad.addColorStop(1, '#0284c7');
      ctx.fillStyle = visorGrad;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.roundRect(0, -PLAYER_H / 2 + 6, PLAYER_W / 2 + 2, 10, 3);
      ctx.fill();

      // Visor Glow Specular
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fillRect(4, -PLAYER_H / 2 + 8, PLAYER_W / 2 - 6, 2.5);

      // Running Legs & Neon Cyber-Sneakers
      if (!p.dead && !p.won) {
        const legSwing = p.onGround ? Math.sin(p.walkFrame * Math.PI / 2) * 7 : (p.vy < 0 ? -4 : 4);
        // Back leg
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-PLAYER_W / 2 + 3, PLAYER_H / 2 - 14, 11, 14 - legSwing);
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(-PLAYER_W / 2 + 3, PLAYER_H / 2 - 4 - legSwing, 13, 5);

        // Front leg
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(PLAYER_W / 2 - 14, PLAYER_H / 2 - 14, 11, 14 + legSwing);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(PLAYER_W / 2 - 14, PLAYER_H / 2 - 4 + legSwing, 13, 5);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animRef.current);
  }, [gamePhase, currentLevel, buildState]);

  const def = LEVEL_DEFS[currentLevel];

  return (
    <div className={`min-h-screen bg-void text-white flex flex-col items-center ${isFullscreen ? 'pt-2 p-1' : 'pt-16'}`}>

      <AnimatePresence>
        {gamePhase === 'menu' && (
          <motion.div key="menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-void overflow-auto">
            <div className="max-w-2xl w-full mx-4 text-center py-10">
              <motion.div initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
                <div className="text-7xl mb-4">🏃⚡</div>
                <h1 className="text-5xl font-black mb-2 gradient-text">JavaScript Parkour</h1>
                <p className="text-cyan-300 font-semibold text-lg mb-1">Code, Jump, & Master 15 JavaScript Topics</p>
                <p className="text-white/40 text-sm mb-8">Type JS commands like moveRight(2) & jump() or use Arrow keys · Crack code gates with real JavaScript</p>
              </motion.div>

              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }}
                className="flex flex-col gap-3 mb-8">
                {completedLevels.length > 0 && (
                  <button onClick={() => startLevel(currentLevel < LEVEL_DEFS.length ? currentLevel : completedLevels[completedLevels.length - 1])}
                    className="neon-btn w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 text-white font-bold text-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-cyan-900/40 cursor-pointer flex items-center justify-center gap-2">
                    ▶ Continue — Level {(currentLevel < LEVEL_DEFS.length ? currentLevel : completedLevels[completedLevels.length - 1]) + 1}
                    <span className="text-sm font-normal opacity-75 ml-1">({completedLevels.length}/{LEVEL_DEFS.length} done · {score.toLocaleString()} XP)</span>
                  </button>
                )}
                <button onClick={() => startLevel(0)}
                  className={`neon-btn w-full py-4 rounded-2xl text-white font-bold text-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-cyan-900/40 cursor-pointer flex items-center justify-center gap-2 ${
                    completedLevels.length > 0
                      ? 'bg-gradient-to-r from-purple-800/60 to-cyan-800/60 border border-white/10 text-lg'
                      : 'bg-gradient-to-r from-purple-600 via-cyan-600 to-emerald-500'
                  }`}>
                  <Sparkles className="w-5 h-5" /> {completedLevels.length > 0 ? 'Restart from Level 1' : 'Start JavaScript Journey'}
                </button>
                <button onClick={() => setLevelSelectOpen(v => !v)}
                  className="w-full py-3.5 rounded-2xl glass border border-white/10 text-white/80 font-semibold hover:text-white hover:bg-white/10 transition-all cursor-pointer flex items-center justify-center gap-2">
                  <Code2 className="w-4 h-4 text-cyan-400" />
                  JavaScript Topics & Levels {levelSelectOpen ? '▲' : '▼'}
                </button>
                <div className="flex gap-3">
                  <button onClick={() => navigate('/')}
                    className="flex-1 py-3 rounded-2xl glass border border-white/10 text-white/40 font-medium hover:text-white/60 transition-all cursor-pointer">
                    ← Back to Home
                  </button>
                  {completedLevels.length > 0 && (
                    <button onClick={() => {
                      if (confirm('Reset all progress? This cannot be undone!')) {
                        localStorage.removeItem('parkour_save');
                        window.location.reload();
                      }
                    }}
                      className="py-3 px-4 rounded-2xl glass border border-red-500/20 text-red-400/60 font-medium hover:text-red-400 hover:border-red-500/50 transition-all cursor-pointer text-sm">
                      🗑 Reset Save
                    </button>
                  )}
                </div>
              </motion.div>

              <AnimatePresence>
                {levelSelectOpen && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 mb-6 text-left">
                      {LEVEL_DEFS.map((lvl, i) => (
                        <button key={i} onClick={() => { startLevel(i); setLevelSelectOpen(false); }}
                          className={`p-3 rounded-xl flex flex-col justify-between text-xs font-bold transition-all hover:scale-105 cursor-pointer border ${
                            completedLevels.includes(i)
                              ? 'bg-gradient-to-br from-emerald-600/30 to-teal-600/30 border-emerald-500/50 text-white shadow-lg shadow-emerald-950/40'
                              : 'glass border-white/10 text-white/70 hover:text-white hover:border-cyan-500/40'
                          }`}>
                          <div className="flex items-center justify-between w-full mb-1">
                            <span className="text-[11px] px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 font-mono">L{lvl.id}</span>
                            <span>{completedLevels.includes(i) ? '✅' : '⚡'}</span>
                          </div>
                          <span className="text-[11px] font-bold text-white leading-tight truncate w-full">{lvl.topic}</span>
                          {bestTimes[i] && <span className="text-[10px] text-cyan-400 mt-1">{bestTimes[i]}s</span>}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
                className="glass rounded-2xl p-4 text-xs text-white/50 border border-white/10">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>💻 <strong className="text-white/80">Live JS Runner</strong><br />Type moveRight(), jump(), dash() to move</div>
                  <div>💎 <strong className="text-white/80">Syntax Tokens</strong><br />Collect JS keywords for XP</div>
                  <div>⚡ <strong className="text-white/80">Code Terminals</strong><br />Crack gates with typed JS logic</div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>



      {/* Comprehensive Lesson & Question Briefing Modal */}
      <AnimatePresence>
        {lessonModalOpen && (
          <motion.div
            key="lesson-briefing-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-lg p-3 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.94, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 280 }}
              className="glass rounded-3xl max-w-4xl w-full max-h-[92vh] border-2 border-cyan-500/50 shadow-2xl shadow-cyan-950/90 overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="bg-slate-950/95 px-6 sm:px-8 py-4 sm:py-5 border-b border-white/10 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="p-3 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 shadow-lg shadow-cyan-950/50">
                    <BookOpen className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-3 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 uppercase tracking-wider">
                        MISSION BRIEFING · LEVEL {def.id} OF {LEVEL_DEFS.length}
                      </span>
                    </div>
                    <h3 className="font-black text-white text-xl sm:text-2xl lg:text-3xl leading-tight">
                      {def.name} <span className="text-purple-300 font-mono text-sm sm:text-base font-semibold ml-2">({def.topic})</span>
                    </h3>
                  </div>
                </div>
                <button
                  onClick={() => closeBriefingAndFocus()}
                  className="text-white/40 hover:text-white hover:bg-white/10 p-2.5 rounded-2xl transition cursor-pointer"
                  title="Close (Esc)"
                >
                  <XCircle className="w-7 h-7 sm:w-8 sm:h-8" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="overflow-y-auto p-5 sm:p-8 space-y-6 text-left custom-scrollbar">
                {/* 1. What it's about / Concept & Code */}
                <div className="p-5 sm:p-6 rounded-2xl bg-purple-950/30 border border-purple-500/35 shadow-lg shadow-purple-950/30">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm sm:text-base font-black uppercase text-purple-300 tracking-wider flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-purple-400" />
                      1. The Core Concept
                    </h4>
                  </div>
                  <p className="text-white/90 text-sm sm:text-base lg:text-lg leading-relaxed mb-4">
                    {def.lesson.summary}
                  </p>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs sm:text-sm font-mono text-purple-300 font-semibold flex items-center gap-1.5">
                        <Code2 className="w-4 h-4 text-cyan-400" /> Example Syntax
                      </span>
                      <button
                        onClick={() => handleCopyCode(def.lesson.code)}
                        className="text-xs sm:text-sm px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition flex items-center gap-1.5 font-mono cursor-pointer"
                      >
                        {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedCode ? 'Copied!' : 'Copy Code'}
                      </button>
                    </div>
                    <div className="bg-slate-950/95 rounded-2xl p-4 sm:p-5 font-mono text-xs sm:text-sm border border-purple-500/25 text-cyan-300 overflow-x-auto shadow-inner">
                      <pre className="whitespace-pre leading-relaxed">
                        <code>{def.lesson.code}</code>
                      </pre>
                    </div>
                  </div>
                </div>

                {/* 2. What you have to do / Question & Mission */}
                <div className="p-5 sm:p-7 rounded-2xl bg-gradient-to-br from-cyan-950/50 via-slate-900/70 to-slate-950/90 border-2 border-cyan-500/40 shadow-xl shadow-cyan-950/40">
                  <h4 className="text-sm sm:text-base font-black uppercase text-cyan-300 tracking-wider mb-3.5 flex items-center gap-2">
                    <Target className="w-5 h-5 text-cyan-400" />
                    2. What You Have To Do
                  </h4>

                  {/* Question Box */}
                  <div className="bg-black/70 rounded-2xl p-4 sm:p-5 border-2 border-cyan-500/40 mb-4 shadow-inner">
                    <div className="text-xs font-mono font-bold text-cyan-400 mb-1.5 uppercase tracking-wider flex items-center gap-2">
                      <TerminalIcon className="w-4 h-4" /> Boot Challenge Question:
                    </div>
                    <p className="text-white font-extrabold text-base sm:text-xl lg:text-2xl leading-snug">
                      {def.challenge.prompt}
                    </p>
                  </div>

                  {/* Hint */}
                  <div className="flex items-start gap-3 text-xs sm:text-sm text-amber-200/95 bg-amber-500/15 border border-amber-500/30 p-3.5 sm:p-4 rounded-2xl mb-4">
                    <HelpCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-amber-300 font-bold text-sm sm:text-base">Hint:</strong> {def.challenge.hint}
                    </div>
                  </div>

                  {/* 3 Step Roadmap */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                    <div className="p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10">
                      <span className="font-bold text-cyan-300 text-sm sm:text-base flex items-center gap-1.5">
                        ⚡ Step 1: Unlock Runner
                      </span>
                      <p className="mt-1 text-white/70 leading-relaxed text-xs sm:text-sm">
                        Type the JavaScript answer into the Live JS Runner console at the bottom to boot your runner.
                      </p>
                    </div>
                    <div className="p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10">
                      <span className="font-bold text-purple-300 text-sm sm:text-base flex items-center gap-1.5">
                        🏃 Step 2: Parkour
                      </span>
                      <p className="mt-1 text-white/70 leading-relaxed text-xs sm:text-sm">
                        Use Arrow keys or typed commands (`jump()`, `moveRight(2)`) to jump across platforms.
                      </p>
                    </div>
                    <div className="p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10">
                      <span className="font-bold text-emerald-300 text-sm sm:text-base flex items-center gap-1.5">
                        🚪 Step 3: Exit Gate
                      </span>
                      <p className="mt-1 text-white/70 leading-relaxed text-xs sm:text-sm">
                        Gather syntax tokens for XP and reach the glowing gate to advance!
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div className="px-6 sm:px-8 py-4 sm:py-5 bg-slate-950/95 border-t border-white/10 flex flex-col sm:flex-row items-center gap-3 shrink-0">
                <button
                  onClick={() => closeBriefingAndFocus(def.challenge.commands[0])}
                  className="w-full sm:w-auto px-5 py-3 rounded-2xl glass border border-cyan-500/40 text-cyan-300 hover:text-white hover:bg-cyan-500/20 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                  title="Insert correct syntax into console"
                >
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  Paste Answer into Console
                </button>
                <button
                  onClick={() => closeBriefingAndFocus()}
                  className="w-full sm:flex-1 neon-btn py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-cyan-600 to-emerald-500 text-white font-extrabold text-sm sm:text-base lg:text-lg flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shadow-xl shadow-cyan-950/60"
                >
                  <Play className="w-5 h-5 fill-white" />
                  I'm Ready — Let's Solve It! 🚀
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {gamePhase === 'won' && (
          <motion.div key="won" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="glass p-8 rounded-3xl max-w-md w-full mx-4 text-center border border-cyan-500/30">
              <div className="text-6xl mb-3 animate-bounce">🏆⚡</div>
              <h2 className="text-3xl font-black text-white mb-1">Level Cleared!</h2>
              <p className="text-cyan-300 font-bold mb-1">{def.name}</p>
              <p className="text-white/50 text-xs mb-6">Topic Mastered: {def.topic}</p>
              <div className="flex justify-center gap-6 mb-8">
                <div className="flex items-center gap-2"><Timer className="w-5 h-5 text-cyan-400" /><span className="text-cyan-300 font-bold">{elapsedTime}s</span></div>
                <div className="flex items-center gap-2"><span className="text-yellow-400">💎</span><span className="text-yellow-300 font-bold">{coinsThisRun} tokens</span></div>
                <div className="flex items-center gap-2"><Zap className="w-5 h-5 text-purple-400" /><span className="text-purple-300 font-bold">{score.toLocaleString()} XP</span></div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setGamePhase('menu')}
                  className="flex-1 py-3 rounded-xl glass border border-white/10 text-white/70 font-semibold hover:bg-white/10 transition-all cursor-pointer">
                  Menu
                </button>
                <button onClick={() => startLevel(currentLevel + 1, lives)}
                  className="flex-1 neon-btn py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-bold flex items-center justify-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer">
                  Next Level <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {gamePhase === 'dead' && (
          <motion.div key="dead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="glass p-8 rounded-3xl max-w-sm w-full mx-4 text-center border border-red-500/30">
              <div className="text-6xl mb-3">💀</div>
              <h2 className="text-3xl font-black text-red-400 mb-1">Game Over</h2>
              <p className="text-white/40 mb-6">You ran out of lives on <br /><span className="text-white/60">{def.name}</span></p>
              <div className="flex gap-3">
                <button onClick={() => setGamePhase('menu')}
                  className="flex-1 py-3 rounded-xl glass border border-white/10 text-white/70 font-semibold hover:bg-white/10 transition-all cursor-pointer">
                  Menu
                </button>
                <button onClick={() => startLevel(currentLevel)}
                  className="flex-1 neon-btn py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold flex items-center justify-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer">
                  <RotateCcw className="w-4 h-4" /> Retry
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {gamePhase === 'complete' && (
          <motion.div key="complete" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl">
            <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', bounce: 0.4 }}
              className="glass p-10 rounded-3xl max-w-md w-full mx-4 text-center border-2 border-amber-400/50 shadow-2xl shadow-amber-950/50">
              <div className="text-7xl mb-4">👑⚡</div>
              <h2 className="text-4xl font-black mb-2 gradient-text">JS ARCHITECT!</h2>
              <p className="text-white/50 mb-2">All 15 JavaScript Levels Conquered</p>
              <p className="text-amber-300 font-bold text-2xl mb-8">Score: {score.toLocaleString()} XP</p>
              <div className="flex gap-3">
                <button onClick={() => { setScore(0); setLives(3); setCompletedLevels([]); setGamePhase('menu'); }}
                  className="flex-1 py-3 rounded-xl glass border border-white/10 text-white/70 font-semibold hover:bg-white/10 transition-all cursor-pointer">
                  Play Again
                </button>
                <button onClick={() => navigate('/')}
                  className="flex-1 neon-btn py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white font-bold hover:scale-105 transition-all cursor-pointer">
                  🏠 Home
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {gamePhase === 'playing' && (
        <div ref={containerRef} className="w-full max-w-[1440px] px-2 sm:px-6 flex flex-col items-center select-none pb-3">
          {/* Top Info Bar */}
          <div className="w-full flex items-center justify-between py-2 px-3 sm:px-4 glass rounded-2xl mb-2 border border-white/10 shadow-lg">
            <div className="flex items-center gap-2 sm:gap-3">
              <button onClick={() => setGamePhase('menu')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 hover:text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer">
                <ArrowLeft className="w-4 h-4" /> Menu
              </button>
              <div className="w-px h-5 bg-white/10" />
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 text-xs font-black border border-cyan-500/30">
                  L{def.id}
                </span>
                <span className="text-xs sm:text-sm font-bold text-white tracking-wide truncate max-w-[140px] sm:max-w-none">
                  {def.name}
                </span>
                <span className="hidden md:inline-flex px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {def.topic}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* JS Lesson & Terminal Quick Triggers */}
              <button
                onClick={() => setLessonModalOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 hover:text-white text-xs font-semibold transition cursor-pointer"
                title="View JavaScript Concept Guide"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">JS Guide</span>
              </button>

              {/* Runner status badge — no modal, boot is in the console below */}
              <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold ${
                stateRef.current?.runnerLocked
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 animate-pulse'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              }`}>
                <TerminalIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {stateRef.current?.runnerLocked ? '⚡ Boot required ↓' : '✅ Runner online'}
                </span>
              </div>

              <div className="flex gap-1 items-center ml-1">
                {[...Array(3)].map((_, i) => (
                  <Heart key={i} className={`w-4 h-4 sm:w-5 sm:h-5 transition-all ${i < lives ? 'text-red-500 fill-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]' : 'text-white/15'}`} />
                ))}
              </div>

              <div className="flex items-center gap-1 text-cyan-400 bg-cyan-950/40 px-2 py-1 rounded-xl border border-cyan-500/20">
                <Timer className="w-3.5 h-3.5" />
                <span className="text-xs sm:text-sm font-mono font-bold">{elapsedTime}s</span>
              </div>

              <div className="flex items-center gap-1 text-yellow-400 bg-yellow-950/40 px-2 py-1 rounded-xl border border-yellow-500/20">
                <Trophy className="w-3.5 h-3.5" />
                <span className="text-xs sm:text-sm font-bold">{score.toLocaleString()}</span>
              </div>

              <div className="flex items-center gap-1">
                <button onClick={() => startLevel(currentLevel, lives)}
                  className="p-1.5 sm:p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all cursor-pointer" title="Restart level">
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button onClick={toggleFullscreen}
                  className="p-1.5 sm:p-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 hover:text-cyan-300 border border-cyan-500/20 transition-all cursor-pointer" title="Toggle Fullscreen">
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Level Progress */}
          <div className="w-full mb-2 px-1">
            <div className="flex gap-1 sm:gap-1.5">
              {LEVEL_DEFS.map((_, i) => (
                <div key={i} className={`flex-1 h-1.5 rounded-full transition-all ${
                  i < currentLevel ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.5)]' : i === currentLevel ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]' : 'bg-white/10'
                }`} />
              ))}
            </div>
          </div>

          {/* Expansive Canvas Screen */}
          <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-cyan-950/60 border-2 border-cyan-500/30 w-full flex items-center justify-center bg-black/60">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="block w-full h-auto object-contain rounded-xl"
              style={{
                aspectRatio: '16/9',
                maxHeight: isFullscreen ? 'calc(100vh - 75px)' : 'calc(100vh - 220px)',
              }}
            />
            {/* Pill with JS topic and tips */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 glass rounded-full px-5 py-1.5 text-center pointer-events-none border border-cyan-500/20 shadow-lg flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <p className="text-white/90 text-xs font-semibold tracking-wide">
                <span className="text-cyan-300">{def.topic}</span> · {def.tips[0]}
              </p>
            </div>
          </div>

          {/* Live JavaScript Command Dock */}
          <div className="w-full mt-2.5 glass rounded-2xl border border-cyan-500/30 overflow-hidden shadow-xl shadow-cyan-950/50 flex flex-col">
            {/* Console Header & Quick Commands */}
            <div className="px-3 sm:px-4 py-2 bg-slate-950/85 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <TerminalIcon className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-mono font-bold tracking-wider text-cyan-300 uppercase">
                  Live JS Runner
                </span>
                <span className="text-[11px] text-white/40 hidden sm:inline">· Type commands or click chips to control player</span>
              </div>

              {/* Quick Command Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
                {[
                  { label: 'jump()', cmd: 'jump();' },
                  { label: 'moveRight(2)', cmd: 'moveRight(2);' },
                  { label: 'moveRight(3); jump()', cmd: 'moveRight(3); jump();' },
                  { label: 'moveLeft(2)', cmd: 'moveLeft(2);' },
                  { label: 'dash()', cmd: 'dash();' },
                ].map(({ label, cmd }) => (
                  <button
                    key={label}
                    onClick={() => runLiveCommand(cmd)}
                    className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/25 text-cyan-300 hover:text-white border border-cyan-500/30 transition cursor-pointer active:scale-95 shrink-0"
                    title={`Run ${cmd}`}
                  >
                    ⚡ {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Console Log Area */}
            <div
              ref={liveConsoleLogRef}
              className="px-4 py-2 font-mono text-xs space-y-1 overflow-y-auto max-h-20 bg-slate-950/95"
            >
              {liveHistory.map((item, idx) => (
                <div
                  key={idx}
                  className={`leading-relaxed ${
                    item.type === 'input'   ? 'text-cyan-200' :
                    item.type === 'success' ? 'text-emerald-400 font-semibold' :
                    item.type === 'error'   ? 'text-red-400' :
                    item.type === 'hint'    ? 'text-yellow-300/80' :
                                              'text-white/40'
                  }`}
                >
                  {item.text}
                </div>
              ))}
            </div>

            {/* Console Input Bar */}
            <div className="px-3 sm:px-4 py-2.5 bg-slate-900/90 border-t border-white/10 flex items-center gap-2">
              <span className="text-emerald-400 font-mono text-sm font-bold select-none shrink-0">$</span>
              <input
                ref={liveInputRef}
                type="text"
                value={liveCmd}
                onChange={e => setLiveCmd(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    runLiveCommand();
                  }
                }}
                placeholder="Type JS command: moveRight(2), jump(), dash(), or player.jump()…"
                className="flex-1 bg-transparent outline-none border-none text-cyan-100 font-mono text-xs sm:text-sm placeholder-white/25 caret-cyan-400"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                onClick={() => runLiveCommand()}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-mono text-xs font-bold transition shadow-md shadow-cyan-950/50 cursor-pointer shrink-0"
              >
                RUN ↵
              </button>
            </div>
          </div>

          {/* Touch Controls for Mobile */}
          <div className="flex gap-4 mt-3 md:hidden">
            {[['left', '⬅️'], ['jump', '⬆️'], ['right', '➡️']].map(([dir, icon]) => (
              <button key={dir}
                onPointerDown={() => handleTouch(dir, true)}
                onPointerUp={() => handleTouch(dir, false)}
                onPointerLeave={() => handleTouch(dir, false)}
                className="w-16 h-16 rounded-2xl glass border border-cyan-500/30 flex items-center justify-center text-2xl active:bg-cyan-500/20 select-none cursor-pointer">
                {icon}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
