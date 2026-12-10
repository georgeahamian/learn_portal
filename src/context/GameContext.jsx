import { createContext, useContext, useReducer, useCallback } from 'react';
import { LEVELS } from '../data/levels';

const GameContext = createContext(null);

const initialState = {
  currentLevel: 0,  // index in LEVELS
  unlockedLevels: [0],
  completedLevels: [],
  xp: 0,
  totalXp: 0,
  playerName: '',
  hintsUsed: {},
  achievements: [],
};

function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_PLAYER_NAME':
      return { ...state, playerName: action.payload };

    case 'SELECT_LEVEL':
      return { ...state, currentLevel: action.payload };

    case 'COMPLETE_LEVEL': {
      const levelId = action.payload;
      const level = LEVELS.find(l => l.id === levelId);
      const alreadyCompleted = state.completedLevels.includes(levelId);
      const nextLevelIndex = LEVELS.findIndex(l => l.id === levelId) + 1;
      const newUnlocked = nextLevelIndex < LEVELS.length && !state.unlockedLevels.includes(nextLevelIndex)
        ? [...state.unlockedLevels, nextLevelIndex]
        : state.unlockedLevels;

      return {
        ...state,
        completedLevels: alreadyCompleted
          ? state.completedLevels
          : [...state.completedLevels, levelId],
        unlockedLevels: newUnlocked,
        xp: alreadyCompleted ? state.xp : state.xp + (level?.xpReward || 0),
        totalXp: alreadyCompleted ? state.totalXp : state.totalXp + (level?.xpReward || 0),
      };
    }

    case 'USE_HINT': {
      const { levelId, hintIndex } = action.payload;
      const currentHints = state.hintsUsed[levelId] || [];
      if (currentHints.includes(hintIndex)) return state;
      return {
        ...state,
        hintsUsed: {
          ...state.hintsUsed,
          [levelId]: [...currentHints, hintIndex]
        }
      };
    }

    case 'ADD_ACHIEVEMENT': {
      if (state.achievements.includes(action.payload)) return state;
      return {
        ...state,
        achievements: [...state.achievements, action.payload]
      };
    }

    case 'ADD_XP': {
      const amount = action.payload || 0;
      return {
        ...state,
        xp: state.xp + amount,
        totalXp: state.totalXp + amount
      };
    }

    case 'RESET_PROGRESS':
      return { ...initialState };

    default:
      return state;
  }
}

export function GameProvider({ children }) {
  // Load saved state from localStorage
  const savedState = (() => {
    try {
      const saved = localStorage.getItem('vibeCodeQuest');
      return saved ? { ...initialState, ...JSON.parse(saved) } : initialState;
    } catch {
      return initialState;
    }
  })();

  const [state, dispatch] = useReducer(gameReducer, savedState);

  // Save state changes to localStorage
  const enhancedDispatch = useCallback((action) => {
    dispatch(action);
    // We save after dispatch. Because dispatch is async in React,
    // we compute the new state manually for saving:
    const newState = gameReducer(
      (() => {
        try {
          const saved = localStorage.getItem('vibeCodeQuest');
          return saved ? { ...initialState, ...JSON.parse(saved) } : initialState;
        } catch {
          return initialState;
        }
      })(),
      action
    );
    localStorage.setItem('vibeCodeQuest', JSON.stringify(newState));
  }, []);

  return (
    <GameContext.Provider value={{ state, dispatch: enhancedDispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
