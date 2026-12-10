import { useGame } from '../context/GameContext';
import { Link, useLocation } from 'react-router-dom';
import { Home, Map, Code2, Trophy, Menu, X, Gamepad2, Layers, Keyboard, Swords, Car } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { state } = useGame();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/play', label: 'Play', icon: Map },
    { to: '/learn', label: 'Learn', icon: Code2 },
    { to: '/parkour', label: 'JS Parkour', icon: Gamepad2 },
    { to: '/cyber-breach', label: 'Blockly Action', icon: Layers },
    { to: '/speed-typing', label: 'Speed Typing', icon: Keyboard },
    { to: '/fruit-ninja', label: 'Fruit Ninja', icon: Swords, isNew: true },
    { to: '/keyjump', label: 'KeyJump', icon: Keyboard, isNew: true },
    { to: '/street-racing', label: 'Street Racing', icon: Car, isNew: true },
  ];

  const playerLevel = Math.floor(state.totalXp / 500) + 1;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 xl:px-8 2xl:px-12">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center text-lg font-bold shadow-lg shadow-purple-900/30 group-hover:shadow-purple-700/40 transition-shadow">
              ⚡
            </div>
            <span className="text-lg font-bold tracking-tight">
              <span className="gradient-text">Vibe</span>
              <span className="text-white/80">Code</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {links.map(({ to, label, icon: Icon, isNew }) => (
              <Link
                key={to}
                to={to}
                className={`
                  flex items-center gap-1.5 px-2.5 xl:px-3.5 py-2 rounded-xl text-xs xl:text-sm font-medium transition-all whitespace-nowrap
                  ${location.pathname === to
                    ? 'bg-white/10 text-white shadow-inner'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                <Icon className={`w-4 h-4 ${isNew ? 'text-cyan-400' : ''}`} />
                {label}
                {isNew && (
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider animate-pulse">
                    NEW
                  </span>
                )}
              </Link>
            ))}
          </div>

          {/* Player badge */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/20">
              <Trophy className="w-4 h-4 text-yellow-400" />
              <span className="text-sm font-semibold text-yellow-300">{state.totalXp} XP</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-sm shadow-lg">
              🧙‍♂️
            </div>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden py-4 border-t border-white/5 flex flex-col gap-2">
            {links.map(({ to, label, icon: Icon, isNew }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`
                  flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium
                  ${location.pathname === to
                    ? 'bg-white/10 text-white'
                    : 'text-white/50 hover:text-white'
                  }
                `}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${isNew ? 'text-cyan-400' : ''}`} />
                  {label}
                </div>
                {isNew && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider">
                    NEW
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
