import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import LevelMap from '../components/LevelMap';
import StarField from '../components/StarField';
import { motion } from 'framer-motion';

export default function PlayPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useGame();
  const [showNameModal, setShowNameModal] = useState(!state.playerName);
  const [nameInput, setNameInput] = useState('');

  const handleSetName = () => {
    if (nameInput.trim()) {
      dispatch({ type: 'SET_PLAYER_NAME', payload: nameInput.trim() });
      setShowNameModal(false);
    }
  };

  const handleSelectLevel = (levelIndex) => {
    dispatch({ type: 'SELECT_LEVEL', payload: levelIndex });
    navigate(`/play/level/${levelIndex}`);
  };

  return (
    <div className="min-h-screen relative pt-24 pb-16 px-4">
      <StarField count={60} />

      {/* Name modal */}
      {showNameModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass p-8 rounded-3xl max-w-md w-full mx-4 text-center"
          >
            <div className="text-5xl mb-4">🧙‍♂️</div>
            <h2 className="text-2xl font-bold text-white mb-2">Welcome, Coder!</h2>
            <p className="text-white/50 mb-6">What shall we call you on your quest?</p>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSetName()}
              placeholder="Enter your name..."
              className="w-full px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 transition-all text-center text-lg"
              autoFocus
            />
            <button
              onClick={handleSetName}
              disabled={!nameInput.trim()}
              className="mt-4 w-full px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-bold text-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:hover:scale-100 cursor-pointer"
            >
              Begin Quest ⚡
            </button>
          </motion.div>
        </div>
      )}

      <div className="relative z-10 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3">
            Quest <span className="gradient-text">Map</span>
          </h1>
          <p className="text-white/40 text-lg">
            Choose a level and start coding your way through!
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <LevelMap onSelectLevel={handleSelectLevel} />
        </motion.div>
      </div>
    </div>
  );
}
