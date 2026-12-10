import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, Pause, RotateCcw, StepForward, FastForward, CheckCircle2, 
  AlertTriangle, ArrowLeft, Volume2, VolumeX, Shield, Crosshair, 
  Code2, Sparkles, Trophy, Trash2, Plus, ChevronRight, ChevronDown, 
  Eye, Zap, Layers, RefreshCw, ThumbsUp, Save, Lock, Star, Database, HardDrive, Check
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { cyberAudio } from '../utils/cyberAudio';

// Storage key for persistent browser data
const STORAGE_KEY = 'vibeCode_blockly_save_v1';

function countTotalBlocks(blockList = []) {
  let count = 0;
  if (!Array.isArray(blockList)) return 0;
  for (const b of blockList) {
    if (!b) continue;
    count++;
    if (Array.isArray(b.children)) count += countTotalBlocks(b.children);
    if (Array.isArray(b.thenChildren)) count += countTotalBlocks(b.thenChildren);
    if (Array.isArray(b.elseChildren)) count += countTotalBlocks(b.elseChildren);
  }
  return count;
}

// ==========================================
// BLOCKLY ACTION LEVEL DEFINITIONS
// ==========================================
const BLOCKLY_LEVELS = [
  {
    id: 1,
    title: 'Target Practice',
    subtitle: 'Sequencing & Cannon Fire',
    objective: 'Blast the hostile drone blocking the corridor and reach the extraction pad.',
    hint: 'Move forward, fire cannon to destroy the drone, then move forward to the goal!',
    grid: { w: 8, h: 5 },
    startPos: { x: 1, y: 2, dir: 1 }, // 0: North, 1: East, 2: South, 3: West
    goalPos: { x: 6, y: 2 },
    walls: [
      { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 }, { x: 5, y: 1 }, { x: 6, y: 1 }, { x: 7, y: 1 },
      { x: 0, y: 3 }, { x: 1, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 4, y: 3 }, { x: 5, y: 3 }, { x: 6, y: 3 }, { x: 7, y: 3 }
    ],
    enemies: [{ x: 4, y: 2, hp: 1, id: 'e1' }],
    barrels: [],
    allowedBlocks: ['move', 'turn_left', 'turn_right', 'shoot', 'shield'],
    defaultBlocks: [
      { id: 'b1', type: 'move' },
      { id: 'b2', type: 'move' },
      { id: 'b3', type: 'shoot' },
      { id: 'b4', type: 'move' },
      { id: 'b5', type: 'move' }
    ]
  },
  {
    id: 2,
    title: 'The S-Turn Corridor',
    subtitle: 'Turning & Orientation',
    objective: 'Navigate through the zigzagging security corridor without crashing into walls.',
    hint: 'Use Turn Left and Turn Right blocks at each corner of the maze.',
    grid: { w: 7, h: 6 },
    startPos: { x: 1, y: 4, dir: 0 }, // Facing North
    goalPos: { x: 5, y: 1 },
    walls: [
      { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 0 }, { x: 6, y: 0 },
      { x: 0, y: 5 }, { x: 1, y: 5 }, { x: 2, y: 5 }, { x: 3, y: 5 }, { x: 4, y: 5 }, { x: 5, y: 5 }, { x: 6, y: 5 },
      { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 0, y: 3 }, { x: 0, y: 4 },
      { x: 6, y: 1 }, { x: 6, y: 2 }, { x: 6, y: 3 }, { x: 6, y: 4 },
      { x: 2, y: 2 }, { x: 2, y: 3 }, { x: 2, y: 4 },
      { x: 4, y: 1 }, { x: 4, y: 2 }, { x: 4, y: 3 }
    ],
    enemies: [],
    barrels: [],
    allowedBlocks: ['move', 'turn_left', 'turn_right', 'shoot', 'shield', 'repeat_while'],
    defaultBlocks: [
      { id: 'b1', type: 'move' },
      { id: 'b2', type: 'move' },
      { id: 'b3', type: 'turn_right' },
      { id: 'b4', type: 'move' },
      { id: 'b5', type: 'move' }
    ]
  },
  {
    id: 3,
    title: 'Explosive Chain Reaction',
    subtitle: 'Obstacle Demolition & Dash',
    objective: 'Detonate the explosive red fuel barrel from a safe distance to blast open the sealed vault door!',
    hint: 'Shooting the barrel will cause a shockwave that destroys nearby barriers.',
    grid: { w: 8, h: 5 },
    startPos: { x: 1, y: 2, dir: 1 },
    goalPos: { x: 6, y: 2 },
    walls: [
      { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 }, { x: 5, y: 1 }, { x: 6, y: 1 }, { x: 7, y: 1 },
      { x: 0, y: 3 }, { x: 1, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 4, y: 3 }, { x: 5, y: 3 }, { x: 6, y: 3 }, { x: 7, y: 3 },
      { x: 5, y: 2 } // Reinforced gate destroyed by barrel explosion
    ],
    enemies: [],
    barrels: [{ x: 4, y: 2, hp: 1, id: 'bar1' }],
    allowedBlocks: ['move', 'turn_left', 'turn_right', 'shoot', 'shield', 'repeat_while'],
    defaultBlocks: [
      { id: 'b1', type: 'move' },
      { id: 'b2', type: 'shoot' },
      { id: 'b3', type: 'move' },
      { id: 'b4', type: 'move' },
      { id: 'b5', type: 'move' }
    ]
  },
  {
    id: 4,
    title: 'Automated Patrol Loop',
    subtitle: 'Repeat While Loops',
    objective: 'Use a "Repeat While Not At Goal" loop to traverse the long corridor efficiently!',
    hint: 'Instead of adding 6 Move blocks, wrap 1 Move block inside "Repeat While (Not At Goal)"!',
    grid: { w: 9, h: 5 },
    startPos: { x: 1, y: 2, dir: 1 },
    goalPos: { x: 7, y: 2 },
    walls: [
      { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 }, { x: 5, y: 1 }, { x: 6, y: 1 }, { x: 7, y: 1 }, { x: 8, y: 1 },
      { x: 0, y: 3 }, { x: 1, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 4, y: 3 }, { x: 5, y: 3 }, { x: 6, y: 3 }, { x: 7, y: 3 }, { x: 8, y: 3 }
    ],
    enemies: [],
    barrels: [],
    allowedBlocks: ['move', 'turn_left', 'turn_right', 'shoot', 'repeat_while', 'if_enemy'],
    defaultBlocks: [
      {
        id: 'loop1',
        type: 'repeat_while',
        children: [
          { id: 'b1', type: 'move' }
        ]
      }
    ]
  },
  {
    id: 5,
    title: 'Autonomous Combat AI',
    subtitle: 'Conditionals (If / Else)',
    objective: 'Program an intelligent combat mech that shoots when an enemy is in sight, and advances when the path is clear!',
    hint: 'Put an "If Enemy Ahead -> Shoot, Else -> Move" block inside your repeat loop.',
    grid: { w: 8, h: 5 },
    startPos: { x: 1, y: 2, dir: 1 },
    goalPos: { x: 6, y: 2 },
    walls: [
      { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 }, { x: 5, y: 1 }, { x: 6, y: 1 }, { x: 7, y: 1 },
      { x: 0, y: 3 }, { x: 1, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 4, y: 3 }, { x: 5, y: 3 }, { x: 6, y: 3 }, { x: 7, y: 3 }
    ],
    enemies: [
      { x: 3, y: 2, hp: 1, id: 'e1' },
      { x: 5, y: 2, hp: 1, id: 'e2' }
    ],
    barrels: [],
    allowedBlocks: ['move', 'turn_left', 'turn_right', 'shoot', 'repeat_while', 'if_enemy', 'if_path'],
    defaultBlocks: [
      {
        id: 'loop1',
        type: 'repeat_while',
        children: [
          {
            id: 'if1',
            type: 'if_enemy',
            thenChildren: [{ id: 'b_s', type: 'shoot' }],
            elseChildren: [{ id: 'b_m', type: 'move' }]
          }
        ]
      }
    ]
  },
    // ── LEVEL 6 ─── "The Forked Junction" ─────────────────────────────
  {
    "id": 6,
    "title": "The Forked Junction",
    "subtitle": "Branching Decision",
    "objective": "Direct path east is blocked. Turn north into the access bypass, eliminate the sentry drone, and advance to extraction.",
    "hint": "Move forward, turn left into the bypass, fire cannon to destroy the sentry, then turn right to exit.",
    "grid": {
      "w": 9,
      "h": 7
    },
    "startPos": {
      "x": 1,
      "y": 5,
      "dir": 1
    },
    "goalPos": {
      "x": 7,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      }
    ],
    "enemies": [
      {
        "x": 4,
        "y": 1,
        "hp": 1,
        "id": "e1"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "shoot",
      "shield"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "move"
      },
      {
        "id": "b3",
        "type": "turn_left"
      },
      {
        "id": "b4",
        "type": "move"
      },
      {
        "id": "b5",
        "type": "shoot"
      }
    ]
  },

  // ── LEVEL 7 ─── "Perimeter Sweep" ─────────────────────────────
  {
    "id": 7,
    "title": "Perimeter Sweep",
    "subtitle": "U-Turn Patrol",
    "objective": "Follow the perimeter corridor around the central bunker. Neutralize both patrol drones stationed along the bends!",
    "hint": "Advance east, turn south around the corner, eliminate the drone, turn west, and clear the second sentry.",
    "grid": {
      "w": 8,
      "h": 8
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 1,
      "y": 6
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 1,
        "y": 7
      },
      {
        "x": 2,
        "y": 7
      },
      {
        "x": 3,
        "y": 7
      },
      {
        "x": 4,
        "y": 7
      },
      {
        "x": 5,
        "y": 7
      },
      {
        "x": 6,
        "y": 7
      },
      {
        "x": 7,
        "y": 7
      }
    ],
    "enemies": [
      {
        "x": 3,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 6,
        "y": 3,
        "hp": 1,
        "id": "e2"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "shoot",
      "shield"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "shoot"
      },
      {
        "id": "b3",
        "type": "move"
      },
      {
        "id": "b4",
        "type": "turn_right"
      }
    ]
  },

  // ── LEVEL 8 ─── "Serpentine Switchback" ─────────────────────────────
  {
    "id": 8,
    "title": "Serpentine Switchback",
    "subtitle": "Multi-Corner Sequencing",
    "objective": "Navigate through the snaking conduit. Watch your orientation as you round 4 alternating corners!",
    "hint": "East -> South -> West -> South -> East. Check your facing direction before each forward move.",
    "grid": {
      "w": 9,
      "h": 7
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 7,
      "y": 5
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      }
    ],
    "enemies": [
      {
        "x": 3,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 5,
        "y": 3,
        "hp": 1,
        "id": "e2"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "shoot",
      "shield"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "shoot"
      },
      {
        "id": "b2",
        "type": "move"
      },
      {
        "id": "b3",
        "type": "move"
      },
      {
        "id": "b4",
        "type": "turn_right"
      }
    ]
  },

  // ── LEVEL 9 ─── "Alcove Demolition" ─────────────────────────────
  {
    "id": 9,
    "title": "Alcove Demolition",
    "subtitle": "Angled Demolition",
    "objective": "The main blast gate is indestructible. Step into the firing alcove and detonate the fuel barrel to breach the gate!",
    "hint": "Move forward, turn right into the alcove, fire at the explosive red barrel, then advance through the breach.",
    "grid": {
      "w": 9,
      "h": 4
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 7,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 1,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      }
    ],
    "enemies": [],
    "barrels": [
      {
        "x": 4,
        "y": 2,
        "hp": 1,
        "id": "bar1"
      }
    ],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "shoot",
      "shield"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "turn_right"
      },
      {
        "id": "b3",
        "type": "shoot"
      },
      {
        "id": "b4",
        "type": "turn_left"
      },
      {
        "id": "b5",
        "type": "move"
      }
    ]
  },

  // ── LEVEL 10 ─── "The Right-Hand Rule" ─────────────────────────────
  {
    "id": 10,
    "title": "The Right-Hand Rule",
    "subtitle": "Algorithmic Maze Solving",
    "objective": "Navigate the winding maze using an autonomous rule: Repeat While { If Path Clear -> Move, Else -> Turn Right }!",
    "hint": "Notice that turning right whenever blocked naturally navigates inward to the central extraction terminal.",
    "grid": {
      "w": 9,
      "h": 8
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 4,
      "y": 4
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 1,
        "y": 7
      },
      {
        "x": 2,
        "y": 7
      },
      {
        "x": 3,
        "y": 7
      },
      {
        "x": 4,
        "y": 7
      },
      {
        "x": 5,
        "y": 7
      },
      {
        "x": 6,
        "y": 7
      },
      {
        "x": 7,
        "y": 7
      },
      {
        "x": 8,
        "y": 7
      }
    ],
    "enemies": [],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "repeat_while",
      "if_path"
    ],
    "defaultBlocks": [
      {
        "id": "loop1",
        "type": "repeat_while",
        "children": [
          {
            "id": "if1",
            "type": "if_path",
            "thenChildren": [
              {
                "id": "bm",
                "type": "move"
              }
            ],
            "elseChildren": [
              {
                "id": "bt",
                "type": "turn_right"
              }
            ]
          }
        ]
      }
    ]
  },

  // ── LEVEL 11 ─── "Check Your Corners" ─────────────────────────────
  {
    "id": 11,
    "title": "Check Your Corners",
    "subtitle": "Blind Corner Clearing",
    "objective": "Sentries are waiting behind blind alcoves. Turn and eliminate each hostile before stepping into their line of fire!",
    "hint": "Advance to each intersection, turn to face the enemy, fire cannon, then resume your path.",
    "grid": {
      "w": 9,
      "h": 7
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 0
    },
    "goalPos": {
      "x": 7,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      }
    ],
    "enemies": [
      {
        "x": 3,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 1,
        "y": 5,
        "hp": 1,
        "id": "e2"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "repeat_while",
      "if_enemy"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "turn_right"
      },
      {
        "id": "b3",
        "type": "shoot"
      },
      {
        "id": "b4",
        "type": "move"
      }
    ]
  },

  // ── LEVEL 12 ─── "The Concentric Spiral" ─────────────────────────────
  {
    "id": 12,
    "title": "The Concentric Spiral",
    "subtitle": "Inward Spiral Navigation",
    "objective": "Wind inward through concentric security rings to capture the central server node at the core!",
    "hint": "You can hardcode steps or use an autonomous loop: If Enemy -> Shoot, Else If Path -> Move, Else -> Turn Right.",
    "grid": {
      "w": 9,
      "h": 9
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 2
    },
    "goalPos": {
      "x": 4,
      "y": 4
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 2,
        "y": 7
      },
      {
        "x": 3,
        "y": 7
      },
      {
        "x": 4,
        "y": 7
      },
      {
        "x": 5,
        "y": 7
      },
      {
        "x": 6,
        "y": 7
      },
      {
        "x": 8,
        "y": 7
      },
      {
        "x": 0,
        "y": 8
      },
      {
        "x": 1,
        "y": 8
      },
      {
        "x": 2,
        "y": 8
      },
      {
        "x": 3,
        "y": 8
      },
      {
        "x": 4,
        "y": 8
      },
      {
        "x": 5,
        "y": 8
      },
      {
        "x": 6,
        "y": 8
      },
      {
        "x": 7,
        "y": 8
      },
      {
        "x": 8,
        "y": 8
      }
    ],
    "enemies": [
      {
        "x": 3,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 5,
        "y": 6,
        "hp": 1,
        "id": "e2"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "repeat_while",
      "if_enemy",
      "if_path"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "shoot"
      },
      {
        "id": "b3",
        "type": "move"
      },
      {
        "id": "b4",
        "type": "turn_left"
      }
    ]
  },

  // ── LEVEL 13 ─── "Crossfire Intersection" ─────────────────────────────
  {
    "id": 13,
    "title": "Crossfire Intersection",
    "subtitle": "Kinetic Barrier Defense",
    "objective": "Sentries cover perpendicular firing lanes. Raise your kinetic shield before crossing into open crosshairs!",
    "hint": "Activate shield() before stepping into the central open crossroads, then return fire.",
    "grid": {
      "w": 10,
      "h": 8
    },
    "startPos": {
      "x": 1,
      "y": 6,
      "dir": 0
    },
    "goalPos": {
      "x": 7,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 9,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 9,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 9,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 9,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 1,
        "y": 7
      },
      {
        "x": 2,
        "y": 7
      },
      {
        "x": 3,
        "y": 7
      },
      {
        "x": 4,
        "y": 7
      },
      {
        "x": 5,
        "y": 7
      },
      {
        "x": 6,
        "y": 7
      },
      {
        "x": 7,
        "y": 7
      },
      {
        "x": 8,
        "y": 7
      },
      {
        "x": 9,
        "y": 7
      }
    ],
    "enemies": [
      {
        "x": 3,
        "y": 3,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 5,
        "y": 5,
        "hp": 1,
        "id": "e2"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "repeat_while",
      "if_enemy"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "shield"
      },
      {
        "id": "b2",
        "type": "move"
      },
      {
        "id": "b3",
        "type": "move"
      },
      {
        "id": "b4",
        "type": "turn_right"
      }
    ]
  },

  // ── LEVEL 14 ─── "Dual Breaching Charges" ─────────────────────────────
  {
    "id": 14,
    "title": "Dual Breaching Charges",
    "subtitle": "Two-Stage Demolition",
    "objective": "Two reinforced blast doors seal the vault corridors. Detonate both fuel barrels in sequence to reach the terminal!",
    "hint": "Fire at Barrel 1 from the entrance corridor to open the first gate. Navigate inside, then blast Barrel 2.",
    "grid": {
      "w": 10,
      "h": 6
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 8,
      "y": 4
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 9,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 9,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 9,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 9,
        "y": 5
      }
    ],
    "enemies": [],
    "barrels": [
      {
        "x": 3,
        "y": 2,
        "hp": 1,
        "id": "bar1"
      },
      {
        "x": 7,
        "y": 2,
        "hp": 1,
        "id": "bar2"
      }
    ],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "repeat_while"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "shoot"
      },
      {
        "id": "b3",
        "type": "move"
      },
      {
        "id": "b4",
        "type": "turn_right"
      }
    ]
  },

  // ── LEVEL 15 ─── "Autonomous Sentry Hunt" ─────────────────────────────
  {
    "id": 15,
    "title": "Autonomous Sentry Hunt",
    "subtitle": "Full Tactical AI Loop",
    "objective": "Sentries patrol multiple branching corridors. Build an autonomous hunt loop to eliminate all threats while advancing!",
    "hint": "Wrap: If Enemy -> Shoot, Else: { If Path Clear -> Move, Else -> Turn Right } inside Repeat While.",
    "grid": {
      "w": 10,
      "h": 8
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 2
    },
    "goalPos": {
      "x": 8,
      "y": 6
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 9,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 9,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 9,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 9,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 1,
        "y": 7
      },
      {
        "x": 2,
        "y": 7
      },
      {
        "x": 3,
        "y": 7
      },
      {
        "x": 4,
        "y": 7
      },
      {
        "x": 5,
        "y": 7
      },
      {
        "x": 6,
        "y": 7
      },
      {
        "x": 7,
        "y": 7
      },
      {
        "x": 8,
        "y": 7
      },
      {
        "x": 9,
        "y": 7
      }
    ],
    "enemies": [
      {
        "x": 8,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 6,
        "y": 3,
        "hp": 1,
        "id": "e2"
      },
      {
        "x": 5,
        "y": 6,
        "hp": 1,
        "id": "e3"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "shoot",
      "repeat_while",
      "if_enemy",
      "if_path"
    ],
    "defaultBlocks": [
      {
        "id": "loop1",
        "type": "repeat_while",
        "children": [
          {
            "id": "if1",
            "type": "if_enemy",
            "thenChildren": [
              {
                "id": "bs",
                "type": "shoot"
              }
            ],
            "elseChildren": [
              {
                "id": "if2",
                "type": "if_path",
                "thenChildren": [
                  {
                    "id": "bm",
                    "type": "move"
                  }
                ],
                "elseChildren": [
                  {
                    "id": "bt",
                    "type": "turn_right"
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  // ── LEVEL 16 ─── "The Corkscrew Descent" ─────────────────────────────
  {
    "id": 16,
    "title": "The Corkscrew Descent",
    "subtitle": "Repeat N Times Loop",
    "objective": "Descend the stepped staircase. Use Repeat Times (count: 3) to execute the recurring step sequence efficiently!",
    "hint": "Identify the pattern: Move, Turn Right, Move, Turn Left. Wrap it in a Repeat 3 Times block!",
    "grid": {
      "w": 8,
      "h": 9
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 2
    },
    "goalPos": {
      "x": 6,
      "y": 7
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 4,
        "y": 7
      },
      {
        "x": 7,
        "y": 7
      },
      {
        "x": 0,
        "y": 8
      },
      {
        "x": 1,
        "y": 8
      },
      {
        "x": 2,
        "y": 8
      },
      {
        "x": 3,
        "y": 8
      },
      {
        "x": 4,
        "y": 8
      },
      {
        "x": 5,
        "y": 8
      },
      {
        "x": 6,
        "y": 8
      },
      {
        "x": 7,
        "y": 8
      }
    ],
    "enemies": [],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "repeat_times",
      "repeat_while"
    ],
    "defaultBlocks": [
      {
        "id": "rep1",
        "type": "repeat_times",
        "count": 3,
        "children": [
          {
            "id": "b1",
            "type": "move"
          },
          {
            "id": "b2",
            "type": "turn_right"
          }
        ]
      }
    ]
  },

  // ── LEVEL 17 ─── "Flanking Maneuver" ─────────────────────────────
  {
    "id": 17,
    "title": "Flanking Maneuver",
    "subtitle": "Tactical Angle of Attack",
    "objective": "A fortified turret covers the direct north corridor with armor plating. Flank around the southern pillars for a rear strike!",
    "hint": "You cannot shoot through walls! Circle through the lower gallery to shoot the turret from its unshielded flank.",
    "grid": {
      "w": 9,
      "h": 7
    },
    "startPos": {
      "x": 1,
      "y": 5,
      "dir": 1
    },
    "goalPos": {
      "x": 7,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      }
    ],
    "enemies": [
      {
        "x": 4,
        "y": 3,
        "hp": 1,
        "id": "e1"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "shoot",
      "shield"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "move"
      },
      {
        "id": "b3",
        "type": "move"
      },
      {
        "id": "b4",
        "type": "turn_left"
      }
    ]
  },

  // ── LEVEL 18 ─── "The Left-Hand Labyrinth" ─────────────────────────────
  {
    "id": 18,
    "title": "The Left-Hand Labyrinth",
    "subtitle": "Sensor Inversion",
    "objective": "This labyrinth is built with right-side dead ends that trap right-hand followers! Use if_path_left to solve it cleanly.",
    "hint": "Inside Repeat While: If Path Left -> Turn Left & Move; Else If Path Clear -> Move; Else -> Turn Right.",
    "grid": {
      "w": 9,
      "h": 9
    },
    "startPos": {
      "x": 5,
      "y": 7,
      "dir": 0
    },
    "goalPos": {
      "x": 3,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 6,
        "y": 7
      },
      {
        "x": 8,
        "y": 7
      },
      {
        "x": 0,
        "y": 8
      },
      {
        "x": 1,
        "y": 8
      },
      {
        "x": 2,
        "y": 8
      },
      {
        "x": 3,
        "y": 8
      },
      {
        "x": 4,
        "y": 8
      },
      {
        "x": 5,
        "y": 8
      },
      {
        "x": 6,
        "y": 8
      },
      {
        "x": 7,
        "y": 8
      },
      {
        "x": 8,
        "y": 8
      }
    ],
    "enemies": [],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "repeat_while",
      "if_path_left",
      "if_path"
    ],
    "defaultBlocks": [
      {
        "id": "loop1",
        "type": "repeat_while",
        "children": [
          {
            "id": "if_l",
            "type": "if_path_left",
            "thenChildren": [
              {
                "id": "tl",
                "type": "turn_left"
              },
              {
                "id": "mv",
                "type": "move"
              }
            ],
            "elseChildren": [
              {
                "id": "if_f",
                "type": "if_path",
                "thenChildren": [
                  {
                    "id": "mf",
                    "type": "move"
                  }
                ],
                "elseChildren": [
                  {
                    "id": "tr",
                    "type": "turn_right"
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  // ── LEVEL 19 ─── "Reverse Gear Protocol" ─────────────────────────────
  {
    "id": 19,
    "title": "Reverse Gear Protocol",
    "subtitle": "Reverse Maneuvers",
    "objective": "Advance into the narrow alcove to eliminate the sentry, then use move_backward to back out without turning around!",
    "hint": "Entering the alcove faces east. Fire cannon, then use move_backward twice to back into the main corridor.",
    "grid": {
      "w": 9,
      "h": 5
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 7,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      }
    ],
    "enemies": [
      {
        "x": 4,
        "y": 3,
        "hp": 1,
        "id": "e1"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "move_backward",
      "turn_left",
      "turn_right",
      "shoot"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "turn_right"
      },
      {
        "id": "b3",
        "type": "move"
      },
      {
        "id": "b4",
        "type": "shoot"
      },
      {
        "id": "b5",
        "type": "move_backward"
      }
    ]
  },

  // ── LEVEL 20 ─── "Rocket Dash Highway" ─────────────────────────────
  {
    "id": 20,
    "title": "Rocket Dash Highway",
    "subtitle": "Burst Propulsion",
    "objective": "The power corridor is 10 tiles long with exposed laser tripwires. Use rocket dash(2) to cross double gaps instantly!",
    "hint": "Dash covers 2 tiles in a single burst. Chain dash and move blocks to traverse the corridor in minimal steps.",
    "grid": {
      "w": 11,
      "h": 5
    },
    "startPos": {
      "x": 1,
      "y": 2,
      "dir": 1
    },
    "goalPos": {
      "x": 9,
      "y": 2
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 10,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 10,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 10,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 9,
        "y": 4
      },
      {
        "x": 10,
        "y": 4
      }
    ],
    "enemies": [
      {
        "x": 5,
        "y": 2,
        "hp": 1,
        "id": "e1"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "shoot",
      "shield"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "dash"
      },
      {
        "id": "b2",
        "type": "shoot"
      },
      {
        "id": "b3",
        "type": "dash"
      },
      {
        "id": "b4",
        "type": "dash"
      }
    ]
  },

  // ── LEVEL 21 ─── "EMP Sector Alpha" ─────────────────────────────
  {
    "id": 21,
    "title": "EMP Sector Alpha",
    "subtitle": "Area-of-Effect Surge",
    "objective": "Three sentries cluster around the central relay. Move into range (2 tiles) and discharge a 360° EMP blast to disable all three!",
    "hint": "Single cannon shots are too slow. Reach the junction and fire emp_blast() to wipe out all adjacent drones in one shockwave.",
    "grid": {
      "w": 8,
      "h": 5
    },
    "startPos": {
      "x": 1,
      "y": 2,
      "dir": 1
    },
    "goalPos": {
      "x": 6,
      "y": 2
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      }
    ],
    "enemies": [
      {
        "x": 4,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 4,
        "y": 2,
        "hp": 1,
        "id": "e2"
      },
      {
        "x": 4,
        "y": 3,
        "hp": 1,
        "id": "e3"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "emp_blast",
      "shoot",
      "shield"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "move"
      },
      {
        "id": "b3",
        "type": "emp_blast"
      },
      {
        "id": "b4",
        "type": "move"
      }
    ]
  },

  // ── LEVEL 22 ─── "Twin Core Demolition" ─────────────────────────────
  {
    "id": 22,
    "title": "Twin Core Demolition",
    "subtitle": "Multi-Chamber Breach",
    "objective": "Two explosive barrels power the security gates. Detonate Barrel 1 to open the western wing, then blast Barrel 2 for extraction.",
    "hint": "Shoot barrel 1, advance into the corridor, turn south and shoot barrel 2 to blow open the final gate.",
    "grid": {
      "w": 11,
      "h": 6
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 9,
      "y": 4
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 10,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 10,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 10,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 10,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 10,
        "y": 5
      }
    ],
    "enemies": [],
    "barrels": [
      {
        "x": 3,
        "y": 2,
        "hp": 1,
        "id": "bar1"
      },
      {
        "x": 7,
        "y": 2,
        "hp": 1,
        "id": "bar2"
      }
    ],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "repeat_while"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "shoot"
      },
      {
        "id": "b3",
        "type": "move"
      },
      {
        "id": "b4",
        "type": "turn_right"
      }
    ]
  },

  // ── LEVEL 23 ─── "The Zigzag Gauntlet" ─────────────────────────────
  {
    "id": 23,
    "title": "The Zigzag Gauntlet",
    "subtitle": "Sharp Maneuvering",
    "objective": "Navigate a tight zigzag conduit under fire from drones stationed in crossway niches.",
    "hint": "Turn to face each niche, shoot the drone, then execute your turn back onto the main pipeline.",
    "grid": {
      "w": 11,
      "h": 7
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 2
    },
    "goalPos": {
      "x": 9,
      "y": 5
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 5,
        "y": 1
      },
      {
        "x": 10,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 10,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 10,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 10,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 10,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 9,
        "y": 6
      },
      {
        "x": 10,
        "y": 6
      }
    ],
    "enemies": [
      {
        "x": 4,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 5,
        "y": 3,
        "hp": 1,
        "id": "e2"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "repeat_while"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "turn_left"
      },
      {
        "id": "b3",
        "type": "shoot"
      },
      {
        "id": "b4",
        "type": "move"
      }
    ]
  },

  // ── LEVEL 24 ─── "Bridge Crossfire" ─────────────────────────────
  {
    "id": 24,
    "title": "Bridge Crossfire",
    "subtitle": "Suspension Bridge Crossing",
    "objective": "Cross the narrow single-tile suspension bridge connecting two fortresses while dodging sniper drone crossfire!",
    "hint": "Raise your kinetic barrier with shield(), then rocket dash(2) across the bridge into fortress cover.",
    "grid": {
      "w": 11,
      "h": 8
    },
    "startPos": {
      "x": 1,
      "y": 2,
      "dir": 0
    },
    "goalPos": {
      "x": 9,
      "y": 2
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 10,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 10,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 10,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 10,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 10,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 10,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 1,
        "y": 7
      },
      {
        "x": 2,
        "y": 7
      },
      {
        "x": 3,
        "y": 7
      },
      {
        "x": 4,
        "y": 7
      },
      {
        "x": 5,
        "y": 7
      },
      {
        "x": 6,
        "y": 7
      },
      {
        "x": 7,
        "y": 7
      },
      {
        "x": 8,
        "y": 7
      },
      {
        "x": 9,
        "y": 7
      },
      {
        "x": 10,
        "y": 7
      }
    ],
    "enemies": [
      {
        "x": 5,
        "y": 4,
        "hp": 1,
        "id": "e1"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "shoot",
      "shield"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "shield"
      },
      {
        "id": "b2",
        "type": "move"
      },
      {
        "id": "b3",
        "type": "turn_right"
      },
      {
        "id": "b4",
        "type": "dash"
      }
    ]
  },

  // ── LEVEL 25 ─── "Demolition & Retreat" ─────────────────────────────
  {
    "id": 25,
    "title": "Demolition & Retreat",
    "subtitle": "Close-Quarters Breaching",
    "objective": "Shoot the fuel barrel to breach the security bulkhead, then immediately reverse out to take the newly opened corridor!",
    "hint": "Use shoot to ignite the barrel, move_backward to retreat, turn right, and enter the newly opened pathway.",
    "grid": {
      "w": 10,
      "h": 6
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 8,
      "y": 4
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 9,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 9,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 9,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 9,
        "y": 5
      }
    ],
    "enemies": [],
    "barrels": [
      {
        "x": 3,
        "y": 2,
        "hp": 1,
        "id": "bar1"
      }
    ],
    "allowedBlocks": [
      "move",
      "move_backward",
      "dash",
      "turn_left",
      "turn_right",
      "shoot",
      "shield"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "turn_right"
      },
      {
        "id": "b3",
        "type": "shoot"
      },
      {
        "id": "b4",
        "type": "move_backward"
      }
    ]
  },

  // ── LEVEL 26 ─── "The H-Block Compound" ─────────────────────────────
  {
    "id": 26,
    "title": "The H-Block Compound",
    "subtitle": "Dual-Chamber Assault",
    "objective": "Two large chambers connected by a narrow central choke point. Clear both garrison drones to secure the compound!",
    "hint": "Clear Chamber 1, align with the central corridor, neutralize the choke guard, and sweep into Chamber 2.",
    "grid": {
      "w": 11,
      "h": 7
    },
    "startPos": {
      "x": 1,
      "y": 2,
      "dir": 0
    },
    "goalPos": {
      "x": 9,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 6,
        "y": 1
      },
      {
        "x": 10,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 10,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 10,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 10,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 10,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 9,
        "y": 6
      },
      {
        "x": 10,
        "y": 6
      }
    ],
    "enemies": [
      {
        "x": 4,
        "y": 5,
        "hp": 1,
        "id": "e1"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "repeat_while",
      "if_enemy",
      "if_path"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "shoot"
      },
      {
        "id": "b3",
        "type": "move"
      },
      {
        "id": "b4",
        "type": "turn_right"
      }
    ]
  },

  // ── LEVEL 27 ─── "Pinwheel Station" ─────────────────────────────
  {
    "id": 27,
    "title": "Pinwheel Station",
    "subtitle": "Rotational Symmetry Maze",
    "objective": "A 4-way rotational space station. Hostiles defend every arm — navigate the clockwise perimeter into the central hub!",
    "hint": "Follow the perimeter arms in sequence. Eliminate sentries from distance before rounding each turbine arm.",
    "grid": {
      "w": 11,
      "h": 11
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 6,
      "y": 4
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 6,
        "y": 1
      },
      {
        "x": 10,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 10,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 10,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 10,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 10,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 10,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 2,
        "y": 7
      },
      {
        "x": 6,
        "y": 7
      },
      {
        "x": 10,
        "y": 7
      },
      {
        "x": 0,
        "y": 8
      },
      {
        "x": 1,
        "y": 8
      },
      {
        "x": 2,
        "y": 8
      },
      {
        "x": 4,
        "y": 8
      },
      {
        "x": 6,
        "y": 8
      },
      {
        "x": 7,
        "y": 8
      },
      {
        "x": 8,
        "y": 8
      },
      {
        "x": 9,
        "y": 8
      },
      {
        "x": 10,
        "y": 8
      },
      {
        "x": 0,
        "y": 9
      },
      {
        "x": 4,
        "y": 9
      },
      {
        "x": 10,
        "y": 9
      },
      {
        "x": 0,
        "y": 10
      },
      {
        "x": 1,
        "y": 10
      },
      {
        "x": 2,
        "y": 10
      },
      {
        "x": 3,
        "y": 10
      },
      {
        "x": 4,
        "y": 10
      },
      {
        "x": 5,
        "y": 10
      },
      {
        "x": 6,
        "y": 10
      },
      {
        "x": 7,
        "y": 10
      },
      {
        "x": 8,
        "y": 10
      },
      {
        "x": 9,
        "y": 10
      },
      {
        "x": 10,
        "y": 10
      }
    ],
    "enemies": [
      {
        "x": 3,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 7,
        "y": 9,
        "hp": 1,
        "id": "e2"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "repeat_while",
      "if_enemy",
      "if_path"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "shoot"
      },
      {
        "id": "b2",
        "type": "move"
      },
      {
        "id": "b3",
        "type": "move"
      },
      {
        "id": "b4",
        "type": "turn_right"
      }
    ]
  },

  // ── LEVEL 28 ─── "EMP Storm Corridor" ─────────────────────────────
  {
    "id": 28,
    "title": "EMP Storm Corridor",
    "subtitle": "Chained Shockwave Tactics",
    "objective": "Two swarms of sentinel drones guard the central generator hallway. Execute two timed EMP bursts to clear both squads!",
    "hint": "Advance into Swarm 1 -> EMP blast -> Rocket Dash across the open bridge -> EMP blast Swarm 2 -> Goal!",
    "grid": {
      "w": 13,
      "h": 5
    },
    "startPos": {
      "x": 1,
      "y": 2,
      "dir": 1
    },
    "goalPos": {
      "x": 11,
      "y": 2
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 11,
        "y": 0
      },
      {
        "x": 12,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 12,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 12,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 12,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 9,
        "y": 4
      },
      {
        "x": 10,
        "y": 4
      },
      {
        "x": 11,
        "y": 4
      },
      {
        "x": 12,
        "y": 4
      }
    ],
    "enemies": [
      {
        "x": 5,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 9,
        "y": 1,
        "hp": 1,
        "id": "e2"
      },
      {
        "x": 5,
        "y": 2,
        "hp": 1,
        "id": "e3"
      },
      {
        "x": 9,
        "y": 2,
        "hp": 1,
        "id": "e4"
      },
      {
        "x": 5,
        "y": 3,
        "hp": 1,
        "id": "e5"
      },
      {
        "x": 9,
        "y": 3,
        "hp": 1,
        "id": "e6"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "emp_blast",
      "shoot",
      "shield"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "move"
      },
      {
        "id": "b3",
        "type": "emp_blast"
      },
      {
        "id": "b4",
        "type": "dash"
      },
      {
        "id": "b5",
        "type": "dash"
      },
      {
        "id": "b6",
        "type": "emp_blast"
      }
    ]
  },

  // ── LEVEL 29 ─── "The Fortress Courtyard" ─────────────────────────────
  {
    "id": 29,
    "title": "The Fortress Courtyard",
    "subtitle": "Cover & Flanking Operations",
    "objective": "Heavy blast pillars provide tactical cover. Shield up when crossing open sightlines, flank stationary turrets.",
    "hint": "Use pillars to break line of sight. Raise shield before crossing corridors covered by multiple guards.",
    "grid": {
      "w": 11,
      "h": 7
    },
    "startPos": {
      "x": 1,
      "y": 2,
      "dir": 0
    },
    "goalPos": {
      "x": 9,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 10,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 10,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 10,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 10,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 10,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 9,
        "y": 6
      },
      {
        "x": 10,
        "y": 6
      }
    ],
    "enemies": [
      {
        "x": 6,
        "y": 2,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 4,
        "y": 5,
        "hp": 1,
        "id": "e2"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "emp_blast",
      "repeat_while",
      "if_enemy",
      "if_path"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "shield"
      },
      {
        "id": "b3",
        "type": "move"
      },
      {
        "id": "b4",
        "type": "shoot"
      }
    ]
  },

  // ── LEVEL 30 ─── "Sub-Level Zero" ─────────────────────────────
  {
    "id": 30,
    "title": "Sub-Level Zero",
    "subtitle": "Subterranean Perimeter",
    "objective": "Underground bunker with sealed blast doors and barrel detonators. Blow the security gates and fight your way to the vault!",
    "hint": "Shoot barrel 1 to breach the north corridor, eliminate the patrol drone, then blast barrel 2 to access extraction.",
    "grid": {
      "w": 12,
      "h": 6
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 10,
      "y": 4
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 11,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 11,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 11,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 11,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 11,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 10,
        "y": 5
      },
      {
        "x": 11,
        "y": 5
      }
    ],
    "enemies": [
      {
        "x": 7,
        "y": 1,
        "hp": 1,
        "id": "e1"
      }
    ],
    "barrels": [
      {
        "x": 3,
        "y": 2,
        "hp": 1,
        "id": "bar1"
      },
      {
        "x": 7,
        "y": 2,
        "hp": 1,
        "id": "bar2"
      }
    ],
    "allowedBlocks": [
      "move",
      "dash",
      "move_backward",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "repeat_while",
      "if_enemy"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "shoot"
      },
      {
        "id": "b3",
        "type": "move"
      },
      {
        "id": "b4",
        "type": "turn_right"
      }
    ]
  },

  // ── LEVEL 31 ─── "The Double Helix" ─────────────────────────────
  {
    "id": 31,
    "title": "The Double Helix",
    "subtitle": "Intertwined Conduits",
    "objective": "Two intertwined conduits spiral together. One leads to a reinforced dead end; the other leads directly to extraction!",
    "hint": "Study the layout: taking the outer perimeter branch bypasses the magnetic dead end completely.",
    "grid": {
      "w": 12,
      "h": 11
    },
    "startPos": {
      "x": 1,
      "y": 9,
      "dir": 0
    },
    "goalPos": {
      "x": 4,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 11,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 11,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 11,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 9,
        "y": 3
      },
      {
        "x": 11,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 9,
        "y": 4
      },
      {
        "x": 11,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 11,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 9,
        "y": 6
      },
      {
        "x": 11,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 2,
        "y": 7
      },
      {
        "x": 7,
        "y": 7
      },
      {
        "x": 9,
        "y": 7
      },
      {
        "x": 11,
        "y": 7
      },
      {
        "x": 0,
        "y": 8
      },
      {
        "x": 2,
        "y": 8
      },
      {
        "x": 3,
        "y": 8
      },
      {
        "x": 4,
        "y": 8
      },
      {
        "x": 5,
        "y": 8
      },
      {
        "x": 7,
        "y": 8
      },
      {
        "x": 9,
        "y": 8
      },
      {
        "x": 11,
        "y": 8
      },
      {
        "x": 0,
        "y": 9
      },
      {
        "x": 9,
        "y": 9
      },
      {
        "x": 11,
        "y": 9
      },
      {
        "x": 0,
        "y": 10
      },
      {
        "x": 1,
        "y": 10
      },
      {
        "x": 2,
        "y": 10
      },
      {
        "x": 3,
        "y": 10
      },
      {
        "x": 4,
        "y": 10
      },
      {
        "x": 5,
        "y": 10
      },
      {
        "x": 6,
        "y": 10
      },
      {
        "x": 7,
        "y": 10
      },
      {
        "x": 8,
        "y": 10
      },
      {
        "x": 9,
        "y": 10
      },
      {
        "x": 10,
        "y": 10
      },
      {
        "x": 11,
        "y": 10
      }
    ],
    "enemies": [
      {
        "x": 5,
        "y": 7,
        "hp": 1,
        "id": "e1"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "repeat_while",
      "if_path",
      "if_enemy"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "move"
      },
      {
        "id": "b3",
        "type": "turn_right"
      }
    ]
  },

  // ── LEVEL 32 ─── "Overlapping Crosshairs" ─────────────────────────────
  {
    "id": 32,
    "title": "Overlapping Crosshairs",
    "subtitle": "Intersecting Defense Grid",
    "objective": "Four sentries hold intersecting firing lanes across the grand gallery. Use kinetic shields and tactical cover to advance!",
    "hint": "Shield up before entering the central gallery, then eliminate guards one by one from behind blast pillars.",
    "grid": {
      "w": 13,
      "h": 8
    },
    "startPos": {
      "x": 1,
      "y": 2,
      "dir": 0
    },
    "goalPos": {
      "x": 11,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 11,
        "y": 0
      },
      {
        "x": 12,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 12,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 12,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 12,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 9,
        "y": 4
      },
      {
        "x": 11,
        "y": 4
      },
      {
        "x": 12,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 12,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 12,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 1,
        "y": 7
      },
      {
        "x": 2,
        "y": 7
      },
      {
        "x": 3,
        "y": 7
      },
      {
        "x": 4,
        "y": 7
      },
      {
        "x": 5,
        "y": 7
      },
      {
        "x": 6,
        "y": 7
      },
      {
        "x": 7,
        "y": 7
      },
      {
        "x": 8,
        "y": 7
      },
      {
        "x": 9,
        "y": 7
      },
      {
        "x": 10,
        "y": 7
      },
      {
        "x": 11,
        "y": 7
      },
      {
        "x": 12,
        "y": 7
      }
    ],
    "enemies": [
      {
        "x": 6,
        "y": 2,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 4,
        "y": 5,
        "hp": 1,
        "id": "e2"
      },
      {
        "x": 8,
        "y": 5,
        "hp": 1,
        "id": "e3"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "turn_around",
      "shoot",
      "shield",
      "emp_blast",
      "repeat_while"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "shield"
      },
      {
        "id": "b2",
        "type": "move"
      },
      {
        "id": "b3",
        "type": "shoot"
      }
    ]
  },

  // ── LEVEL 33 ─── "Tri-Gate Reactor" ─────────────────────────────
  {
    "id": 33,
    "title": "Tri-Gate Reactor",
    "subtitle": "Three-Stage Blast Protocol",
    "objective": "Three armored gates lock the reactor core. Detonate all three fuel barrels in sequence across three facility wings!",
    "hint": "Blow Gate 1 at the entrance, sweep through the corridor to blow Gate 2, then detonate Barrel 3 to open the core extraction pad.",
    "grid": {
      "w": 13,
      "h": 5
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 11,
      "y": 3
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 11,
        "y": 0
      },
      {
        "x": 12,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 12,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 12,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 12,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 9,
        "y": 4
      },
      {
        "x": 10,
        "y": 4
      },
      {
        "x": 11,
        "y": 4
      },
      {
        "x": 12,
        "y": 4
      }
    ],
    "enemies": [],
    "barrels": [
      {
        "x": 3,
        "y": 2,
        "hp": 1,
        "id": "bar1"
      },
      {
        "x": 7,
        "y": 2,
        "hp": 1,
        "id": "bar2"
      },
      {
        "x": 11,
        "y": 2,
        "hp": 1,
        "id": "bar3"
      }
    ],
    "allowedBlocks": [
      "move",
      "dash",
      "move_backward",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "repeat_while"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "shoot"
      },
      {
        "id": "b3",
        "type": "move"
      }
    ]
  },

  // ── LEVEL 34 ─── "Algorithmic Maze Master" ─────────────────────────────
  {
    "id": 34,
    "title": "Algorithmic Maze Master",
    "subtitle": "Full Autonomous AI",
    "objective": "A sprawling labyrinth with multiple turns and sentries. Solve it autonomously using nested conditional logic!",
    "hint": "Nest: If Enemy -> Shoot, Else: { If Path Left -> Turn Left & Move, Else: { If Path Clear -> Move, Else -> Turn Right } }.",
    "grid": {
      "w": 13,
      "h": 11
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 2
    },
    "goalPos": {
      "x": 11,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 11,
        "y": 0
      },
      {
        "x": 12,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 12,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 10,
        "y": 2
      },
      {
        "x": 12,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 10,
        "y": 3
      },
      {
        "x": 12,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 10,
        "y": 4
      },
      {
        "x": 12,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 10,
        "y": 5
      },
      {
        "x": 12,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 10,
        "y": 6
      },
      {
        "x": 12,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 2,
        "y": 7
      },
      {
        "x": 4,
        "y": 7
      },
      {
        "x": 5,
        "y": 7
      },
      {
        "x": 6,
        "y": 7
      },
      {
        "x": 8,
        "y": 7
      },
      {
        "x": 10,
        "y": 7
      },
      {
        "x": 12,
        "y": 7
      },
      {
        "x": 0,
        "y": 8
      },
      {
        "x": 2,
        "y": 8
      },
      {
        "x": 8,
        "y": 8
      },
      {
        "x": 10,
        "y": 8
      },
      {
        "x": 12,
        "y": 8
      },
      {
        "x": 0,
        "y": 9
      },
      {
        "x": 2,
        "y": 9
      },
      {
        "x": 3,
        "y": 9
      },
      {
        "x": 4,
        "y": 9
      },
      {
        "x": 5,
        "y": 9
      },
      {
        "x": 6,
        "y": 9
      },
      {
        "x": 7,
        "y": 9
      },
      {
        "x": 8,
        "y": 9
      },
      {
        "x": 10,
        "y": 9
      },
      {
        "x": 12,
        "y": 9
      },
      {
        "x": 0,
        "y": 10
      },
      {
        "x": 1,
        "y": 10
      },
      {
        "x": 2,
        "y": 10
      },
      {
        "x": 3,
        "y": 10
      },
      {
        "x": 4,
        "y": 10
      },
      {
        "x": 5,
        "y": 10
      },
      {
        "x": 6,
        "y": 10
      },
      {
        "x": 7,
        "y": 10
      },
      {
        "x": 8,
        "y": 10
      },
      {
        "x": 9,
        "y": 10
      },
      {
        "x": 10,
        "y": 10
      },
      {
        "x": 11,
        "y": 10
      },
      {
        "x": 12,
        "y": 10
      }
    ],
    "enemies": [
      {
        "x": 8,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 6,
        "y": 6,
        "hp": 1,
        "id": "e2"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "turn_left",
      "turn_right",
      "shoot",
      "repeat_while",
      "if_path_left",
      "if_path",
      "if_enemy"
    ],
    "defaultBlocks": [
      {
        "id": "loop1",
        "type": "repeat_while",
        "children": [
          {
            "id": "if_e",
            "type": "if_enemy",
            "thenChildren": [
              {
                "id": "bs",
                "type": "shoot"
              }
            ],
            "elseChildren": [
              {
                "id": "if_l",
                "type": "if_path_left",
                "thenChildren": [
                  {
                    "id": "tl",
                    "type": "turn_left"
                  },
                  {
                    "id": "mv",
                    "type": "move"
                  }
                ],
                "elseChildren": [
                  {
                    "id": "if_f",
                    "type": "if_path",
                    "thenChildren": [
                      {
                        "id": "mf",
                        "type": "move"
                      }
                    ],
                    "elseChildren": [
                      {
                        "id": "tr",
                        "type": "turn_right"
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  // ── LEVEL 35 ─── "The Octagon Arena" ─────────────────────────────
  {
    "id": 35,
    "title": "The Octagon Arena",
    "subtitle": "Radial Defense Network",
    "objective": "An octagonal security arena with sentries holding all four cardinal access gates. Infiltrate and capture the central core!",
    "hint": "Advance into the arena ring, take down the sentries with cannon fire or an EMP burst, then access the central core node.",
    "grid": {
      "w": 11,
      "h": 9
    },
    "startPos": {
      "x": 1,
      "y": 7,
      "dir": 0
    },
    "goalPos": {
      "x": 5,
      "y": 4
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 10,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 10,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 10,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 10,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 10,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 10,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 3,
        "y": 7
      },
      {
        "x": 7,
        "y": 7
      },
      {
        "x": 10,
        "y": 7
      },
      {
        "x": 0,
        "y": 8
      },
      {
        "x": 1,
        "y": 8
      },
      {
        "x": 2,
        "y": 8
      },
      {
        "x": 3,
        "y": 8
      },
      {
        "x": 4,
        "y": 8
      },
      {
        "x": 5,
        "y": 8
      },
      {
        "x": 6,
        "y": 8
      },
      {
        "x": 7,
        "y": 8
      },
      {
        "x": 8,
        "y": 8
      },
      {
        "x": 9,
        "y": 8
      },
      {
        "x": 10,
        "y": 8
      }
    ],
    "enemies": [
      {
        "x": 5,
        "y": 2,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 3,
        "y": 4,
        "hp": 1,
        "id": "e2"
      },
      {
        "x": 7,
        "y": 4,
        "hp": 1,
        "id": "e3"
      },
      {
        "x": 5,
        "y": 6,
        "hp": 1,
        "id": "e4"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "emp_blast",
      "repeat_while",
      "if_enemy",
      "if_path"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "shield"
      },
      {
        "id": "b2",
        "type": "move"
      },
      {
        "id": "b3",
        "type": "emp_blast"
      }
    ]
  },

  // ── LEVEL 36 ─── "High-Velocity Breach" ─────────────────────────────
  {
    "id": 36,
    "title": "High-Velocity Breach",
    "subtitle": "Rocket Dash Corridor Sprint",
    "objective": "A fortified gauntlet with long straight corridors. Use rocket dash(2) to rapidly clear distance between defensive bunkers!",
    "hint": "Chain dash(2) and fireCannon() to blast through long tunnels before enemy tracking systems lock on.",
    "grid": {
      "w": 14,
      "h": 6
    },
    "startPos": {
      "x": 1,
      "y": 2,
      "dir": 0
    },
    "goalPos": {
      "x": 12,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 11,
        "y": 0
      },
      {
        "x": 12,
        "y": 0
      },
      {
        "x": 13,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 11,
        "y": 1
      },
      {
        "x": 13,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 11,
        "y": 2
      },
      {
        "x": 13,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 11,
        "y": 3
      },
      {
        "x": 13,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 13,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 10,
        "y": 5
      },
      {
        "x": 11,
        "y": 5
      },
      {
        "x": 12,
        "y": 5
      },
      {
        "x": 13,
        "y": 5
      }
    ],
    "enemies": [
      {
        "x": 5,
        "y": 2,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 9,
        "y": 2,
        "hp": 1,
        "id": "e2"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "emp_blast",
      "repeat_while"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "dash"
      },
      {
        "id": "b2",
        "type": "dash"
      },
      {
        "id": "b3",
        "type": "shoot"
      }
    ]
  },

  // ── LEVEL 37 ─── "The Catacomb Relays" ─────────────────────────────
  {
    "id": 37,
    "title": "The Catacomb Relays",
    "subtitle": "Subterranean Network",
    "objective": "Underground power relays form a dense catacomb network. Eliminate five guardian drones and reach the geothermal core!",
    "hint": "Use EMP bursts in narrow sections to neutralize adjacent drones simultaneously, then advance.",
    "grid": {
      "w": 13,
      "h": 6
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 11,
      "y": 4
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 11,
        "y": 0
      },
      {
        "x": 12,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 12,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 12,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 12,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 12,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 10,
        "y": 5
      },
      {
        "x": 11,
        "y": 5
      },
      {
        "x": 12,
        "y": 5
      }
    ],
    "enemies": [
      {
        "x": 7,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 8,
        "y": 4,
        "hp": 1,
        "id": "e2"
      }
    ],
    "barrels": [],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "emp_blast",
      "repeat_while",
      "if_enemy"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "shoot"
      },
      {
        "id": "b3",
        "type": "move"
      }
    ]
  },

  // ── LEVEL 38 ─── "Bifurcated Bastion" ─────────────────────────────
  {
    "id": 38,
    "title": "Bifurcated Bastion",
    "subtitle": "Dual Wing Synchronization",
    "objective": "The facility is split into two security wings. Detonate the primary generator in the west to open the pathway to the eastern mainframe!",
    "hint": "Navigate west to blast Barrel 1, then use rocket dash to traverse the facility to Barrel 2 before extracting at the core.",
    "grid": {
      "w": 14,
      "h": 6
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 1
    },
    "goalPos": {
      "x": 12,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 11,
        "y": 0
      },
      {
        "x": 12,
        "y": 0
      },
      {
        "x": 13,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 11,
        "y": 1
      },
      {
        "x": 13,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 11,
        "y": 2
      },
      {
        "x": 13,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 11,
        "y": 3
      },
      {
        "x": 13,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 13,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 10,
        "y": 5
      },
      {
        "x": 11,
        "y": 5
      },
      {
        "x": 12,
        "y": 5
      },
      {
        "x": 13,
        "y": 5
      }
    ],
    "enemies": [
      {
        "x": 7,
        "y": 3,
        "hp": 1,
        "id": "e1"
      }
    ],
    "barrels": [
      {
        "x": 3,
        "y": 2,
        "hp": 1,
        "id": "bar1"
      },
      {
        "x": 10,
        "y": 2,
        "hp": 1,
        "id": "bar2"
      }
    ],
    "allowedBlocks": [
      "move",
      "dash",
      "move_backward",
      "turn_left",
      "turn_right",
      "shoot",
      "shield",
      "emp_blast",
      "repeat_while"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "move"
      },
      {
        "id": "b2",
        "type": "shoot"
      },
      {
        "id": "b3",
        "type": "move"
      }
    ]
  },

  // ── LEVEL 39 ─── "Citadel of Shadows" ─────────────────────────────
  {
    "id": 39,
    "title": "Citadel of Shadows",
    "subtitle": "Stealth & Shock Operations",
    "objective": "The shadow citadel is saturated with heavy defense networks. Chain EMP shockwaves, barrel breaches, and shield defenses to survive!",
    "hint": "Trigger EMP bursts when surrounded by drone squadrons, then detonate explosive fuel to bypass fortified bulkheads.",
    "grid": {
      "w": 14,
      "h": 7
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 2
    },
    "goalPos": {
      "x": 12,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 11,
        "y": 0
      },
      {
        "x": 12,
        "y": 0
      },
      {
        "x": 13,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 5,
        "y": 1
      },
      {
        "x": 13,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 10,
        "y": 2
      },
      {
        "x": 11,
        "y": 2
      },
      {
        "x": 13,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 11,
        "y": 3
      },
      {
        "x": 13,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 9,
        "y": 4
      },
      {
        "x": 11,
        "y": 4
      },
      {
        "x": 13,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 11,
        "y": 5
      },
      {
        "x": 13,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 9,
        "y": 6
      },
      {
        "x": 10,
        "y": 6
      },
      {
        "x": 11,
        "y": 6
      },
      {
        "x": 12,
        "y": 6
      },
      {
        "x": 13,
        "y": 6
      }
    ],
    "enemies": [
      {
        "x": 4,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 8,
        "y": 1,
        "hp": 1,
        "id": "e2"
      },
      {
        "x": 5,
        "y": 5,
        "hp": 1,
        "id": "e3"
      }
    ],
    "barrels": [
      {
        "x": 5,
        "y": 3,
        "hp": 1,
        "id": "bar1"
      }
    ],
    "allowedBlocks": [
      "move",
      "dash",
      "turn_left",
      "turn_right",
      "turn_around",
      "shoot",
      "shield",
      "emp_blast",
      "repeat_while",
      "if_enemy",
      "if_path"
    ],
    "defaultBlocks": [
      {
        "id": "b1",
        "type": "shoot"
      },
      {
        "id": "b2",
        "type": "move"
      },
      {
        "id": "b3",
        "type": "dash"
      },
      {
        "id": "b4",
        "type": "emp_blast"
      }
    ]
  },

  // ── LEVEL 40 ─── "APEX OVERLORD: ZERO PROTOCOL" ─────────────────────────────
  {
    "id": 40,
    "title": "APEX OVERLORD: ZERO PROTOCOL",
    "subtitle": "The Ultimate Master Trial",
    "objective": "The rogue sentient mainframe has mobilized all remaining combat forces in the Apex Sanctum. Unleash your complete programming arsenal — loops, conditionals, EMP pulses, kinetic barriers, and explosive demolitions — to claim ultimate victory!",
    "hint": "This is the final test of coding mastery. Combine autonomous loops, EMP shockwaves to clear drone squadrons, and precision cannon fire to breach all blast doors. You are the Apex Operative!",
    "grid": {
      "w": 15,
      "h": 9
    },
    "startPos": {
      "x": 1,
      "y": 1,
      "dir": 2
    },
    "goalPos": {
      "x": 13,
      "y": 1
    },
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 10,
        "y": 0
      },
      {
        "x": 11,
        "y": 0
      },
      {
        "x": 12,
        "y": 0
      },
      {
        "x": 13,
        "y": 0
      },
      {
        "x": 14,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 5,
        "y": 1
      },
      {
        "x": 9,
        "y": 1
      },
      {
        "x": 14,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 11,
        "y": 2
      },
      {
        "x": 12,
        "y": 2
      },
      {
        "x": 14,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 9,
        "y": 3
      },
      {
        "x": 12,
        "y": 3
      },
      {
        "x": 14,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 9,
        "y": 4
      },
      {
        "x": 10,
        "y": 4
      },
      {
        "x": 12,
        "y": 4
      },
      {
        "x": 14,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 12,
        "y": 5
      },
      {
        "x": 14,
        "y": 5
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 9,
        "y": 6
      },
      {
        "x": 10,
        "y": 6
      },
      {
        "x": 11,
        "y": 6
      },
      {
        "x": 12,
        "y": 6
      },
      {
        "x": 14,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 14,
        "y": 7
      },
      {
        "x": 0,
        "y": 8
      },
      {
        "x": 1,
        "y": 8
      },
      {
        "x": 2,
        "y": 8
      },
      {
        "x": 3,
        "y": 8
      },
      {
        "x": 4,
        "y": 8
      },
      {
        "x": 5,
        "y": 8
      },
      {
        "x": 6,
        "y": 8
      },
      {
        "x": 7,
        "y": 8
      },
      {
        "x": 8,
        "y": 8
      },
      {
        "x": 9,
        "y": 8
      },
      {
        "x": 10,
        "y": 8
      },
      {
        "x": 11,
        "y": 8
      },
      {
        "x": 12,
        "y": 8
      },
      {
        "x": 13,
        "y": 8
      },
      {
        "x": 14,
        "y": 8
      }
    ],
    "enemies": [
      {
        "x": 4,
        "y": 1,
        "hp": 1,
        "id": "e1"
      },
      {
        "x": 8,
        "y": 1,
        "hp": 1,
        "id": "e2"
      },
      {
        "x": 4,
        "y": 5,
        "hp": 1,
        "id": "e3"
      },
      {
        "x": 9,
        "y": 5,
        "hp": 1,
        "id": "e4"
      }
    ],
    "barrels": [
      {
        "x": 4,
        "y": 3,
        "hp": 1,
        "id": "bar1"
      },
      {
        "x": 8,
        "y": 3,
        "hp": 1,
        "id": "bar2"
      }
    ],
    "allowedBlocks": [
      "move",
      "dash",
      "move_backward",
      "turn_left",
      "turn_right",
      "turn_around",
      "shoot",
      "shield",
      "emp_blast",
      "repeat_while",
      "repeat_times",
      "if_enemy",
      "if_path",
      "if_path_left",
      "if_path_right",
      "if_barrel"
    ],
    "defaultBlocks": [
      {
        "id": "loop1",
        "type": "repeat_while",
        "children": [
          {
            "id": "if1",
            "type": "if_enemy",
            "thenChildren": [
              {
                "id": "bs",
                "type": "shoot"
              }
            ],
            "elseChildren": [
              {
                "id": "if2",
                "type": "if_path",
                "thenChildren": [
                  {
                    "id": "bm",
                    "type": "move"
                  }
                ],
                "elseChildren": [
                  {
                    "id": "bt",
                    "type": "turn_right"
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
];

export default function BlocklyActionGame() {
  const navigate = useNavigate();
  const { state: gameState, dispatch } = useGame();
  const canvasRef = useRef(null);

  // Persistent Save Data State loaded from localStorage with bulletproof fallback
  const [saveData, setSaveData] = useState(() => {
    const defaultData = {
      completedLevels: [],
      unlockedLevels: [1],
      savedBlocks: {},
      stars: {},
      speed: 1,
      muted: false,
      lastLevelId: 1
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
            unlockedLevels: Array.isArray(parsed.unlockedLevels) && parsed.unlockedLevels.length > 0 ? parsed.unlockedLevels : [1],
            savedBlocks: (parsed.savedBlocks && typeof parsed.savedBlocks === 'object') ? parsed.savedBlocks : {},
            stars: (parsed.stars && typeof parsed.stars === 'object') ? parsed.stars : {},
            speed: typeof parsed.speed === 'number' ? parsed.speed : 1,
            muted: Boolean(parsed.muted),
            lastLevelId: (typeof parsed.lastLevelId === 'number' && parsed.lastLevelId >= 1 && parsed.lastLevelId <= BLOCKLY_LEVELS.length) ? parsed.lastLevelId : 1
          };
        }
      }
    } catch (e) {
      console.error('Error loading Blockly save data:', e);
    }
    return defaultData;
  });

  // Active level state (restores last played level safely)
  const [levelIndex, setLevelIndex] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.lastLevelId === 'number') {
          const idx = BLOCKLY_LEVELS.findIndex(l => l.id === parsed.lastLevelId);
          const unlocked = Array.isArray(parsed.unlockedLevels) ? parsed.unlockedLevels : [1];
          if (idx !== -1 && unlocked.includes(parsed.lastLevelId)) {
            return idx;
          }
        }
      }
    } catch {}
    return 0;
  });

  const level = (levelIndex >= 0 && levelIndex < BLOCKLY_LEVELS.length)
    ? BLOCKLY_LEVELS[levelIndex]
    : BLOCKLY_LEVELS[0];

  // Visual Workspace Blocks state initialized from saved data if present
  const [blocks, setBlocks] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const targetLvl = (levelIndex >= 0 && levelIndex < BLOCKLY_LEVELS.length)
          ? BLOCKLY_LEVELS[levelIndex]
          : BLOCKLY_LEVELS[0];
        const saved = parsed?.savedBlocks?.[targetLvl?.id];
        if (Array.isArray(saved) && saved.length > 0) {
          return saved.filter(Boolean);
        }
      }
    } catch {}
    return (level && Array.isArray(level.defaultBlocks)) ? level.defaultBlocks.filter(Boolean) : [];
  });

  const [saveIndicator, setSaveIndicator] = useState('saved'); // 'saved', 'saving'
  const [viewTab, setViewTab] = useState('blocks'); // 'blocks' or 'code'
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [executionSpeed, setExecutionSpeed] = useState(saveData.speed || 1);
  const [activeBlockId, setActiveBlockId] = useState(null);
  const [logs, setLogs] = useState([]);
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [levelTierFilter, setLevelTierFilter] = useState('all'); // 'all', 'easy', 'medium', 'hard'
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(saveData.muted || false);
  const [victoryModal, setVictoryModal] = useState(false);
  const [victoryStats, setVictoryStats] = useState({ stars: 3, blockCount: 0 });

  // Update and persist data to localStorage
  const updateSaveData = useCallback((updater) => {
    setSaveData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (e) {
        console.error('Error saving data to localStorage:', e);
      }
      return next;
    });
    setSaveIndicator('saving');
    setTimeout(() => setSaveIndicator('saved'), 350);
  }, []);

  // Update blocks and auto-save current level program
  const updateBlocksAndSave = useCallback((newBlocks) => {
    setBlocks(newBlocks);
    updateSaveData(prev => ({
      ...prev,
      savedBlocks: {
        ...prev.savedBlocks,
        [level.id]: newBlocks
      }
    }));
  }, [level.id, updateSaveData]);

  // Runtime Arena Game State
  const simRef = useRef({
    mech: { x: 1, y: 2, dir: 1, shield: false }, // dir: 0:N, 1:E, 2:S, 3:W
    enemies: [],
    barrels: [],
    walls: [],
    projectiles: [],
    particles: [],
    stepQueue: [],
    running: false
  });

  // Reset Arena State to Level Defaults
  const resetArena = useCallback(() => {
    const s = simRef.current;
    s.mech = { ...level.startPos, shield: false };
    s.enemies = JSON.parse(JSON.stringify(level.enemies));
    s.barrels = JSON.parse(JSON.stringify(level.barrels));
    s.walls = JSON.parse(JSON.stringify(level.walls));
    s.projectiles = [];
    s.particles = [];
    s.running = false;
    s.stepQueue = [];

    setIsRunning(false);
    setIsPaused(false);
    setActiveBlockId(null);
    setVictoryModal(false);
    setLogs([`[SYSTEM READY] Level ${level.id}: ${level.title} initialized.`]);
  }, [level]);

  // Switch level with validation & save active level ID
  const switchLevel = useCallback((targetIdx) => {
    const targetLvl = BLOCKLY_LEVELS[targetIdx];
    if (!targetLvl) return;
    if (!(saveData?.unlockedLevels || [1]).includes(targetLvl.id)) return;

    setLevelIndex(targetIdx);
    updateSaveData(prev => ({ ...prev, lastLevelId: targetLvl.id }));
  }, [saveData.unlockedLevels, updateSaveData]);

  // Sync blocks when level.id changes (loads saved blocks or starter defaults)
  useEffect(() => {
    const existing = saveData?.savedBlocks?.[level?.id];
    if (existing && Array.isArray(existing) && existing.length > 0) {
      setBlocks(existing);
    } else {
      setBlocks(level.defaultBlocks);
    }
    resetArena();
  }, [level.id]);

  // Code Generation from Blocks (JavaScript representation)
  const generateCodeString = useCallback((blockList, indent = '') => {
    let code = '';
    if (!Array.isArray(blockList)) return '';
    for (const b of blockList) {
      if (!b || !b.type) continue;
      if (b.type === 'move') {
        code += `${indent}mech.moveForward();\n`;
      } else if (b.type === 'move_backward') {
        code += `${indent}mech.moveBackward(); // Reverse\n`;
      } else if (b.type === 'dash') {
        code += `${indent}mech.dash(2); // Rocket surge 2 tiles\n`;
      } else if (b.type === 'turn_left') {
        code += `${indent}mech.turnLeft();\n`;
      } else if (b.type === 'turn_right') {
        code += `${indent}mech.turnRight();\n`;
      } else if (b.type === 'turn_around') {
        code += `${indent}mech.turnAround(); // 180° reverse\n`;
      } else if (b.type === 'shoot') {
        code += `${indent}mech.fireCannon();\n`;
      } else if (b.type === 'shield') {
        code += `${indent}mech.activateShield();\n`;
      } else if (b.type === 'emp_blast') {
        code += `${indent}mech.empBlast(); // 360° EMP burst\n`;
      } else if (b.type === 'repeat_times') {
        code += `${indent}for (let i = 0; i < ${b.count || 3}; i++) {\n`;
        code += generateCodeString(b.children || [], indent + '  ');
        code += `${indent}}\n`;
      } else if (b.type === 'repeat_while') {
        code += `${indent}while (!mech.isAtGoal()) {\n`;
        code += generateCodeString(b.children || [], indent + '  ');
        code += `${indent}}\n`;
      } else if (b.type === 'repeat_while_path') {
        code += `${indent}while (mech.pathClearAhead()) {\n`;
        code += generateCodeString(b.children || [], indent + '  ');
        code += `${indent}}\n`;
      } else if (b.type === 'repeat_until_enemy') {
        code += `${indent}while (!mech.enemyInFront()) {\n`;
        code += generateCodeString(b.children || [], indent + '  ');
        code += `${indent}}\n`;
      } else if (b.type === 'if_enemy') {
        code += `${indent}if (mech.enemyInFront()) {\n`;
        code += generateCodeString(b.thenChildren || [], indent + '  ');
        code += `${indent}} else {\n`;
        code += generateCodeString(b.elseChildren || [], indent + '  ');
        code += `${indent}}\n`;
      } else if (b.type === 'if_path') {
        code += `${indent}if (mech.pathClearAhead()) {\n`;
        code += generateCodeString(b.thenChildren || [], indent + '  ');
        code += `${indent}} else {\n`;
        code += generateCodeString(b.elseChildren || [], indent + '  ');
        code += `${indent}}\n`;
      } else if (b.type === 'if_path_left') {
        code += `${indent}if (mech.pathClearLeft()) {\n`;
        code += generateCodeString(b.thenChildren || [], indent + '  ');
        code += `${indent}} else {\n`;
        code += generateCodeString(b.elseChildren || [], indent + '  ');
        code += `${indent}}\n`;
      } else if (b.type === 'if_path_right') {
        code += `${indent}if (mech.pathClearRight()) {\n`;
        code += generateCodeString(b.thenChildren || [], indent + '  ');
        code += `${indent}} else {\n`;
        code += generateCodeString(b.elseChildren || [], indent + '  ');
        code += `${indent}}\n`;
      } else if (b.type === 'if_barrel') {
        code += `${indent}if (mech.barrelInFront()) {\n`;
        code += generateCodeString(b.thenChildren || [], indent + '  ');
        code += `${indent}} else {\n`;
        code += generateCodeString(b.elseChildren || [], indent + '  ');
        code += `${indent}}\n`;
      }
    }
    return code;
  }, []);

  // Block Manipulation Helpers (all automatically persist to localStorage)
  const addBlock = (type) => {
    cyberAudio.playKeyClick();
    const newId = 'b_' + Math.random().toString(36).substr(2, 6);
    let newBlock;

    if (type === 'repeat_while' || type === 'repeat_while_path' || type === 'repeat_until_enemy') {
      newBlock = { id: newId, type, children: [] };
    } else if (type === 'repeat_times') {
      newBlock = { id: newId, type, count: 3, children: [] };
    } else if (type === 'if_enemy' || type === 'if_path' || type === 'if_path_left' || type === 'if_path_right' || type === 'if_barrel') {
      newBlock = { id: newId, type, thenChildren: [], elseChildren: [] };
    } else {
      newBlock = { id: newId, type };
    }

    const updated = [...blocks, newBlock];
    updateBlocksAndSave(updated);
  };

  const removeBlock = (id) => {
    cyberAudio.playKeyClick();
    const filterBlocks = (list) => {
      return (list || []).filter(b => b && b.id !== id).map(b => {
        if (b.children) return { ...b, children: filterBlocks(b.children) };
        if (b.thenChildren || b.elseChildren) {
          return {
            ...b,
            thenChildren: filterBlocks(b.thenChildren || []),
            elseChildren: filterBlocks(b.elseChildren || [])
          };
        }
        return b;
      });
    };
    const updated = filterBlocks(blocks);
    updateBlocksAndSave(updated);
  };

  const addChildBlock = (parentId, childType, branch = 'children') => {
    cyberAudio.playKeyClick();
    const newId = 'b_' + Math.random().toString(36).substr(2, 6);
    let newBlock;

    if (childType === 'repeat_while' || childType === 'repeat_while_path' || childType === 'repeat_until_enemy') {
      newBlock = { id: newId, type: childType, children: [] };
    } else if (childType === 'repeat_times') {
      newBlock = { id: newId, type: childType, count: 3, children: [] };
    } else if (childType === 'if_enemy' || childType === 'if_path' || childType === 'if_path_left' || childType === 'if_path_right' || childType === 'if_barrel') {
      newBlock = { id: newId, type: childType, thenChildren: [], elseChildren: [] };
    } else {
      newBlock = { id: newId, type: childType };
    }

    const updateNested = (list) => {
      return list.map(b => {
        if (b.id === parentId) {
          if (branch === 'children') {
            return { ...b, children: [...(b.children || []), newBlock] };
          } else if (branch === 'thenChildren') {
            return { ...b, thenChildren: [...(b.thenChildren || []), newBlock] };
          } else if (branch === 'elseChildren') {
            return { ...b, elseChildren: [...(b.elseChildren || []), newBlock] };
          }
        }
        if (b.children) return { ...b, children: updateNested(b.children) };
        if (b.thenChildren || b.elseChildren) {
          return {
            ...b,
            thenChildren: updateNested(b.thenChildren || []),
            elseChildren: updateNested(b.elseChildren || [])
          };
        }
        return b;
      });
    };
    const updated = updateNested(blocks);
    updateBlocksAndSave(updated);
  };

  const updateBlockProp = (blockId, prop, value) => {
    cyberAudio.playKeyClick();
    const updateRec = (list) => {
      return list.map(b => {
        if (b.id === blockId) {
          return { ...b, [prop]: value };
        }
        if (b.children) return { ...b, children: updateRec(b.children) };
        if (b.thenChildren || b.elseChildren) {
          return {
            ...b,
            thenChildren: updateRec(b.thenChildren || []),
            elseChildren: updateRec(b.elseChildren || [])
          };
        }
        return b;
      });
    };
    const updated = updateRec(blocks);
    updateBlocksAndSave(updated);
  };

  const resetBlocksToDefault = () => {
    cyberAudio.playKeyClick();
    updateBlocksAndSave(level.defaultBlocks);
    setLogs(prev => [`[RESTORE DEFAULTS] Reset workspace to starter template for Level ${level.id}.`, ...prev]);
  };

  const clearAllBlocks = () => {
    cyberAudio.playKeyClick();
    updateBlocksAndSave([]);
    setLogs(prev => [`[CLEARED] All blocks removed from Level ${level.id}.`, ...prev]);
  };

  const resetAllProgress = () => {
    if (window.confirm('Are you sure you want to reset all saved levels, stars, and code blocks?')) {
      localStorage.removeItem(STORAGE_KEY);
      setSaveData({
        completedLevels: [],
        unlockedLevels: [1],
        savedBlocks: {},
        stars: {},
        speed: 1,
        muted: false,
        lastLevelId: 1
      });
      setLevelIndex(0);
      setBlocks(BLOCKLY_LEVELS[0].defaultBlocks);
      setProgressModalOpen(false);
      resetArena();
    }
  };

  const handleSpeedChange = (spd) => {
    setExecutionSpeed(spd);
    updateSaveData(prev => ({ ...prev, speed: spd }));
  };

  const handleMuteToggle = () => {
    const muted = cyberAudio.toggleMute();
    setIsMuted(muted);
    updateSaveData(prev => ({ ...prev, muted }));
  };

  // Direction offsets: 0: North, 1: East, 2: South, 3: West
  const DIRS = [
    { dx: 0, dy: -1, name: 'North' },
    { dx: 1, dy: 0, name: 'East' },
    { dx: 0, dy: 1, name: 'South' },
    { dx: -1, dy: 0, name: 'West' }
  ];

  // Execute a Single Command on the Simulation Arena
  const executeStep = useCallback((actionType, blockId) => {
    const s = simRef.current;
    setActiveBlockId(blockId);

    const dir = DIRS[s.mech.dir];

    if (actionType === 'move') {
      const targetX = s.mech.x + dir.dx;
      const targetY = s.mech.y + dir.dy;

      // Check wall collision
      const hitWall = s.walls.some(w => w.x === targetX && w.y === targetY);
      const hitBarrel = s.barrels.some(b => b.x === targetX && b.y === targetY);
      const hitEnemy = s.enemies.some(e => e.x === targetX && e.y === targetY);

      if (hitWall || hitBarrel || hitEnemy) {
        cyberAudio.playRicochet();
        setLogs(prev => [`[OBSTACLE BLOCKED] Cannot move into (${targetX}, ${targetY})!`, ...prev]);
        return false;
      } else {
        s.mech.x = targetX;
        s.mech.y = targetY;
        cyberAudio.playStep();
        setLogs(prev => [`> mech.moveForward() &rarr; (${targetX}, ${targetY})`, ...prev]);
      }
    } else if (actionType === 'dash') {
      const step1X = s.mech.x + dir.dx;
      const step1Y = s.mech.y + dir.dy;
      const step2X = s.mech.x + dir.dx * 2;
      const step2Y = s.mech.y + dir.dy * 2;

      const isBlocked = (x, y) => 
        s.walls.some(w => w.x === x && w.y === y) ||
        s.barrels.some(b => b.x === x && b.y === y) ||
        s.enemies.some(e => e.x === x && e.y === y);

      if (isBlocked(step1X, step1Y)) {
        cyberAudio.playRicochet();
        setLogs(prev => [`[DASH BLOCKED] Obstacle in path at (${step1X}, ${step1Y})!`, ...prev]);
        return false;
      }

      if (step2X < 0 || step2X >= level.grid.w || step2Y < 0 || step2Y >= level.grid.h || isBlocked(step2X, step2Y)) {
        s.mech.x = step1X;
        s.mech.y = step1Y;
        cyberAudio.playDash();
        setLogs(prev => [`> mech.dash(1) &rarr; stopped at obstacle at (${step1X}, ${step1Y})`, ...prev]);
      } else {
        s.mech.x = step2X;
        s.mech.y = step2Y;
        cyberAudio.playDash();
        for (let p = 0; p < 10; p++) {
          s.particles.push({ x: step1X, y: step1Y, color: '#06b6d4', life: 18 });
        }
        setLogs(prev => [`> mech.dash(2) &rarr; rocket boost to (${step2X}, ${step2Y})!`, ...prev]);
      }
    } else if (actionType === 'turn_around') {
      s.mech.dir = (s.mech.dir + 2) % 4;
      cyberAudio.playTurn();
      setLogs(prev => [`> mech.turnAround() &rarr; 180° reverse facing ${DIRS[s.mech.dir].name}`, ...prev]);
    } else if (actionType === 'turn_left') {
      s.mech.dir = (s.mech.dir + 3) % 4;
      cyberAudio.playTurn();
      setLogs(prev => [`> mech.turnLeft() &rarr; facing ${DIRS[s.mech.dir].name}`, ...prev]);
    } else if (actionType === 'turn_right') {
      s.mech.dir = (s.mech.dir + 1) % 4;
      cyberAudio.playTurn();
      setLogs(prev => [`> mech.turnRight() &rarr; facing ${DIRS[s.mech.dir].name}`, ...prev]);
    } else if (actionType === 'shoot') {
      cyberAudio.playGunshot(false);
      setLogs(prev => [`> mech.fireCannon() &rarr; plasma projectile deployed!`, ...prev]);

      // Raycast projectile
      let px = s.mech.x;
      let py = s.mech.y;
      let hit = false;

      for (let dist = 1; dist < 8; dist++) {
        px += dir.dx;
        py += dir.dy;

        // Check enemy hit
        const enemyIdx = s.enemies.findIndex(e => e.x === px && e.y === py);
        if (enemyIdx !== -1) {
          s.enemies.splice(enemyIdx, 1);
          cyberAudio.playExplosion();
          hit = true;
          for (let p = 0; p < 8; p++) {
            s.particles.push({ x: px, y: py, color: '#ef4444', life: 20 });
          }
          setLogs(prev => [`[TARGET DESTROYED] Hostile drone eliminated at (${px}, ${py})!`, ...prev]);
          break;
        }

        // Check barrel hit
        const barrelIdx = s.barrels.findIndex(b => b.x === px && b.y === py);
        if (barrelIdx !== -1) {
          s.barrels.splice(barrelIdx, 1);
          cyberAudio.playExplosion();
          hit = true;
          s.walls = s.walls.filter(w => !(Math.abs(w.x - px) + Math.abs(w.y - py) <= 1 && w.x > 0 && w.x < level.grid.w - 1 && w.y > 0 && w.y < level.grid.h - 1));
          for (let p = 0; p < 14; p++) {
            s.particles.push({ x: px, y: py, color: '#f59e0b', life: 25 });
          }
          setLogs(prev => [`[BARREL EXPLODED] Blast wave disintegrated security gate!`, ...prev]);
          break;
        }

        // Check wall hit
        if (s.walls.some(w => w.x === px && w.y === py)) {
          cyberAudio.playRicochet();
          hit = true;
          break;
        }
      }
    } else if (actionType === 'shield') {
      s.mech.shield = true;
      cyberAudio.playShield();
      setLogs(prev => [`> mech.activateShield() &rarr; kinetic barrier online!`, ...prev]);
    } else if (actionType === 'move_backward') {
      const targetX = s.mech.x - dir.dx;
      const targetY = s.mech.y - dir.dy;

      const hitWall = s.walls.some(w => w.x === targetX && w.y === targetY);
      const hitBarrel = s.barrels.some(b => b.x === targetX && b.y === targetY);
      const hitEnemy = s.enemies.some(e => e.x === targetX && e.y === targetY);

      if (hitWall || hitBarrel || hitEnemy || targetX < 0 || targetX >= level.grid.w || targetY < 0 || targetY >= level.grid.h) {
        cyberAudio.playRicochet();
        setLogs(prev => [`[REVERSE BLOCKED] Obstacle behind at (${targetX}, ${targetY})!`, ...prev]);
        return false;
      } else {
        s.mech.x = targetX;
        s.mech.y = targetY;
        cyberAudio.playStep();
        setLogs(prev => [`> mech.moveBackward() &rarr; reversed to (${targetX}, ${targetY})`, ...prev]);
      }
    } else if (actionType === 'emp_blast') {
      cyberAudio.playEMP();
      let destroyedCount = 0;
      const empRange = 2;

      // Disable/destroy enemies in EMP 5x5 radius
      for (let i = s.enemies.length - 1; i >= 0; i--) {
        const e = s.enemies[i];
        if (Math.abs(e.x - s.mech.x) <= empRange && Math.abs(e.y - s.mech.y) <= empRange) {
          s.enemies.splice(i, 1);
          destroyedCount++;
          for (let p = 0; p < 12; p++) {
            s.particles.push({ x: e.x, y: e.y, color: '#a855f7', life: 25 });
          }
        }
      }

      // Detonate barrels in EMP 5x5 radius
      for (let i = s.barrels.length - 1; i >= 0; i--) {
        const b = s.barrels[i];
        if (Math.abs(b.x - s.mech.x) <= empRange && Math.abs(b.y - s.mech.y) <= empRange) {
          s.barrels.splice(i, 1);
          cyberAudio.playExplosion();
          s.walls = s.walls.filter(w => !(Math.abs(w.x - b.x) + Math.abs(w.y - b.y) <= 1 && w.x > 0 && w.x < level.grid.w - 1 && w.y > 0 && w.y < level.grid.h - 1));
          for (let p = 0; p < 14; p++) {
            s.particles.push({ x: b.x, y: b.y, color: '#f59e0b', life: 25 });
          }
        }
      }

      // Visual shockwave particles
      for (let p = 0; p < 16; p++) {
        const angle = (p / 16) * Math.PI * 2;
        s.particles.push({
          x: s.mech.x + Math.cos(angle) * 1.5,
          y: s.mech.y + Math.sin(angle) * 1.5,
          color: '#38bdf8',
          life: 20
        });
      }

      setLogs(prev => [`⚡ [EMP BURST] 360° electromagnetic pulse discharged! ${destroyedCount} drone(s) disabled.`, ...prev]);
    }

    // Check Victory
    if (s.mech.x === level.goalPos.x && s.mech.y === level.goalPos.y) {
      cyberAudio.playHackSuccess();

      const totalBlocks = countTotalBlocks(blocks);
      const earnedStars = totalBlocks <= 6 ? 3 : (totalBlocks <= 9 ? 2 : 1);
      setVictoryStats({ stars: earnedStars, blockCount: totalBlocks });
      setVictoryModal(true);

      dispatch({ type: 'ADD_XP', payload: 150 });

      // Unlock next level & persist save data immediately to localStorage
      const nextLvlId = level.id + 1;
      const newUnlocked = (nextLvlId <= BLOCKLY_LEVELS.length && !saveData.unlockedLevels.includes(nextLvlId))
        ? [...saveData.unlockedLevels, nextLvlId]
        : saveData.unlockedLevels;

      const newCompleted = !saveData.completedLevels.includes(level.id)
        ? [...saveData.completedLevels, level.id]
        : saveData.completedLevels;

      updateSaveData(prev => ({
        ...prev,
        completedLevels: newCompleted,
        unlockedLevels: newUnlocked,
        stars: {
          ...prev.stars,
          [level.id]: Math.max(prev.stars[level.id] || 0, earnedStars)
        }
      }));

      setLogs(prev => [`🏆 [VICTORY!] Operative reached extraction pad! Saved to browser storage.`, ...prev]);
      return 'VICTORY';
    }

    return true;
  }, [DIRS, level, dispatch, blocks, saveData.unlockedLevels, saveData.completedLevels, updateSaveData]);

  // Recursive Execution Interpreter
  const runProgram = useCallback(() => {
    resetArena();
    setIsRunning(true);
    setIsPaused(false);
    simRef.current.running = true;

    // Recursive Execution Generator with multi-level nesting
    function* buildExecutionGenerator(blockList, depth = 0) {
      if (depth > 25) return; // Prevent runaway recursion
      for (const b of blockList) {
        if (!simRef.current.running) return;

        if (b.type === 'repeat_while') {
          let loopCount = 0;
          while (
            !(simRef.current.mech.x === level.goalPos.x && simRef.current.mech.y === level.goalPos.y) &&
            loopCount < 40 &&
            simRef.current.running
          ) {
            loopCount++;
            yield* buildExecutionGenerator(b.children || [], depth + 1);
          }
        } else if (b.type === 'repeat_while_path') {
          let loopCount = 0;
          while (loopCount < 30 && simRef.current.running) {
            const dir = DIRS[simRef.current.mech.dir];
            const frontX = simRef.current.mech.x + dir.dx;
            const frontY = simRef.current.mech.y + dir.dy;
            const pathClear = !simRef.current.walls.some(w => w.x === frontX && w.y === frontY) &&
                              !simRef.current.barrels.some(bar => bar.x === frontX && bar.y === frontY);
            if (!pathClear) break;
            loopCount++;
            yield* buildExecutionGenerator(b.children || [], depth + 1);
          }
        } else if (b.type === 'repeat_times') {
          const times = Math.max(1, Math.min(20, b.count || 3));
          for (let i = 0; i < times; i++) {
            if (!simRef.current.running) break;
            yield* buildExecutionGenerator(b.children || [], depth + 1);
          }
        } else if (b.type === 'repeat_until_enemy') {
          let loopCount = 0;
          while (loopCount < 30 && simRef.current.running) {
            const dir = DIRS[simRef.current.mech.dir];
            const frontX = simRef.current.mech.x + dir.dx;
            const frontY = simRef.current.mech.y + dir.dy;
            const enemyAhead = simRef.current.enemies.some(e => e.x === frontX && e.y === frontY);
            if (enemyAhead) break;
            loopCount++;
            yield* buildExecutionGenerator(b.children || [], depth + 1);
          }
        } else if (b.type === 'if_enemy') {
          const dir = DIRS[simRef.current.mech.dir];
          const frontX = simRef.current.mech.x + dir.dx;
          const frontY = simRef.current.mech.y + dir.dy;
          const enemyAhead = simRef.current.enemies.some(e => e.x === frontX && e.y === frontY);

          if (enemyAhead) {
            yield* buildExecutionGenerator(b.thenChildren || [], depth + 1);
          } else {
            yield* buildExecutionGenerator(b.elseChildren || [], depth + 1);
          }
        } else if (b.type === 'if_path') {
          const dir = DIRS[simRef.current.mech.dir];
          const frontX = simRef.current.mech.x + dir.dx;
          const frontY = simRef.current.mech.y + dir.dy;
          const pathClear = !simRef.current.walls.some(w => w.x === frontX && w.y === frontY);

          if (pathClear) {
            yield* buildExecutionGenerator(b.thenChildren || [], depth + 1);
          } else {
            yield* buildExecutionGenerator(b.elseChildren || [], depth + 1);
          }
        } else if (b.type === 'if_path_left') {
          const leftDir = DIRS[(simRef.current.mech.dir + 3) % 4];
          const leftX = simRef.current.mech.x + leftDir.dx;
          const leftY = simRef.current.mech.y + leftDir.dy;
          const pathClear = !simRef.current.walls.some(w => w.x === leftX && w.y === leftY) &&
                            leftX >= 0 && leftX < level.grid.w && leftY >= 0 && leftY < level.grid.h;
          if (pathClear) {
            yield* buildExecutionGenerator(b.thenChildren || [], depth + 1);
          } else {
            yield* buildExecutionGenerator(b.elseChildren || [], depth + 1);
          }
        } else if (b.type === 'if_path_right') {
          const rightDir = DIRS[(simRef.current.mech.dir + 1) % 4];
          const rightX = simRef.current.mech.x + rightDir.dx;
          const rightY = simRef.current.mech.y + rightDir.dy;
          const pathClear = !simRef.current.walls.some(w => w.x === rightX && w.y === rightY) &&
                            rightX >= 0 && rightX < level.grid.w && rightY >= 0 && rightY < level.grid.h;
          if (pathClear) {
            yield* buildExecutionGenerator(b.thenChildren || [], depth + 1);
          } else {
            yield* buildExecutionGenerator(b.elseChildren || [], depth + 1);
          }
        } else if (b.type === 'if_barrel') {
          const dir = DIRS[simRef.current.mech.dir];
          const frontX = simRef.current.mech.x + dir.dx;
          const frontY = simRef.current.mech.y + dir.dy;
          const barrelAhead = simRef.current.barrels.some(bar => bar.x === frontX && bar.y === frontY);

          if (barrelAhead) {
            yield* buildExecutionGenerator(b.thenChildren || [], depth + 1);
          } else {
            yield* buildExecutionGenerator(b.elseChildren || [], depth + 1);
          }
        } else {
          yield { type: b.type, id: b.id };
        }
      }
    }

    const generator = buildExecutionGenerator(blocks);

    const stepInterval = setInterval(() => {
      const next = generator.next();
      if (next.done || !simRef.current.running) {
        clearInterval(stepInterval);
        setIsRunning(false);
        setActiveBlockId(null);
      } else {
        const result = executeStep(next.value.type, next.value.id);
        if (result === 'VICTORY') {
          clearInterval(stepInterval);
          setIsRunning(false);
        }
      }
    }, 550 / executionSpeed);

    return () => clearInterval(stepInterval);
  }, [blocks, resetArena, executeStep, executionSpeed, level, DIRS]);

  // Step-by-Step Single Execution
  const stepProgram = () => {
    if (blocks.length === 0) return;
    const b = blocks[0];
    executeStep(b.type, b.id);
  };

  // Canvas Rendering Loop
  useEffect(() => {
    let animId;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || !level || !level.grid || !level.goalPos) return;

    const gridW = level.grid.w || 8;
    const gridH = level.grid.h || 6;
    const maxTileW = Math.floor((canvas.width - 24) / gridW);
    const maxTileH = Math.floor((canvas.height - 24) / gridH);
    const tileSize = Math.max(15, Math.min(55, maxTileW, maxTileH));
    const scale = tileSize / 55;

    const render = () => {
      const s = simRef.current;
      if (!s || !s.mech || !s.walls) return;

      ctx.fillStyle = '#0a0d14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Center grid in canvas
      const offsetX = (canvas.width - gridW * tileSize) / 2;
      const offsetY = (canvas.height - gridH * tileSize) / 2;

      // Draw Grid Tiles
      for (let x = 0; x < gridW; x++) {
        for (let y = 0; y < gridH; y++) {
          const px = offsetX + x * tileSize;
          const py = offsetY + y * tileSize;

          ctx.fillStyle = (x + y) % 2 === 0 ? '#111827' : '#0f172a';
          ctx.fillRect(px, py, tileSize - 2, tileSize - 2);

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px, py, tileSize - 2, tileSize - 2);
        }
      }

      // Draw Goal Pad
      const gx = offsetX + level.goalPos.x * tileSize + tileSize / 2;
      const gy = offsetY + level.goalPos.y * tileSize + tileSize / 2;

      ctx.save();
      ctx.fillStyle = '#10b981';
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(gx, gy, 18 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = Math.max(1.5, 3 * scale);
      ctx.stroke();

      ctx.fillStyle = '#064e3b';
      ctx.font = 'bold ' + Math.max(8, Math.round(12 * scale)) + 'px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GOAL', gx, gy);
      ctx.restore();

      // Draw Walls
      s.walls.forEach(w => {
        const wx = offsetX + w.x * tileSize;
        const wy = offsetY + w.y * tileSize;

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(wx, wy, tileSize - 2, tileSize - 2);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = Math.max(1, 2 * scale);
        ctx.strokeRect(wx, wy, tileSize - 2, tileSize - 2);

        // Steel cross pattern
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + tileSize - 2, wy + tileSize - 2);
        ctx.moveTo(wx + tileSize - 2, wy);
        ctx.lineTo(wx, wy + tileSize - 2);
        ctx.stroke();
      });

      // Draw Explosive Barrels
      s.barrels.forEach(b => {
        const bx = offsetX + b.x * tileSize + tileSize / 2;
        const by = offsetY + b.y * tileSize + tileSize / 2;

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(bx, by, 16 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = Math.max(1, 2 * scale);
        ctx.stroke();

        ctx.fillStyle = 'white';
        ctx.font = 'bold ' + Math.max(7, Math.round(10 * scale)) + 'px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TNT', bx, by);
      });

      // Draw Enemies
      s.enemies.forEach(e => {
        const ex = offsetX + e.x * tileSize + tileSize / 2;
        const ey = offsetY + e.y * tileSize + tileSize / 2;

        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(ex, ey, 16 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = Math.max(1, 2 * scale);
        ctx.stroke();

        ctx.fillStyle = 'white';
        ctx.font = 'bold ' + Math.max(9, Math.round(14 * scale)) + 'px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🤖', ex, ey);
      });

      // Draw Player Combat Mech
      const mx = offsetX + s.mech.x * tileSize + tileSize / 2;
      const my = offsetY + s.mech.y * tileSize + tileSize / 2;

      ctx.save();
      ctx.translate(mx, my);

      // Rotate mech to face direction (0: North, 1: East, 2: South, 3: West)
      const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
      ctx.rotate(angles[s.mech.dir]);

      // Shield bubble
      if (s.mech.shield) {
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
        ctx.lineWidth = Math.max(1.5, 3 * scale);
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(0, 0, 24 * scale, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Mech Body
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(0, 0, 16 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = Math.max(1, 2 * scale);
      ctx.stroke();

      // Cannon Barrel pointing in direction
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(8 * scale, -4 * scale, 16 * scale, 8 * scale);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(20 * scale, -2 * scale, 4 * scale, 4 * scale);

      ctx.restore();

      // Draw Particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.life--;
        ctx.fillStyle = p.color;
        ctx.fillRect(offsetX + p.x * tileSize + 20, offsetY + p.y * tileSize + 20, 4, 4);
        if (p.life <= 0) s.particles.splice(i, 1);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [level]);

  return (
    <div className="min-h-screen bg-void text-white pt-20 pb-16 px-4 select-none">
      <div className="max-w-6xl mx-auto space-y-4">

        {/* Prototype Header Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/60 via-cyan-950/50 to-purple-950/60 border border-cyan-500/30 backdrop-blur-md shadow-2xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold text-xl">
              🧩
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  BLOCKLY ACTION GAMEMODE
                </span>
                <span className="text-xs text-white/50 font-mono">Visual Coding + Realistic Action</span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-white">
                Blockly Mech Combat Arena
              </h1>
            </div>
          </div>

          {/* Action Header Buttons & Data Status */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Auto-Save Indicator */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-xs">
              <div className={`w-2 h-2 rounded-full ${saveIndicator === 'saving' ? 'bg-amber-400 animate-ping' : 'bg-emerald-400 animate-pulse'}`} />
              <span className="text-[11px] font-bold">{saveIndicator === 'saving' ? 'Saving...' : 'Auto-Saved ✓'}</span>
            </div>

            {/* Saved Progress Modal Trigger */}
            <button
              onClick={() => setProgressModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-cyan-300 flex items-center gap-1.5 cursor-pointer"
              title="View and manage saved data"
            >
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span>SAVED ({(saveData?.completedLevels || []).length}/{BLOCKLY_LEVELS.length})</span>
            </button>

            <button
              onClick={handleMuteToggle}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono flex items-center gap-1.5"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
              <span>{isMuted ? 'UNMUTE' : 'SFX'}</span>
            </button>

            <button
              onClick={() => setApprovalModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-emerald-950/50 hover:scale-105 transition-all cursor-pointer"
            >
              <ThumbsUp className="w-4 h-4" />
              <span>APPROVE GAMEMODE</span>
            </button>
          </div>
        </div>

        {/* Level Selector Bar with Tier Filters & Progress Badges */}
        <div className="p-3.5 rounded-2xl bg-surface/80 border border-white/10 space-y-2.5">
          {/* Tier Filter Tabs */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/5 text-xs font-mono">
              <span className="text-white/40 px-2 text-[11px] font-bold">TIER:</span>
              <button
                onClick={() => setLevelTierFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  levelTierFilter === 'all' ? 'bg-cyan-500 text-black shadow' : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                All (1–40)
              </button>
              <button
                onClick={() => setLevelTierFilter('easy')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  levelTierFilter === 'easy' ? 'bg-emerald-500 text-black shadow' : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                🟢 Easy (1–10)
              </button>
              <button
                onClick={() => setLevelTierFilter('medium')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  levelTierFilter === 'medium' ? 'bg-amber-500 text-black shadow' : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                🟡 Medium (11–25)
              </button>
              <button
                onClick={() => setLevelTierFilter('hard')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  levelTierFilter === 'hard' ? 'bg-rose-500 text-black shadow' : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                🔴 Hard (26–40)
              </button>
            </div>

            <div className="text-xs font-mono text-cyan-300 hidden sm:block">
              {level.objective}
            </div>
          </div>

          {/* Scrollable Level Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5">
            {BLOCKLY_LEVELS.filter(lvl => {
              if (levelTierFilter === 'easy') return lvl.id <= 10;
              if (levelTierFilter === 'medium') return lvl.id >= 11 && lvl.id <= 25;
              if (levelTierFilter === 'hard') return lvl.id >= 26;
              return true;
            }).map((lvl) => {
              const idx = BLOCKLY_LEVELS.findIndex(l => l.id === lvl.id);
              const isUnlocked = (saveData?.unlockedLevels || [1]).includes(lvl.id);
              const isCompleted = (saveData?.completedLevels || []).includes(lvl.id);
              const starCount = (saveData?.stars || {})[lvl.id] || 0;
              const isCurrent = levelIndex === idx;

              const badgeColor = lvl.id <= 10 ? 'text-emerald-400' : lvl.id <= 25 ? 'text-amber-400' : 'text-rose-400';

              return (
                <button
                  key={lvl.id}
                  onClick={() => switchLevel(idx)}
                  disabled={!isUnlocked}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    isCurrent 
                      ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-950/50 scale-105' 
                      : isUnlocked 
                      ? 'bg-white/5 text-white/80 hover:text-white hover:bg-white/10 cursor-pointer border border-white/5' 
                      : 'bg-black/30 text-white/30 border border-white/5 cursor-not-allowed opacity-50'
                  }`}
                >
                  {!isUnlocked ? (
                    <Lock className="w-3 h-3 text-white/40" />
                  ) : isCompleted ? (
                    <span className="text-emerald-400 font-bold">✓</span>
                  ) : (
                    <span className={`text-[10px] font-mono ${badgeColor}`}>#{lvl.id}</span>
                  )}
                  <span>Lvl {lvl.id}: {lvl.title}</span>
                  {starCount > 0 && (
                    <span className="text-yellow-400 text-[10px]">
                      {'★'.repeat(starCount)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ============================================================== */}
        {/* MAIN SPLIT VIEW: ARENA (LEFT) + BLOCKLY WORKSPACE (RIGHT)      */}
        {/* ============================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

          {/* LEFT: 2D Realistic Action Arena (6 Cols) */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/80 shadow-2xl">
              {/* Canvas */}
              <canvas
                ref={canvasRef}
                width={600}
                height={420}
                className="w-full h-auto block"
              />

              {/* Victory Modal Overlay */}
              {victoryModal && (
                <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-20 flex items-center justify-center p-6 text-center">
                  <div className="max-w-sm w-full bg-surface border border-emerald-500/40 p-6 rounded-3xl shadow-2xl space-y-4">
                    <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center mx-auto text-emerald-400 text-3xl">
                      🏆
                    </div>
                    <h3 className="text-xl font-black text-white">LEVEL COMPLETE!</h3>

                    {/* Stars earned */}
                    <div className="flex items-center justify-center gap-1.5 text-yellow-400 text-lg">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-5 h-5 ${i < victoryStats.stars ? 'fill-yellow-400' : 'text-white/20'}`} 
                        />
                      ))}
                    </div>

                    <p className="text-xs text-white/70">
                      Executed in {victoryStats.blockCount} blocks. Solution and level progress have been saved to your browser!
                    </p>

                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] flex items-center justify-center gap-1.5">
                      <Save className="w-3.5 h-3.5" />
                      <span>Data Saved & Next Level Unlocked!</span>
                    </div>

                    <div className="flex gap-2 justify-center pt-2">
                      {levelIndex < BLOCKLY_LEVELS.length - 1 && (
                        <button
                          onClick={() => switchLevel(levelIndex + 1)}
                          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs cursor-pointer shadow-lg shadow-emerald-950/50"
                        >
                          Next Level &rarr;
                        </button>
                      )}
                      <button
                        onClick={resetArena}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-xs cursor-pointer"
                      >
                        Replay Level
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Run Controls Toolbar */}
            <div className="p-3 rounded-2xl bg-surface/80 border border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={runProgram}
                  disabled={isRunning}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black font-bold font-mono text-xs shadow-lg shadow-emerald-950/50 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>RUN PROGRAM</span>
                </button>

                <button
                  onClick={stepProgram}
                  disabled={isRunning}
                  className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 text-white font-mono text-xs flex items-center gap-1 cursor-pointer"
                  title="Execute exactly 1 block"
                >
                  <StepForward className="w-4 h-4" />
                  <span>STEP</span>
                </button>

                <button
                  onClick={resetArena}
                  className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-amber-300 font-mono text-xs flex items-center gap-1 cursor-pointer"
                  title="Reset mech to start"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>RESET</span>
                </button>
              </div>

              {/* Speed toggle with saved preference */}
              <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
                {[1, 2, 4].map(spd => (
                  <button
                    key={spd}
                    onClick={() => handleSpeedChange(spd)}
                    className={`px-2 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                      executionSpeed === spd ? 'bg-cyan-500 text-black' : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>

            {/* Telemetry Console */}
            <div className="p-3 rounded-2xl bg-black/90 border border-white/10 font-mono text-[11px] max-h-36 overflow-y-auto space-y-1">
              {logs.map((log, i) => (
                <div key={i} className={log.includes('DESTROYED') || log.includes('VICTORY') ? 'text-emerald-400' : 'text-white/60'}>
                  {log}
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Visual Blockly Workspace & Toolbox (6 Cols) */}
          <div className="lg:col-span-6 space-y-3 flex flex-col">
            
            {/* View Switcher: Blocks vs JavaScript Code */}
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/5">
                <button
                  onClick={() => setViewTab('blocks')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                    viewTab === 'blocks' ? 'bg-cyan-500 text-black' : 'text-white/60 hover:text-white'
                  }`}
                >
                  <span>🧩 Visual Blocks</span>
                </button>
                <button
                  onClick={() => setViewTab('code')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                    viewTab === 'code' ? 'bg-cyan-500 text-black' : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>JavaScript Code</span>
                </button>
              </div>

              {/* Data Reset & Clear Actions */}
              <div className="flex items-center gap-2.5">
                <button
                  onClick={resetBlocksToDefault}
                  className="text-xs font-mono text-white/50 hover:text-amber-300 flex items-center gap-1 transition-colors cursor-pointer"
                  title="Reset this level to starter blocks"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Blocks</span>
                </button>
                <button
                  onClick={clearAllBlocks}
                  className="text-xs font-mono text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* VIEW TAB 1: VISUAL BLOCKLY WORKSPACE */}
            {viewTab === 'blocks' && (
              <div className="space-y-3">
                {/* Visual Block Toolbox (Categorized Palette) */}
                <div className="p-3.5 rounded-2xl bg-surface/90 border border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-white/50 uppercase tracking-wider">
                      🧩 Block Toolbox (Click to add to workspace)
                    </span>
                    <span className="text-[10px] text-cyan-400 font-mono">16 Visual Blocks</span>
                  </div>

                  {/* Category 1: ACTIONS */}
                  <div className="space-y-1">
                    <div className="text-[9px] font-mono text-cyan-400/80 uppercase font-bold tracking-wider">
                      Movement & Combat Actions
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => addBlock('move')}
                        className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>⬆️ moveForward()</span>
                      </button>
                      <button
                        onClick={() => addBlock('dash')}
                        className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>⚡ dash(2)</span>
                      </button>
                      <button
                        onClick={() => addBlock('move_backward')}
                        className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>⬇️ moveBackward()</span>
                      </button>
                      <button
                        onClick={() => addBlock('turn_left')}
                        className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>↺ turnLeft()</span>
                      </button>
                      <button
                        onClick={() => addBlock('turn_right')}
                        className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>↻ turnRight()</span>
                      </button>
                      <button
                        onClick={() => addBlock('turn_around')}
                        className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>🔄 turnAround() [180°]</span>
                      </button>
                      <button
                        onClick={() => addBlock('shoot')}
                        className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>💥 fireCannon()</span>
                      </button>
                      <button
                        onClick={() => addBlock('shield')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>🛡️ shield()</span>
                      </button>
                      <button
                        onClick={() => addBlock('emp_blast')}
                        className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>⚡ empBlast() [360°]</span>
                      </button>
                    </div>
                  </div>

                  {/* Category 2: LOOPS */}
                  <div className="space-y-1 pt-1 border-t border-white/5">
                    <div className="text-[9px] font-mono text-amber-400/80 uppercase font-bold tracking-wider">
                      Loops & Iteration Controls
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => addBlock('repeat_times')}
                        className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>🔁 repeat (N) times</span>
                      </button>
                      <button
                        onClick={() => addBlock('repeat_while')}
                        className="px-2.5 py-1 rounded-lg bg-amber-700 hover:bg-amber-600 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>🔁 repeat while (!goal)</span>
                      </button>
                      <button
                        onClick={() => addBlock('repeat_while_path')}
                        className="px-2.5 py-1 rounded-lg bg-amber-800 hover:bg-amber-700 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>🔁 repeat while (pathClear)</span>
                      </button>
                      <button
                        onClick={() => addBlock('repeat_until_enemy')}
                        className="px-2.5 py-1 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>🔁 repeat until (enemy)</span>
                      </button>
                    </div>
                  </div>

                  {/* Category 3: CONDITIONALS */}
                  <div className="space-y-1 pt-1 border-t border-white/5">
                    <div className="text-[9px] font-mono text-purple-400/80 uppercase font-bold tracking-wider">
                      Sensors & Conditionals (If / Else)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => addBlock('if_enemy')}
                        className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>❓ if (enemyAhead)</span>
                      </button>
                      <button
                        onClick={() => addBlock('if_path')}
                        className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>❓ if (pathAhead)</span>
                      </button>
                      <button
                        onClick={() => addBlock('if_path_left')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>❓ if (pathLeft)</span>
                      </button>
                      <button
                        onClick={() => addBlock('if_path_right')}
                        className="px-2.5 py-1 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>❓ if (pathRight)</span>
                      </button>
                      <button
                        onClick={() => addBlock('if_barrel')}
                        className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-mono font-bold text-xs shadow transition-all hover:scale-105 cursor-pointer flex items-center gap-1"
                      >
                        <span>❓ if (barrelAhead)</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Visual Blocks Stack Area */}
                <div className="p-4 rounded-2xl bg-black/60 border border-white/10 min-h-[320px] max-h-[460px] overflow-y-auto space-y-2">
                  {blocks.length === 0 ? (
                    <div className="text-center py-12 text-white/30 font-mono text-xs">
                      No blocks in workspace. Click blocks from the toolbox above to build your program!
                    </div>
                  ) : (
                    blocks.map((b) => renderBlocklyBlock(b, activeBlockId, removeBlock, addChildBlock, updateBlockProp))
                  )}
                </div>
              </div>
            )}

            {/* VIEW TAB 2: LIVE JAVASCRIPT CODE SYNTAX */}
            {viewTab === 'code' && (
              <div className="p-4 rounded-2xl bg-black/90 border border-cyan-500/30 space-y-2 font-mono text-xs">
                <div className="text-white/40 text-[11px] flex justify-between">
                  <span>GENERATED SCRIPT (JavaScript ES6)</span>
                  <span className="text-cyan-400">Read-Only View</span>
                </div>
                <pre className="p-4 rounded-xl bg-black border border-white/5 text-cyan-300 leading-relaxed overflow-x-auto min-h-[320px]">
                  {generateCodeString(blocks) || '// Add blocks to generate code'}
                </pre>
              </div>
            )}

          </div>

        </div>

        {/* ============================================================== */}
        {/* APPROVAL & FEEDBACK MODAL                                      */}
        {/* ============================================================== */}
        <AnimatePresence>
          {approvalModalOpen && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="max-w-xl w-full bg-surface border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-black font-black text-xl shadow-lg">
                      🧩
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white">Approve Blockly Gamemode?</h3>
                      <p className="text-xs text-white/60">Is this visual block programming style what you wanted?</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setApprovalModalOpen(false)}
                    className="text-white/40 hover:text-white text-lg p-1"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-300 leading-relaxed space-y-2">
                  <strong>Blockly Action Mechanics Implemented:</strong>
                  <ul className="list-disc pl-4 space-y-1 text-white/70">
                    <li>Visual interlocking puzzle blocks (Motion, Turns, Cannon Shooting, Shielding).</li>
                    <li>Nested Control loops (`repeat while (!goal)`) and Sensing Conditionals (`if (enemyAhead)`).</li>
                    <li>Step-by-step debugger and live block execution highlighter.</li>
                    <li>Split Visual Blocks & Live JavaScript code generator.</li>
                    <li>Realistic 2D combat arena with explosive barrels, enemy patrol drones, and laser ballistics.</li>
                  </ul>
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button
                    onClick={() => setApprovalModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white/70 text-xs font-mono"
                  >
                    Keep Testing
                  </button>
                  <button
                    onClick={() => {
                      setApprovalModalOpen(false);
                      setLogs(prev => ['[APPROVED] User approved Blockly Action Gamemode concept!', ...prev]);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-950/50"
                  >
                    Yes, Exactly What I Wanted!
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ============================================================== */}
        {/* SAVED PROGRESS & DATA MANAGEMENT MODAL                         */}
        {/* ============================================================== */}
        <AnimatePresence>
          {progressModalOpen && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="max-w-md w-full bg-surface border border-white/15 rounded-3xl p-6 shadow-2xl space-y-5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
                      <Database className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base">Saved Progress & Data</h3>
                      <p className="text-xs text-white/50">Stored in your browser's LocalStorage</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setProgressModalOpen(false)}
                    className="text-white/40 hover:text-white p-1"
                  >
                    ✕
                  </button>
                </div>

                {/* Telemetry Stats */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                    <div className="text-white/50">Levels Unlocked</div>
                    <div className="text-lg font-black text-cyan-400">{(saveData?.unlockedLevels || [1]).length} / {BLOCKLY_LEVELS.length}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                    <div className="text-white/50">Levels Completed</div>
                    <div className="text-lg font-black text-emerald-400">{(saveData?.completedLevels || []).length} / {BLOCKLY_LEVELS.length}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                    <div className="text-white/50">Stars Collected</div>
                    <div className="text-lg font-black text-yellow-400 flex items-center gap-1">
                      {Object.values(saveData?.stars || {}).reduce((a, b) => a + (Number(b) || 0), 0)} <Star className="w-4 h-4 fill-yellow-400 inline" />
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                    <div className="text-white/50">Saved Code Blocks</div>
                    <div className="text-lg font-black text-purple-400">
                      {Object.keys(saveData?.savedBlocks || {}).length} Levels Saved
                    </div>
                  </div>
                </div>

                {/* Storage Status Info */}
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 leading-relaxed flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
                  <span>
                    Auto-save is <strong>active</strong>! Every block placed, loop assembled, and star earned is automatically saved. When you reload or return, your custom code is preserved.
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <button
                    onClick={resetAllProgress}
                    className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Reset All Data</span>
                  </button>
                  <button
                    onClick={() => setProgressModalOpen(false)}
                    className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs cursor-pointer shadow-lg shadow-cyan-950/50"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

// ==========================================
// RENDER INDIVIDUAL BLOCKLY PUZZLE BLOCKS
// ==========================================
function renderBlocklyBlock(block, activeId, onRemove, onAddChild, onUpdateProp) {
  if (!block || !block.id) return null;
  const isActive = activeId === block.id;

  // Basic Action Blocks
  if (
    block.type === 'move' || block.type === 'move_backward' || block.type === 'dash' ||
    block.type === 'turn_left' || block.type === 'turn_right' || block.type === 'turn_around' ||
    block.type === 'shoot' || block.type === 'shield' || block.type === 'emp_blast'
  ) {
    const colorClass = 
      block.type === 'shoot' ? 'bg-red-600 border-red-500' :
      block.type === 'shield' ? 'bg-emerald-600 border-emerald-500' :
      block.type === 'dash' ? 'bg-cyan-600 border-cyan-500' :
      block.type === 'emp_blast' ? 'bg-purple-600 border-purple-400 shadow-purple-900/50' :
      block.type === 'turn_around' ? 'bg-indigo-600 border-indigo-500' :
      block.type === 'move_backward' ? 'bg-blue-700 border-blue-500' :
      'bg-blue-600 border-blue-500';

    const label = 
      block.type === 'move' ? '⬆️ moveForward()' :
      block.type === 'move_backward' ? '⬇️ moveBackward() [Reverse]' :
      block.type === 'dash' ? '⚡ dash(2) [Rocket Surge]' :
      block.type === 'turn_left' ? '↺ turnLeft()' :
      block.type === 'turn_right' ? '↻ turnRight()' :
      block.type === 'turn_around' ? '🔄 turnAround() [180°]' :
      block.type === 'emp_blast' ? '⚡ empBlast() [360° Burst]' :
      block.type === 'shoot' ? '💥 fireCannon()' : '🛡️ shield()';

    return (
      <div
        key={block.id}
        className={`relative flex items-center justify-between px-3 py-2 rounded-xl border text-white font-mono text-xs font-bold transition-all shadow-md ${colorClass} ${
          isActive ? 'ring-4 ring-yellow-400 scale-[1.02] shadow-yellow-500/50' : ''
        }`}
      >
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-white/40" />
          <span>{label}</span>
        </div>
        <button
          onClick={() => onRemove(block.id)}
          className="text-white/50 hover:text-white p-0.5 cursor-pointer"
          title="Delete block"
        >
          ✕
        </button>
      </div>
    );
  }

  // ── LOOP: REPEAT N TIMES ───────────────────────────────────────────
  if (block.type === 'repeat_times') {
    const count = block.count || 3;
    return (
      <div
        key={block.id}
        className={`rounded-2xl border bg-amber-600/95 border-amber-400 p-2.5 text-white font-mono text-xs shadow-md space-y-2 ${
          isActive ? 'ring-4 ring-yellow-400 shadow-yellow-500/50' : ''
        }`}
      >
        <div className="flex items-center justify-between font-bold">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span>🔁</span>
            <span>repeat</span>
            <div className="flex items-center bg-black/40 rounded-lg border border-amber-300/40 px-1 py-0.5 gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateProp && onUpdateProp(block.id, 'count', Math.max(1, count - 1));
                }}
                className="px-1 text-amber-200 hover:text-white font-black cursor-pointer text-xs"
                title="Decrease iterations"
              >
                -
              </button>
              <span className="text-amber-100 font-mono font-bold px-1 text-xs">{count}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateProp && onUpdateProp(block.id, 'count', Math.min(20, count + 1));
                }}
                className="px-1 text-amber-200 hover:text-white font-black cursor-pointer text-xs"
                title="Increase iterations"
              >
                +
              </button>
            </div>
            <span>times do :</span>
          </div>
          <button
            onClick={() => onRemove(block.id)}
            className="text-white/50 hover:text-white p-0.5 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="pl-3.5 border-l-4 border-amber-300/80 space-y-1.5 py-1 min-h-[40px] bg-black/25 rounded-r-xl p-2">
          {block.children && block.children.length > 0 ? (
            block.children.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Empty loop. Add blocks below:</div>
          )}

          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'move', 'children')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + move
            </button>
            <button
              onClick={() => onAddChild(block.id, 'dash', 'children')}
              className="px-2 py-0.5 rounded bg-cyan-500 text-[10px] font-bold text-white hover:bg-cyan-400 cursor-pointer"
            >
              + dash
            </button>
            <button
              onClick={() => onAddChild(block.id, 'shoot', 'children')}
              className="px-2 py-0.5 rounded bg-red-500 text-[10px] font-bold text-white hover:bg-red-400 cursor-pointer"
            >
              + shoot
            </button>
            <button
              onClick={() => onAddChild(block.id, 'turn_right', 'children')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + turnRight
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── LOOP: REPEAT WHILE NOT AT GOAL ─────────────────────────────────
  if (block.type === 'repeat_while') {
    return (
      <div
        key={block.id}
        className={`rounded-2xl border bg-amber-700/90 border-amber-500 p-2.5 text-white font-mono text-xs shadow-md space-y-2 ${
          isActive ? 'ring-4 ring-yellow-400 shadow-yellow-500/50' : ''
        }`}
      >
        <div className="flex items-center justify-between font-bold">
          <div className="flex items-center gap-1.5">
            <span>🔁</span>
            <span>repeat while ( !isAtGoal() ) :</span>
          </div>
          <button
            onClick={() => onRemove(block.id)}
            className="text-white/50 hover:text-white p-0.5 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="pl-3.5 border-l-4 border-amber-400/80 space-y-1.5 py-1 min-h-[40px] bg-black/25 rounded-r-xl p-2">
          {block.children && block.children.length > 0 ? (
            block.children.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Empty loop. Add blocks below:</div>
          )}

          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'move', 'children')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + move
            </button>
            <button
              onClick={() => onAddChild(block.id, 'shoot', 'children')}
              className="px-2 py-0.5 rounded bg-red-500 text-[10px] font-bold text-white hover:bg-red-400 cursor-pointer"
            >
              + shoot
            </button>
            <button
              onClick={() => onAddChild(block.id, 'turn_right', 'children')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + turnRight
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── LOOP: REPEAT WHILE PATH CLEAR ──────────────────────────────────
  if (block.type === 'repeat_while_path') {
    return (
      <div
        key={block.id}
        className={`rounded-2xl border bg-amber-800/90 border-amber-600 p-2.5 text-white font-mono text-xs shadow-md space-y-2 ${
          isActive ? 'ring-4 ring-yellow-400 shadow-yellow-500/50' : ''
        }`}
      >
        <div className="flex items-center justify-between font-bold">
          <div className="flex items-center gap-1.5">
            <span>🔁</span>
            <span>repeat while ( pathClearAhead() ) :</span>
          </div>
          <button
            onClick={() => onRemove(block.id)}
            className="text-white/50 hover:text-white p-0.5 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="pl-3.5 border-l-4 border-amber-500/80 space-y-1.5 py-1 min-h-[40px] bg-black/25 rounded-r-xl p-2">
          {block.children && block.children.length > 0 ? (
            block.children.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Execute while path is unobstructed:</div>
          )}

          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'move', 'children')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + move
            </button>
            <button
              onClick={() => onAddChild(block.id, 'dash', 'children')}
              className="px-2 py-0.5 rounded bg-cyan-500 text-[10px] font-bold text-white hover:bg-cyan-400 cursor-pointer"
            >
              + dash
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── LOOP: REPEAT UNTIL ENEMY IN SIGHT ───────────────────────────────
  if (block.type === 'repeat_until_enemy') {
    return (
      <div
        key={block.id}
        className={`rounded-2xl border bg-orange-600/90 border-orange-400 p-2.5 text-white font-mono text-xs shadow-md space-y-2 ${
          isActive ? 'ring-4 ring-yellow-400 shadow-yellow-500/50' : ''
        }`}
      >
        <div className="flex items-center justify-between font-bold">
          <div className="flex items-center gap-1.5">
            <span>🔁</span>
            <span>repeat until ( enemyAhead() ) :</span>
          </div>
          <button
            onClick={() => onRemove(block.id)}
            className="text-white/50 hover:text-white p-0.5 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="pl-3.5 border-l-4 border-orange-300/80 space-y-1.5 py-1 min-h-[40px] bg-black/25 rounded-r-xl p-2">
          {block.children && block.children.length > 0 ? (
            block.children.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Advance or patrol until hostile detected:</div>
          )}

          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'move', 'children')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + move
            </button>
            <button
              onClick={() => onAddChild(block.id, 'dash', 'children')}
              className="px-2 py-0.5 rounded bg-cyan-500 text-[10px] font-bold text-white hover:bg-cyan-400 cursor-pointer"
            >
              + dash
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── CONDITIONAL: IF ENEMY AHEAD ────────────────────────────────────
  if (block.type === 'if_enemy') {
    return (
      <div
        key={block.id}
        className={`rounded-2xl border bg-purple-700/90 border-purple-500 p-2.5 text-white font-mono text-xs shadow-md space-y-2 ${
          isActive ? 'ring-4 ring-yellow-400 shadow-yellow-500/50' : ''
        }`}
      >
        <div className="flex items-center justify-between font-bold">
          <div className="flex items-center gap-1.5">
            <span>❓</span>
            <span>if ( enemyAhead() ) :</span>
          </div>
          <button onClick={() => onRemove(block.id)} className="text-white/50 hover:text-white p-0.5 cursor-pointer">✕</button>
        </div>

        <div className="pl-3 border-l-4 border-purple-400/60 space-y-1 bg-black/25 rounded-r-xl p-2">
          <div className="text-[10px] text-purple-200 uppercase font-bold">then do:</div>
          {block.thenChildren && block.thenChildren.length > 0 ? (
            block.thenChildren.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Add action when enemy is ahead:</div>
          )}
          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'shoot', 'thenChildren')}
              className="px-2 py-0.5 rounded bg-red-500 text-[10px] font-bold text-white hover:bg-red-400 cursor-pointer"
            >
              + fireCannon
            </button>
            <button
              onClick={() => onAddChild(block.id, 'emp_blast', 'thenChildren')}
              className="px-2 py-0.5 rounded bg-purple-500 text-[10px] font-bold text-white hover:bg-purple-400 cursor-pointer"
            >
              + empBlast
            </button>
            <button
              onClick={() => onAddChild(block.id, 'shield', 'thenChildren')}
              className="px-2 py-0.5 rounded bg-emerald-500 text-[10px] font-bold text-white hover:bg-emerald-400 cursor-pointer"
            >
              + shield
            </button>
          </div>
        </div>

        <div className="pl-3 border-l-4 border-purple-400/60 space-y-1 bg-black/25 rounded-r-xl p-2">
          <div className="text-[10px] text-purple-200 uppercase font-bold">else do:</div>
          {block.elseChildren && block.elseChildren.length > 0 ? (
            block.elseChildren.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Add action when path is clear:</div>
          )}
          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'move', 'elseChildren')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + moveForward
            </button>
            <button
              onClick={() => onAddChild(block.id, 'dash', 'elseChildren')}
              className="px-2 py-0.5 rounded bg-cyan-500 text-[10px] font-bold text-white hover:bg-cyan-400 cursor-pointer"
            >
              + dash
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── CONDITIONAL: IF PATH CLEAR AHEAD ───────────────────────────────
  if (block.type === 'if_path') {
    return (
      <div
        key={block.id}
        className={`rounded-2xl border bg-teal-700/90 border-teal-500 p-2.5 text-white font-mono text-xs shadow-md space-y-2 ${
          isActive ? 'ring-4 ring-yellow-400 shadow-yellow-500/50' : ''
        }`}
      >
        <div className="flex items-center justify-between font-bold">
          <div className="flex items-center gap-1.5">
            <span>❓</span>
            <span>if ( pathClearAhead() ) :</span>
          </div>
          <button onClick={() => onRemove(block.id)} className="text-white/50 hover:text-white p-0.5 cursor-pointer">✕</button>
        </div>

        <div className="pl-3 border-l-4 border-teal-400/60 space-y-1 bg-black/25 rounded-r-xl p-2">
          <div className="text-[10px] text-teal-200 uppercase font-bold">then do:</div>
          {block.thenChildren && block.thenChildren.length > 0 ? (
            block.thenChildren.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Add action when path is clear:</div>
          )}
          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'move', 'thenChildren')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + moveForward
            </button>
            <button
              onClick={() => onAddChild(block.id, 'dash', 'thenChildren')}
              className="px-2 py-0.5 rounded bg-cyan-500 text-[10px] font-bold text-white hover:bg-cyan-400 cursor-pointer"
            >
              + dash
            </button>
          </div>
        </div>

        <div className="pl-3 border-l-4 border-teal-400/60 space-y-1 bg-black/25 rounded-r-xl p-2">
          <div className="text-[10px] text-teal-200 uppercase font-bold">else do:</div>
          {block.elseChildren && block.elseChildren.length > 0 ? (
            block.elseChildren.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Add action when wall is ahead:</div>
          )}
          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'turn_right', 'elseChildren')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + turnRight
            </button>
            <button
              onClick={() => onAddChild(block.id, 'turn_left', 'elseChildren')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + turnLeft
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── CONDITIONAL: IF PATH CLEAR LEFT ────────────────────────────────
  if (block.type === 'if_path_left') {
    return (
      <div
        key={block.id}
        className={`rounded-2xl border bg-emerald-800/90 border-emerald-600 p-2.5 text-white font-mono text-xs shadow-md space-y-2 ${
          isActive ? 'ring-4 ring-yellow-400 shadow-yellow-500/50' : ''
        }`}
      >
        <div className="flex items-center justify-between font-bold">
          <div className="flex items-center gap-1.5">
            <span>❓</span>
            <span>if ( pathClearLeft() ) :</span>
          </div>
          <button onClick={() => onRemove(block.id)} className="text-white/50 hover:text-white p-0.5 cursor-pointer">✕</button>
        </div>

        <div className="pl-3 border-l-4 border-emerald-400/60 space-y-1 bg-black/25 rounded-r-xl p-2">
          <div className="text-[10px] text-emerald-200 uppercase font-bold">then do:</div>
          {block.thenChildren && block.thenChildren.length > 0 ? (
            block.thenChildren.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Add action when left is clear:</div>
          )}
          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'turn_left', 'thenChildren')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + turnLeft
            </button>
          </div>
        </div>

        <div className="pl-3 border-l-4 border-emerald-400/60 space-y-1 bg-black/25 rounded-r-xl p-2">
          <div className="text-[10px] text-emerald-200 uppercase font-bold">else do:</div>
          {block.elseChildren && block.elseChildren.length > 0 ? (
            block.elseChildren.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Add action when left is blocked:</div>
          )}
          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'move', 'elseChildren')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + moveForward
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── CONDITIONAL: IF PATH CLEAR RIGHT ───────────────────────────────
  if (block.type === 'if_path_right') {
    return (
      <div
        key={block.id}
        className={`rounded-2xl border bg-teal-800/90 border-teal-600 p-2.5 text-white font-mono text-xs shadow-md space-y-2 ${
          isActive ? 'ring-4 ring-yellow-400 shadow-yellow-500/50' : ''
        }`}
      >
        <div className="flex items-center justify-between font-bold">
          <div className="flex items-center gap-1.5">
            <span>❓</span>
            <span>if ( pathClearRight() ) :</span>
          </div>
          <button onClick={() => onRemove(block.id)} className="text-white/50 hover:text-white p-0.5 cursor-pointer">✕</button>
        </div>

        <div className="pl-3 border-l-4 border-teal-400/60 space-y-1 bg-black/25 rounded-r-xl p-2">
          <div className="text-[10px] text-teal-200 uppercase font-bold">then do:</div>
          {block.thenChildren && block.thenChildren.length > 0 ? (
            block.thenChildren.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Add action when right is clear:</div>
          )}
          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'turn_right', 'thenChildren')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + turnRight
            </button>
          </div>
        </div>

        <div className="pl-3 border-l-4 border-teal-400/60 space-y-1 bg-black/25 rounded-r-xl p-2">
          <div className="text-[10px] text-teal-200 uppercase font-bold">else do:</div>
          {block.elseChildren && block.elseChildren.length > 0 ? (
            block.elseChildren.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Add action when right is blocked:</div>
          )}
          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'move', 'elseChildren')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + moveForward
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── CONDITIONAL: IF BARREL AHEAD ───────────────────────────────────
  if (block.type === 'if_barrel') {
    return (
      <div
        key={block.id}
        className={`rounded-2xl border bg-rose-700/90 border-rose-500 p-2.5 text-white font-mono text-xs shadow-md space-y-2 ${
          isActive ? 'ring-4 ring-yellow-400 shadow-yellow-500/50' : ''
        }`}
      >
        <div className="flex items-center justify-between font-bold">
          <div className="flex items-center gap-1.5">
            <span>💥</span>
            <span>if ( barrelAhead() ) :</span>
          </div>
          <button onClick={() => onRemove(block.id)} className="text-white/50 hover:text-white p-0.5 cursor-pointer">✕</button>
        </div>

        <div className="pl-3 border-l-4 border-rose-400/60 space-y-1 bg-black/25 rounded-r-xl p-2">
          <div className="text-[10px] text-rose-200 uppercase font-bold">then do:</div>
          {block.thenChildren && block.thenChildren.length > 0 ? (
            block.thenChildren.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Add action when barrel is ahead:</div>
          )}
          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'shoot', 'thenChildren')}
              className="px-2 py-0.5 rounded bg-red-500 text-[10px] font-bold text-white hover:bg-red-400 cursor-pointer"
            >
              + fireCannon
            </button>
          </div>
        </div>

        <div className="pl-3 border-l-4 border-rose-400/60 space-y-1 bg-black/25 rounded-r-xl p-2">
          <div className="text-[10px] text-rose-200 uppercase font-bold">else do:</div>
          {block.elseChildren && block.elseChildren.length > 0 ? (
            block.elseChildren.map(c => renderBlocklyBlock(c, activeId, onRemove, onAddChild, onUpdateProp))
          ) : (
            <div className="text-[10px] text-white/50 italic">Add action when no barrel:</div>
          )}
          <div className="flex gap-1 pt-1 flex-wrap">
            <button
              onClick={() => onAddChild(block.id, 'move', 'elseChildren')}
              className="px-2 py-0.5 rounded bg-blue-500 text-[10px] font-bold text-white hover:bg-blue-400 cursor-pointer"
            >
              + moveForward
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
