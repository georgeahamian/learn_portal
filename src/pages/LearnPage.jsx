import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import StarField from '../components/StarField';
import { BookOpen, Code2, Terminal, Sparkles, ArrowRight, Brain, Lightbulb, Rocket } from 'lucide-react';

export default function LearnPage() {
  const navigate = useNavigate();

  const concepts = [
    {
      icon: <Code2 className="w-6 h-6" />,
      title: 'Variables',
      description: 'Variables are containers for storing data values. Think of them like labeled boxes where you put information.',
      example: `let playerName = "Hero";\nlet health = 100;\nlet isAlive = true;`,
      color: 'from-emerald-600 to-teal-600',
      level: 1,
    },
    {
      icon: <Terminal className="w-6 h-6" />,
      title: 'Loops',
      description: 'Loops let you repeat actions without writing the same code over and over. They\'re like telling a robot "do this 10 times".',
      example: `for (let i = 0; i < 5; i++) {\n  hero.moveRight(1);\n  hero.collectGem();\n}`,
      color: 'from-blue-600 to-indigo-600',
      level: 2,
    },
    {
      icon: <Brain className="w-6 h-6" />,
      title: 'Conditionals',
      description: 'If/else statements let your code make decisions. It\'s like choosing a path at a fork in the road.',
      example: `if (enemy === "friendly") {\n  hero.greet();\n} else {\n  hero.defend();\n}`,
      color: 'from-amber-600 to-orange-600',
      level: 3,
    },
    {
      icon: <Lightbulb className="w-6 h-6" />,
      title: 'Functions',
      description: 'Functions are reusable blocks of code. Write once, use many times — like learning a spell you can cast whenever needed.',
      example: `function attack(power) {\n  hero.swing(power);\n  hero.celebrate();\n}\n\nattack(50);`,
      color: 'from-purple-600 to-violet-600',
      level: 4,
    },
    {
      icon: <BookOpen className="w-6 h-6" />,
      title: 'Arrays',
      description: 'Arrays are ordered lists of values. Perfect for keeping track of inventories, scores, or any collection of items.',
      example: `let inventory = [\n  "sword", "shield",\n  "potion"\n];\n\ninventory.forEach(item => {\n  hero.equip(item);\n});`,
      color: 'from-cyan-600 to-teal-600',
      level: 5,
    },
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: 'Vibe Coding',
      description: 'Vibe coding is the art of describing WHAT you want to build and letting AI help you build it. The future of development!',
      example: `// Describe what you want:\nlet prompt = "Build a game\\n  that teaches coding";\n\n// Let AI generate it:\nlet app = ai.generate(prompt);\nhero.deploy(app);`,
      color: 'from-pink-600 to-rose-600',
      level: 6,
    },
    {
      icon: <Code2 className="w-6 h-6" />,
      title: 'Array Methods (.map, .filter, .reduce)',
      description: 'Transform, sift, and accumulate collections of data with powerful functional array methods in just one line.',
      example: `let potions = [10, 20, 30];\nlet doubled = potions.map(p => p * 2);\nlet strong = doubled.filter(p => p > 30);\nlet total = strong.reduce((s, p) => s + p, 0);`,
      color: 'from-emerald-600 to-cyan-600',
      level: 16,
    },
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: 'Modern ES6+ Syntax',
      description: 'Use the spread operator (...), destructuring assignment, and template literals to write concise, expressive JavaScript.',
      example: `let { heroName } = champion;\nlet allSpells = [...fireSpells, ...iceSpells];\nlet chant = \`Hail \${heroName}!\`;`,
      color: 'from-amber-600 to-rose-600',
      level: 19,
    },
    {
      icon: <Brain className="w-6 h-6" />,
      title: 'Sets & Maps',
      description: 'Sets store guaranteed unique values with zero duplicates. Maps store ultra-fast key-value pairs with any key type.',
      example: `let uniqueKeys = new Set(["gold", "gold", "ruby"]);\nlet weaknessMap = new Map();\nweaknessMap.set("fire", "ice");`,
      color: 'from-purple-600 to-indigo-600',
      level: 26,
    },
    {
      icon: <Terminal className="w-6 h-6" />,
      title: 'Classes & Inheritance',
      description: 'Blueprint reusable game entities with ES6 classes, constructor methods, and hierarchical inheritance via extends and super.',
      example: `class Golem {\n  constructor(name, hp) { this.name = name; this.hp = hp; }\n}\nclass FireGolem extends Golem {\n  constructor(name) { super(name, 500); }\n}`,
      color: 'from-orange-600 to-red-600',
      level: 31,
    },
    {
      icon: <Rocket className="w-6 h-6" />,
      title: 'The Final Mega-Boss',
      description: 'Unite every coding discipline — arrays, functions, objects, conditions, and async timers — to defeat the Void Emperor at Level 45!',
      example: `let spells = ["flare", "blizzard"].map(s => s.toUpperCase());\nif (mech.overdrive > 9000) {\n  hero.shatterShields();\n  hero.castUltimate(spells);\n}`,
      color: 'from-red-600 via-purple-600 to-pink-600',
      level: 45,
    },
  ];

  const tips = [
    {
      icon: '🎯',
      title: 'Start Small',
      text: 'Every expert was once a beginner. Start with Level 1 and build up.',
    },
    {
      icon: '🔄',
      title: 'Experiment Freely',
      text: "You can't break anything! Reset and try again as many times as you want.",
    },
    {
      icon: '💡',
      title: 'Use Hints Wisely',
      text: 'Stuck? Use hints gradually. Try to solve it yourself first for maximum learning.',
    },
    {
      icon: '🧠',
      title: 'Read the Errors',
      text: 'Error messages are your friend. They tell you exactly what to fix.',
    },
  ];

  return (
    <div className="min-h-screen relative pt-24 pb-16 px-4">
      <StarField count={50} />

      {/* Hero */}
      <div className="relative z-10 max-w-5xl mx-auto text-center mb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Learn <span className="gradient-text">Coding Concepts</span>
          </h1>
          <p className="text-lg text-white/40 max-w-2xl mx-auto">
            A quick reference guide for every concept you'll encounter in the game.
            Read up, then jump in and practice!
          </p>
        </motion.div>
      </div>

      {/* Concepts */}
      <div className="relative z-10 max-w-5xl mx-auto space-y-6 mb-20">
        {concepts.map((concept, i) => (
          <motion.div
            key={concept.title}
            initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl overflow-hidden group hover:border-white/20 transition-all duration-300"
          >
            <div className="p-8 flex flex-col lg:flex-row gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${concept.color} flex items-center justify-center text-white`}>
                    {concept.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{concept.title}</h3>
                    <span className="text-xs text-white/30">Level {concept.level}</span>
                  </div>
                </div>
                <p className="text-white/50 leading-relaxed mb-4">{concept.description}</p>
                <button
                  onClick={() => navigate(`/play/level/${concept.level - 1}`)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-purple-400 hover:text-purple-300 transition-colors cursor-pointer"
                >
                  Practice in Game <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Code example */}
              <div className="lg:w-80 shrink-0">
                <div className="rounded-xl bg-black/40 border border-white/10 overflow-hidden">
                  <div className="flex items-center gap-1.5 px-3 py-2 bg-black/30 border-b border-white/10">
                    <div className="w-2 h-2 rounded-full bg-red-500/60" />
                    <div className="w-2 h-2 rounded-full bg-yellow-500/60" />
                    <div className="w-2 h-2 rounded-full bg-green-500/60" />
                    <span className="text-[10px] text-white/20 font-mono ml-2">example.js</span>
                  </div>
                  <pre className="p-4 text-sm font-mono text-emerald-300/80 leading-relaxed overflow-x-auto">
                    {concept.example}
                  </pre>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tips section */}
      <div className="relative z-10 max-w-5xl mx-auto mb-16">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-2xl font-bold text-white text-center mb-8"
        >
          Pro Tips 💡
        </motion.h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {tips.map((tip, i) => (
            <motion.div
              key={tip.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass p-6 rounded-2xl"
            >
              <div className="flex items-start gap-4">
                <span className="text-2xl">{tip.icon}</span>
                <div>
                  <h4 className="font-bold text-white mb-1">{tip.title}</h4>
                  <p className="text-sm text-white/50">{tip.text}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="relative z-10 text-center">
        <button
          onClick={() => navigate('/play')}
          className="neon-btn inline-flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-bold text-lg shadow-xl shadow-purple-900/30 hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <Rocket className="w-6 h-6" />
          Start Playing Now
        </button>
      </div>
    </div>
  );
}
