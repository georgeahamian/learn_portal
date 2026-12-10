import { Routes, Route, Navigate } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import PlayPage from './pages/PlayPage';
import GamePage from './pages/GamePage';
import LearnPage from './pages/LearnPage';
import ParkourGame from './pages/ParkourGame';
import BlocklyActionGame from './pages/BlocklyActionGame';
import CyberBreachGame from './pages/CyberBreachGame';
import SpeedTypingGame from './pages/SpeedTypingGame';
import FruitNinjaTyper from './pages/FruitNinjaTyper';
import KeyJumpGame from './pages/KeyJumpGame';
import StreetRacingGame from './pages/StreetRacingGame';

export default function App() {
  return (
    <ErrorBoundary>
      <GameProvider>
        <div className="min-h-screen bg-void text-white">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/play" element={<PlayPage />} />
            <Route path="/play/level/:levelIndex" element={<GamePage />} />
            <Route path="/learn" element={<LearnPage />} />
            <Route path="/parkour" element={<ParkourGame />} />
            {/* Speed Typing for Code Gamemode */}
            <Route path="/speed-typing" element={<SpeedTypingGame />} />
            <Route path="/typing" element={<SpeedTypingGame />} />
            <Route path="/code-typing" element={<SpeedTypingGame />} />
            {/* Fruit Ninja Typer Gamemode */}
            <Route path="/fruit-ninja" element={<FruitNinjaTyper />} />
            <Route path="/code-ninja" element={<FruitNinjaTyper />} />
            <Route path="/ninja-typer" element={<FruitNinjaTyper />} />
            <Route path="/ninja" element={<FruitNinjaTyper />} />
            {/* KeyJump Endless Runner */}
            <Route path="/keyjump" element={<KeyJumpGame />} />
            <Route path="/key-jump" element={<KeyJumpGame />} />
            <Route path="/jump" element={<KeyJumpGame />} />
            {/* 3D Street Racing - Ultimate Drive */}
            <Route path="/street-racing" element={<StreetRacingGame />} />
            <Route path="/racing" element={<StreetRacingGame />} />
            <Route path="/ultimate-drive" element={<StreetRacingGame />} />
            {/* Blockly Gamemode Route Aliases */}
            <Route path="/blockly-action" element={<BlocklyActionGame />} />
            <Route path="/blockly-games" element={<BlocklyActionGame />} />
            <Route path="/blocklygames" element={<BlocklyActionGame />} />
            <Route path="/blockly-game" element={<BlocklyActionGame />} />
            <Route path="/blocklygame" element={<BlocklyActionGame />} />
            <Route path="/blockly" element={<BlocklyActionGame />} />
            <Route path="/cyber-breach" element={<BlocklyActionGame />} />
            <Route path="/action-game" element={<BlocklyActionGame />} />
            <Route path="/tactical-ops" element={<CyberBreachGame />} />
            {/* Catch-all fallback route to prevent black screen on unknown paths */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </GameProvider>
    </ErrorBoundary>
  );
}
