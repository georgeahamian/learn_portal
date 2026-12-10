import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Code2, Zap, BookOpen, Gamepad2, Sparkles, ChevronRight, ArrowRight, Crosshair, Layers, Keyboard, Swords, Car } from 'lucide-react';
import StarField from '../components/StarField';

export default function HomePage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Car className="w-7 h-7" />,
      title: '3D Street Racing – Ultimate Drive',
      description: 'Tear through sunset highways, cyber tunnels, alpine canyons, and neon cityscapes! Drift corners, catch air off ramps, dodge traffic, and unleash Nitro.',
      color: 'from-rose-600 to-orange-500',
      glow: 'shadow-rose-900/40',
    },
    {
      icon: <Swords className="w-7 h-7" />,
      title: 'Fruit Ninja Typer',
      description: 'Slice flying fruits with katana slashes as you type JavaScript words! Rack up crazy combos, avoid bombs, and trigger freeze powerups.',
      color: 'from-rose-600 to-amber-600',
      glow: 'shadow-rose-900/40',
    },
    {
      icon: <Keyboard className="w-7 h-7" />,
      title: 'Speed Typing for Code',
      description: 'Sharpen your coding reflexes! Race against the clock typing real JavaScript snippets with live WPM, accuracy feedback, and XP streaks.',
      color: 'from-blue-600 to-indigo-600',
      glow: 'shadow-blue-900/40',
    },
    {
      icon: <Layers className="w-7 h-7" />,
      title: 'Blockly Combat Arena',
      description: 'Snap visual Blockly blocks together to program your combat mech, dodge traps, fire cannons, and outsmart enemy AI bots!',
      color: 'from-cyan-600 to-blue-600',
      glow: 'shadow-cyan-900/40',
    },
    {
      icon: <Gamepad2 className="w-7 h-7" />,
      title: 'Learn by Playing',
      description: 'Write real code to control your character through epic adventures. Every line of code moves you forward!',
      color: 'from-purple-600 to-violet-600',
      glow: 'shadow-purple-900/40',
    },
    {
      icon: <Code2 className="w-7 h-7" />,
      title: 'Real Coding Skills',
      description: 'Master variables, loops, functions, arrays, and more — all through interactive game challenges.',
      color: 'from-cyan-600 to-teal-600',
      glow: 'shadow-cyan-900/40',
    },
    {
      icon: <Sparkles className="w-7 h-7" />,
      title: 'Vibe Coding',
      description: 'Discover the art of AI-powered development. Learn to describe what you want and let the code flow.',
      color: 'from-pink-600 to-rose-600',
      glow: 'shadow-pink-900/40',
    },
    {
      icon: <Zap className="w-7 h-7" />,
      title: 'Instant Feedback',
      description: 'See your code come alive instantly. Your character reacts in real-time to every change you make.',
      color: 'from-amber-600 to-orange-600',
      glow: 'shadow-amber-900/40',
    },
  ];

  const concepts = [
    { emoji: '📦', label: 'Variables', desc: 'Store and use data' },
    { emoji: '🔁', label: 'Loops & Recursion', desc: 'Repeat and iterate' },
    { emoji: '🔀', label: 'Conditionals', desc: 'Branch decisions' },
    { emoji: '⚙️', label: 'Functions & Methods', desc: 'Reusable spells & closures' },
    { emoji: '📚', label: 'Arrays & Objects', desc: 'Collections, map, filter, reduce' },
    { emoji: '⚡', label: 'Async & ES6+', desc: 'Promises, spread, destructuring' },
    { emoji: '🏛️', label: 'Classes & OOP', desc: 'Constructors, extends, super' },
    { emoji: '🤖', label: 'Vibe Coding', desc: 'AI-assisted generation' },
    { emoji: '👑', label: 'The Void Emperor', desc: 'Level 45 Mega-Boss showdown' },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      <StarField count={120} />

      {/* Hero Section */}
      <section className="relative z-10 pt-32 pb-20 px-4">
        {/* Gradient orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[128px] pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-80 h-80 bg-cyan-600/15 rounded-full blur-[128px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-pink-600/10 rounded-full blur-[128px] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm mb-8">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span className="text-white/70">The future of learning to code</span>
            </div>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl sm:text-7xl lg:text-8xl font-black leading-[0.95] mb-6 tracking-tight"
          >
            <span className="gradient-text">Learn Code</span>
            <br />
            <span className="text-white">By Playing</span>
            <br />
            <span className="text-white/40 text-4xl sm:text-5xl lg:text-6xl font-bold">The Game</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Write code to guide your character through epic quests.
            Master programming concepts while defeating bosses, building bridges,
            and exploring enchanted worlds.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex items-center justify-center gap-4 flex-wrap"
          >
            <button
              onClick={() => navigate('/play')}
              className="neon-btn group flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-bold text-lg shadow-xl shadow-purple-900/30 hover:shadow-purple-700/40 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Play className="w-6 h-6 group-hover:scale-110 transition-transform" />
              Start Playing
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/learn')}
              className="flex items-center gap-2 px-8 py-4 rounded-2xl glass text-white/80 font-semibold text-lg hover:text-white hover:bg-white/10 transition-all cursor-pointer"
            >
              <BookOpen className="w-5 h-5" />
              Learn More
            </button>
            <button
              onClick={() => navigate('/parkour')}
              className="neon-btn group flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-rose-500 text-white font-bold text-lg shadow-xl shadow-fuchsia-900/30 hover:shadow-fuchsia-700/40 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              ⚡ JS Parkour
            </button>
            <button
              onClick={() => navigate('/cyber-breach')}
              className="neon-btn group flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold text-lg shadow-xl shadow-cyan-900/40 hover:shadow-cyan-700/50 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-cyan-400/40"
            >
              <Layers className="w-5 h-5 text-cyan-300 group-hover:scale-110 transition-transform" />
              🧩 Blockly Action
            </button>
            <button
              onClick={() => navigate('/speed-typing')}
              className="neon-btn group flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-lg shadow-xl shadow-blue-900/40 hover:shadow-blue-700/50 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-blue-400/30"
            >
              <Keyboard className="w-5 h-5 text-blue-300 group-hover:scale-110 transition-transform" />
              ⌨️ Speed Typing
            </button>
            <button
              onClick={() => navigate('/fruit-ninja')}
              className="neon-btn group flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-500 text-white font-bold text-lg shadow-xl shadow-rose-900/40 hover:shadow-rose-700/50 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-rose-400/30"
            >
              <Swords className="w-5 h-5 text-rose-300 group-hover:scale-110 transition-transform" />
              🍉 Fruit Ninja
            </button>
            <button
              onClick={() => navigate('/keyjump')}
              className="neon-btn group flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-600 to-indigo-600 text-white font-bold text-lg shadow-xl shadow-cyan-900/40 hover:shadow-cyan-700/50 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-cyan-400/30 relative"
            >
              <Keyboard className="w-5 h-5 text-cyan-300 group-hover:scale-110 transition-transform" />
              ⌨️ KeyJump
              <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded text-[9px] font-black bg-cyan-500 text-white uppercase tracking-wider animate-pulse">NEW</span>
            </button>
            <button
              onClick={() => navigate('/street-racing')}
              className="neon-btn group flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-rose-600 via-amber-500 to-orange-500 text-white font-bold text-lg shadow-xl shadow-rose-900/40 hover:shadow-rose-700/50 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-amber-400/40 relative"
            >
              <Car className="w-5 h-5 text-amber-200 group-hover:scale-110 transition-transform" />
              🏎️ 3D Street Racing
              <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-400 text-slate-950 uppercase tracking-wider animate-pulse">NEW</span>
            </button>
          </motion.div>

          {/* Animated code snippet preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="mt-16 max-w-2xl mx-auto"
          >
            <div className="glass rounded-2xl overflow-hidden shadow-2xl shadow-purple-900/20">
              <div className="flex items-center gap-2 px-4 py-3 bg-black/30 border-b border-white/10">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                </div>
                <span className="text-xs text-white/30 font-mono ml-2">quest.js</span>
              </div>
              <div className="p-6 font-mono text-sm leading-relaxed text-left">
                <div className="text-white/30">
                  <span className="text-purple-400">{'// 🎮 Write code. Move hero. Win! '}</span>
                </div>
                <div className="mt-2">
                  <span className="text-blue-400">let</span>{' '}
                  <span className="text-cyan-300">hero</span>{' '}
                  <span className="text-white/60">=</span>{' '}
                  <span className="text-amber-300">"VibeCodr"</span>
                  <span className="text-white/30">;</span>
                </div>
                <div className="mt-1">
                  <span className="text-cyan-300">hero</span>
                  <span className="text-white/40">.</span>
                  <span className="text-green-400">moveRight</span>
                  <span className="text-white/40">(</span>
                  <span className="text-orange-300">5</span>
                  <span className="text-white/40">);</span>
                  <span className="text-white/20">{' // → 🧙‍♂️ moves 5 tiles!'}</span>
                </div>
                <div className="mt-1">
                  <span className="text-cyan-300">hero</span>
                  <span className="text-white/40">.</span>
                  <span className="text-green-400">collectGem</span>
                  <span className="text-white/40">();</span>
                  <span className="text-white/20">{' // → 💎 +100 XP!'}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Why Vibe Code Quest?
            </h2>
            <p className="text-white/40 max-w-xl mx-auto">
              Traditional coding courses are boring. We turned learning into an adventure.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass p-8 rounded-2xl group hover:border-white/20 transition-all duration-300"
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-white shadow-lg ${feature.glow} mb-5 group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-white/50 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Concepts Section */}
      <section className="relative z-10 py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              What You'll Master
            </h2>
            <p className="text-white/40 max-w-xl mx-auto">
              45 Epic Levels across 5 Grand Acts, culminating in the Ultimate Mega-Boss!
            </p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {concepts.map((concept, i) => (
              <motion.div
                key={concept.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="glass p-6 rounded-2xl text-center group hover:border-white/20 transition-all duration-300 hover:scale-105"
              >
                <span className="text-3xl mb-3 block">{concept.emoji}</span>
                <h4 className="text-base font-bold text-white mb-1">{concept.label}</h4>
                <p className="text-xs text-white/40">{concept.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass p-12 rounded-3xl relative overflow-hidden"
          >
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-cyan-600/10 pointer-events-none" />

            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to Start Your Quest?
              </h2>
              <p className="text-white/50 mb-8 max-w-md mx-auto">
                Your character is waiting. Your first line of code will set them free.
              </p>
              <button
                onClick={() => navigate('/play')}
                className="neon-btn group inline-flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-bold text-lg shadow-xl shadow-purple-900/30 hover:shadow-purple-700/40 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Gamepad2 className="w-6 h-6" />
                Begin Quest
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-8 px-4 border-t border-white/5">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-white/30">
          <span>© 2026 Vibe Code Quest</span>
          <span>Learn. Code. Vibe. 🎵</span>
        </div>
      </footer>
    </div>
  );
}
