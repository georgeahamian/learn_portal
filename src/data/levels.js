/**
 * Game levels data — each level teaches a coding concept
 * and the character journeys through dynamic, winding terrains.
 */

export const LEVELS = [
  {
    id: 1,
    title: "First Steps",
    subtitle: "Variables & Output",
    description: "Your character is stuck! Declare a variable to give them a name and start following the winding forest trail.",
    concept: "variables",
    difficulty: "beginner",
    xpReward: 100,
    terrain: "forest",
    gridWidth: 7,
    gridHeight: 5,
    gridSize: 7,
    startPos: { x: 0, y: 3 },
    goalPos: { x: 5, y: 1 },
    path: [
      { x: 0, y: 3 },
      { x: 1, y: 3 },
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 4, y: 1 },
      { x: 5, y: 1 }
    ],
    obstacles: [],
    collectibles: [
      { x: 2, y: 2, type: "gem" },
      { x: 4, y: 1, type: "gem" }
    ],
    starterCode: `// 🎮 Level 1: First Steps
// Give your hero a name to start moving!

let heroName = "";  // Put your name here!

// Now tell the hero to move forward along the path
// Type: hero.moveRight(steps)

`,
    solution: /let\s+heroName\s*=\s*["'].+["']\s*;[\s\S]*hero\.(moveRight|moveForward|move)\s*\(\s*\d+\s*\)/,
    validateCode: (code) => {
      const hasName = /let\s+heroName\s*=\s*["'].+["']/.test(code);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*(\d+)\s*\)/.test(code);
      const moveMatch = code.match(/hero\.(moveRight|moveForward|move)\s*\(\s*(\d+)\s*\)/);
      const steps = moveMatch ? parseInt(moveMatch[2]) : 0;

      if (!hasName) return { success: false, message: "Give your hero a name! Put it between the quotes.", steps: 0 };
      if (!hasMove) return { success: false, message: "Now tell the hero to move! Use hero.moveRight(5)", steps: 0 };
      if (steps < 5) return { success: false, message: `Almost! Move ${5 - steps} more steps along the trail. Try hero.moveRight(5)`, steps };
      return { success: true, message: "🎉 Amazing! Your hero wound through the enchanted glade!", steps: Math.min(steps, 5) };
    },
    hints: [
      "Variables store values. Try: let heroName = \"Coder\";",
      "Use hero.moveRight(5) to move 5 steps along the trail",
      "Full solution: let heroName = \"Coder\"; hero.moveRight(5);"
    ],
    story: "In the land of Coderia, a young hero awakens at the base of the Pixel Forest. The winding trail leads up to the ancient shrine..."
  },
  {
    id: 2,
    title: "The Loop Bridge",
    subtitle: "For Loops",
    description: "An arching bridge over turbulent waters has missing planks! Use a for loop to restore all 4 bridge tiles.",
    concept: "loops",
    difficulty: "beginner",
    xpReward: 200,
    terrain: "bridge",
    gridWidth: 8,
    gridHeight: 5,
    gridSize: 8,
    startPos: { x: 0, y: 2 },
    goalPos: { x: 7, y: 3 },
    path: [
      { x: 0, y: 2 },
      { x: 1, y: 2 },
      { x: 2, y: 1 },
      { x: 3, y: 1 },
      { x: 4, y: 2 },
      { x: 5, y: 3 },
      { x: 6, y: 3 },
      { x: 7, y: 3 }
    ],
    obstacles: [
      { x: 2, y: 1, type: "gap" },
      { x: 3, y: 1, type: "gap" },
      { x: 4, y: 2, type: "gap" },
      { x: 5, y: 3, type: "gap" }
    ],
    collectibles: [
      { x: 6, y: 3, type: "star" }
    ],
    starterCode: `// 🌉 Level 2: The Loop Bridge
// The arching bridge has 4 missing planks! Build it with a loop.

// Use a for loop to place 4 bridge tiles
// Each iteration should call hero.placeBridge()

for (let i = 0; i < ???; i++) {
  // Place a bridge tile here
}

// Then walk across the winding bridge!
hero.moveRight(7);
`,
    validateCode: (code) => {
      const hasLoop = /for\s*\(\s*let\s+\w+\s*=\s*0\s*;\s*\w+\s*<\s*4\s*;\s*\w+\+\+\s*\)/.test(code);
      const hasBridge = /hero\.placeBridge\s*\(\s*\)/.test(code);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*7\s*\)/.test(code);

      if (!hasLoop) return { success: false, message: "Set the loop to run 4 times! Replace ??? with 4", steps: 0 };
      if (!hasBridge) return { success: false, message: "Inside the loop, call hero.placeBridge() to build!", steps: 0 };
      if (!hasMove) return { success: false, message: "Now cross the bridge with hero.moveRight(7)", steps: 4 };
      return { success: true, message: "🌉 Bridge restored! You crossed the arching river rapids!", steps: 7 };
    },
    hints: [
      "A for loop repeats code. Replace ??? with 4",
      "Put hero.placeBridge() inside the { } braces",
      "Complete: for(let i=0; i<4; i++) { hero.placeBridge() } hero.moveRight(7);"
    ],
    story: "The ancient Loop Bridge curves gracefully across the canyon rapids. Only repeating craftsmanship can reconstruct its span..."
  },
  {
    id: 3,
    title: "Dragon's Decision",
    subtitle: "If/Else Conditions",
    description: "A slumbering dragon guards the cavern hairpin bend! Use if/else logic to pacify the beast and reach the exit.",
    concept: "conditionals",
    difficulty: "intermediate",
    xpReward: 300,
    terrain: "cave",
    gridWidth: 8,
    gridHeight: 5,
    gridSize: 8,
    startPos: { x: 0, y: 1 },
    goalPos: { x: 7, y: 3 },
    path: [
      { x: 0, y: 1 },
      { x: 1, y: 2 },
      { x: 2, y: 3 },
      { x: 3, y: 3 },
      { x: 4, y: 2 },
      { x: 5, y: 1 },
      { x: 6, y: 2 },
      { x: 7, y: 3 }
    ],
    obstacles: [
      { x: 4, y: 2, type: "dragon" }
    ],
    collectibles: [
      { x: 2, y: 3, type: "gem" },
      { x: 6, y: 2, type: "gem" }
    ],
    starterCode: `// 🐉 Level 3: Dragon's Decision
// The dragon rests at the cavern turn! Check its mood.

let dragonMood = hero.checkDragon();

// If the dragon is "friendly", pet it!
// If the dragon is "angry", use a shield!

if (dragonMood === "???") {
  hero.pet();
} else {
  hero.useShield();
}

hero.moveRight(7);
`,
    validateCode: (code) => {
      const hasCheck = /let\s+dragonMood\s*=\s*hero\.checkDragon\s*\(\s*\)/.test(code);
      const hasCondition = /if\s*\(\s*dragonMood\s*===?\s*["']friendly["']\s*\)/.test(code);
      const hasPet = /hero\.pet\s*\(\s*\)/.test(code);
      const hasShield = /hero\.useShield\s*\(\s*\)/.test(code);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*7\s*\)/.test(code);

      if (!hasCheck) return { success: false, message: "First check the dragon's mood with hero.checkDragon()", steps: 0 };
      if (!hasCondition) return { success: false, message: 'Replace ??? with "friendly" to check the mood!', steps: 0 };
      if (!hasPet || !hasShield) return { success: false, message: "Keep hero.pet() and hero.useShield() in the right places!", steps: 2 };
      if (!hasMove) return { success: false, message: "Add hero.moveRight(7) to navigate through the cave!", steps: 4 };
      return { success: true, message: "🐉 The dragon guides you past the cavern bend! Smart decision!", steps: 7 };
    },
    hints: [
      'Replace ??? with "friendly" — that\'s one possible dragon mood',
      'if checks a condition. === means "exactly equals"',
      'Full: if(dragonMood === "friendly") { hero.pet() } else { hero.useShield() }'
    ],
    story: "In the crystalline depths, the trail swoops down and back up around the dragon's perch. A clever coder navigates both logic and rock..."
  },
  {
    id: 4,
    title: "Function Forest",
    subtitle: "Writing Functions",
    description: "Dense enchanted fog snakes through the high ridge switchbacks. Create a reusable clearFog function and invoke it 3 times!",
    concept: "functions",
    difficulty: "intermediate",
    xpReward: 400,
    terrain: "fog-forest",
    gridWidth: 9,
    gridHeight: 6,
    gridSize: 9,
    startPos: { x: 0, y: 4 },
    goalPos: { x: 8, y: 5 },
    path: [
      { x: 0, y: 4 },
      { x: 1, y: 4 },
      { x: 2, y: 3 },
      { x: 3, y: 2 },
      { x: 4, y: 1 },
      { x: 5, y: 1 },
      { x: 6, y: 2 },
      { x: 7, y: 3 },
      { x: 8, y: 4 },
      { x: 8, y: 5 }
    ],
    obstacles: [
      { x: 1, y: 4, type: "fog" },
      { x: 2, y: 3, type: "fog" },
      { x: 4, y: 1, type: "fog" },
      { x: 5, y: 1, type: "fog" },
      { x: 7, y: 3, type: "fog" },
      { x: 8, y: 4, type: "fog" }
    ],
    collectibles: [
      { x: 3, y: 2, type: "star" },
      { x: 6, y: 2, type: "star" }
    ],
    starterCode: `// 🌲 Level 4: Function Forest
// The switchback trail is covered in enchanted fog!
// Create a reusable function to clear it and advance.

// Define a function called clearFog
// It should call hero.blowWind() and hero.moveRight(2)

function clearFog() {
  // Add your code here!
}

// Now call your function 3 times to clear the trail
clearFog();

`,
    validateCode: (code) => {
      const hasFunction = /function\s+clearFog\s*\(\s*\)\s*\{/.test(code);
      const hasWind = /hero\.blowWind\s*\(\s*\)/.test(code);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*\d+\s*\)/.test(code);
      const callCount = (code.match(/clearFog\s*\(\s*\)/g) || []).length - 1;

      if (!hasFunction) return { success: false, message: "Define the clearFog function!", steps: 0 };
      if (!hasWind) return { success: false, message: "Add hero.blowWind() inside your function!", steps: 0 };
      if (!hasMove) return { success: false, message: "Add hero.moveRight(2) inside the function too!", steps: 0 };
      if (callCount < 3) return { success: false, message: `Call clearFog() ${3 - callCount} more time(s)! You need 3 total.`, steps: callCount * 3 };
      return { success: true, message: "🌲 The mist parts along the mountain crest! Reusable spells triumph!", steps: 9 };
    },
    hints: [
      "Put hero.blowWind() and hero.moveRight(2) inside the function body",
      "Call the function with clearFog() — do this 3 times!",
      "function clearFog() { hero.blowWind(); hero.moveRight(2); } clearFog(); clearFog(); clearFog();"
    ],
    story: "The trail climbs through the fog canopy in sweeping arcs. Writing modular functions turns daunting climbs into graceful strides..."
  },
  {
    id: 5,
    title: "Array Archipelago",
    subtitle: "Arrays & Iteration",
    description: "Navigate an S-curving chain of tropical islands! Store navigation steps in an array and use forEach to sail through each atoll.",
    concept: "arrays",
    difficulty: "advanced",
    xpReward: 500,
    terrain: "ocean",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: { x: 0, y: 2 },
    goalPos: { x: 9, y: 2 },
    path: [
      { x: 0, y: 2 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 3, y: 2 },
      { x: 4, y: 3 },
      { x: 5, y: 4 },
      { x: 6, y: 4 },
      { x: 7, y: 3 },
      { x: 8, y: 2 },
      { x: 9, y: 2 }
    ],
    obstacles: [],
    collectibles: [
      { x: 2, y: 1, type: "island" },
      { x: 4, y: 3, type: "island" },
      { x: 6, y: 4, type: "island" },
      { x: 8, y: 2, type: "island" }
    ],
    starterCode: `// 🏝️ Level 5: Array Archipelago
// Sail through the curved island chain!

// Create an array of island distances
let islands = [2, 2, 2, 2];

// Use forEach to visit each island along the sea route
islands.forEach(function(distance) {
  // Sail to the next island
  // Use hero.sail(distance)
});

// One final push to the treasure cove!
hero.sail(1);
`,
    validateCode: (code) => {
      const hasArray = /let\s+islands\s*=\s*\[[\d\s,]+\]/.test(code);
      const hasForEach = /\.forEach\s*\(\s*(function\s*\(\s*\w+\s*\)|(\w+)\s*=>)/.test(code);
      const hasSail = /hero\.sail\s*\(\s*\w+\s*\)/.test(code);
      const hasFinalSail = /hero\.sail\s*\(\s*1\s*\)/.test(code);

      if (!hasArray) return { success: false, message: "Create the islands array with distances!", steps: 0 };
      if (!hasForEach) return { success: false, message: "Use .forEach() to iterate over the islands!", steps: 0 };
      if (!hasSail) return { success: false, message: "Inside forEach, call hero.sail(distance) to move!", steps: 0 };
      if (!hasFinalSail) return { success: false, message: "Don't forget the final hero.sail(1) to reach the treasure!", steps: 8 };
      return { success: true, message: "🏝️ All atolls explored! You conquered the ocean currents!", steps: 9 };
    },
    hints: [
      "Arrays hold lists of values: [2, 2, 2, 2]",
      "forEach runs code for each item: islands.forEach(function(d) { hero.sail(d) })",
      "Complete solution uses hero.sail(distance) inside forEach, then hero.sail(1) at the end"
    ],
    story: "Azure waves weave between sandy cays. Iterating through coordinate arrays guides the ship along shimmering reefs..."
  },
  {
    id: 6,
    title: "The Vibe Boss",
    subtitle: "AI-Powered Coding",
    description: "The Grand Colosseum arena features a serpentine champion walk. Prompt your AI companion and charge up to the boss throne!",
    concept: "vibe-coding",
    difficulty: "boss",
    xpReward: 1000,
    terrain: "boss-arena",
    gridWidth: 11,
    gridHeight: 6,
    gridSize: 11,
    startPos: { x: 0, y: 1 },
    goalPos: { x: 10, y: 4 },
    path: [
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 2 },
      { x: 3, y: 3 },
      { x: 4, y: 4 },
      { x: 5, y: 4 },
      { x: 6, y: 3 },
      { x: 7, y: 2 },
      { x: 8, y: 1 },
      { x: 9, y: 2 },
      { x: 9, y: 3 },
      { x: 10, y: 4 }
    ],
    obstacles: [
      { x: 6, y: 3, type: "boss" }
    ],
    collectibles: [
      { x: 3, y: 3, type: "gem" },
      { x: 5, y: 4, type: "star" },
      { x: 7, y: 2, type: "star" },
      { x: 9, y: 2, type: "gem" }
    ],
    starterCode: `// 👾 FINAL BOSS: The Vibe Boss
// Use AI-powered vibe coding to conquer the Colosseum!

// Step 1: Describe what you want to build
let myPrompt = "Build a ??? that ???";

// Step 2: Let the AI generate a solution
let solution = ai.generate(myPrompt);

// Step 3: Deploy your creation!
hero.deploy(solution);

// Step 4: Advance along the arena runway!
hero.moveRight(11);
`,
    validateCode: (code) => {
      const hasPrompt = /let\s+myPrompt\s*=\s*["']Build a .{3,} that .{3,}["']/.test(code);
      const hasGenerate = /let\s+solution\s*=\s*ai\.generate\s*\(\s*myPrompt\s*\)/.test(code);
      const hasDeploy = /hero\.deploy\s*\(\s*solution\s*\)/.test(code);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*11\s*\)/.test(code);

      if (!hasPrompt) return { success: false, message: 'Describe your creation! Replace the ??? with something creative.', steps: 0 };
      if (!hasGenerate) return { success: false, message: "Use ai.generate(myPrompt) to create your solution!", steps: 0 };
      if (!hasDeploy) return { success: false, message: "Deploy it with hero.deploy(solution)!", steps: 3 };
      if (!hasMove) return { success: false, message: "Walk to victory with hero.moveRight(11)!", steps: 6 };
      return { success: true, message: "👾 BOSS DEFEATED! The arena erupts in celebration! 🎉", steps: 11 };
    },
    hints: [
      'Replace ??? with your idea! Like: "Build a robot that fights dragons"',
      'Vibe coding is about describing WHAT you want, not HOW to build it',
      'Let myPrompt = "Build a shield that blocks attacks"; — be creative!'
    ],
    story: "The Boss Colosseum floor winds between volcanic fissures. Harnessing AI imagination unlocks victory at the summit!"
  },
  {
    id: 7,
    title: "Object Oasis",
    subtitle: "Objects & Properties",
    description: "A curved dune trail leads through lush palm springs. Pack your water canteen inside an object before crossing the sands.",
    concept: "objects",
    difficulty: "advanced",
    xpReward: 600,
    terrain: "forest",
    gridWidth: 8,
    gridHeight: 5,
    gridSize: 8,
    startPos: { x: 0, y: 4 },
    goalPos: { x: 7, y: 4 },
    path: [
      { x: 0, y: 4 },
      { x: 1, y: 3 },
      { x: 2, y: 2 },
      { x: 3, y: 1 },
      { x: 4, y: 1 },
      { x: 5, y: 2 },
      { x: 6, y: 3 },
      { x: 7, y: 4 }
    ],
    obstacles: [],
    collectibles: [
      { x: 3, y: 1, type: "gem" },
      { x: 5, y: 2, type: "gem" }
    ],
    starterCode: `// 🌴 Level 7: Object Oasis
// Pack your supplies into an object!

let backpack = {
  water: 0,
  food: "apple"
};

// Update your water to 5
backpack.??? = 5;

// Now journey along the oasis bend
hero.moveRight(7);
`,
    validateCode: (code) => {
      const hasWater = /backpack\.water\s*=\s*5/.test(code);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*7\s*\)/.test(code);

      if (!hasWater) return { success: false, message: "Set backpack.water to 5 so you have enough hydration!", steps: 0 };
      if (!hasMove) return { success: false, message: "Move 7 steps using hero.moveRight(7)", steps: 3 };
      return { success: true, message: "🌴 You circled the crystal springs and crossed the dunes!", steps: 7 };
    },
    hints: [
      "Access object properties using a dot: backpack.water",
      "Set it to 5: backpack.water = 5;",
      "Don't forget to move 7 steps!"
    ],
    story: "The golden dunes dip into an emerald lagoon. Structured inventory keeps travelers hydrated along the scenic oasis loop..."
  },
  {
    id: 8,
    title: "While-Loop Whirlpool",
    subtitle: "While Loops",
    description: "A swirling oceanic maelstrom curves around a central vortex. Keep swimming while stamina remains to escape its pull!",
    concept: "while-loops",
    difficulty: "advanced",
    xpReward: 700,
    terrain: "ocean",
    gridWidth: 9,
    gridHeight: 6,
    gridSize: 9,
    startPos: { x: 0, y: 1 },
    goalPos: { x: 8, y: 2 },
    path: [
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 2 },
      { x: 3, y: 3 },
      { x: 4, y: 4 },
      { x: 5, y: 3 },
      { x: 6, y: 2 },
      { x: 7, y: 1 },
      { x: 8, y: 2 }
    ],
    obstacles: [
      { x: 4, y: 4, type: "gap" }
    ],
    collectibles: [
      { x: 2, y: 2, type: "star" },
      { x: 6, y: 2, type: "star" }
    ],
    starterCode: `// 🌀 Level 8: While-Loop Whirlpool
// Keep swimming as long as stamina is greater than 0!

let stamina = 3;

while (stamina > ???) {
  hero.swim();
  stamina--; // Reduces stamina by 1 each stroke
}

// Power through the exit current
hero.moveRight(8);
`,
    validateCode: (code) => {
      const hasWhile = /while\s*\(\s*stamina\s*>\s*0\s*\)/.test(code);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*8\s*\)/.test(code);

      if (!hasWhile) return { success: false, message: "Change ??? to 0 to loop until stamina runs out!", steps: 0 };
      if (!hasMove) return { success: false, message: "Swim out of the whirlpool with hero.moveRight(8)", steps: 4 };
      return { success: true, message: "🌀 You spiraled safely out of the vortex into calm seas!", steps: 8 };
    },
    hints: [
      "A while loop repeats as long as the condition is true",
      "We want to stop when stamina reaches 0, so loop while stamina > 0",
      "Make sure to moveRight(8) at the end!"
    ],
    story: "Water churns in hypnotic spirals. Keeping steady swimming cadence allows the brave to skirt the whirlpool's funnel..."
  },
  {
    id: 9,
    title: "Math Mountains",
    subtitle: "Arithmetic Operators",
    description: "A steep mountain staircase switchbacks up the cliff face. Calculate the exact bridge height to span the summit gap!",
    concept: "math",
    difficulty: "advanced",
    xpReward: 800,
    terrain: "cave",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: { x: 0, y: 4 },
    goalPos: { x: 9, y: 2 },
    path: [
      { x: 0, y: 4 },
      { x: 1, y: 3 },
      { x: 2, y: 2 },
      { x: 3, y: 1 },
      { x: 4, y: 1 },
      { x: 5, y: 2 },
      { x: 6, y: 3 },
      { x: 7, y: 4 },
      { x: 8, y: 3 },
      { x: 9, y: 2 }
    ],
    obstacles: [
      { x: 5, y: 2, type: "gap" }
    ],
    collectibles: [
      { x: 4, y: 1, type: "gem" },
      { x: 8, y: 3, type: "gem" }
    ],
    starterCode: `// ⛰️ Level 9: Math Mountains
// The switchback summit gap requires a height of exactly 15!

let baseHeight = 5;
let multiplier = 2;

// Calculate the final height (should equal 15)
// Example: let total = (baseHeight * multiplier) + 5;
let total = ???;

if (total === 15) {
  hero.buildBridge();
}

hero.moveRight(9);
`,
    validateCode: (code) => {
      const hasTotal = /let\s+total\s*=\s*(.*?);/.test(code);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(code);
      
      let isCorrect = false;
      if (hasTotal) {
        const match = code.match(/let\s+total\s*=\s*(.*?);/);
        const mathExpr = match[1].trim();
        if (mathExpr === '15' || mathExpr.includes('+ 5') || mathExpr.includes('* 3')) {
          isCorrect = true;
        }
      }

      if (!isCorrect) return { success: false, message: "Make sure 'total' equals exactly 15!", steps: 5 };
      if (!hasMove) return { success: false, message: "Ascend the mountain switchbacks with hero.moveRight(9)!", steps: 5 };
      return { success: true, message: "⛰️ Bridge erected across the crag! Math conquered the peak!", steps: 9 };
    },
    hints: [
      "You can just set let total = 15; or use math like (baseHeight * multiplier) + 5;",
      "The if statement checks if total is exactly 15",
      "Don't forget hero.moveRight(9);"
    ],
    story: "Ancient dwarven stonemasons carved switchbacks along jagged peaks. Precise arithmetic holds the bridge together above the abyss..."
  },
  {
    id: 10,
    title: "Async Abyss",
    subtitle: "Promises & Await",
    description: "Cosmic void platforms curve through space. The astral gate key takes time to coalesce — use await before crossing!",
    concept: "async",
    difficulty: "boss",
    xpReward: 1200,
    terrain: "boss-arena",
    gridWidth: 11,
    gridHeight: 6,
    gridSize: 11,
    startPos: { x: 0, y: 2 },
    goalPos: { x: 10, y: 4 },
    path: [
      { x: 0, y: 2 },
      { x: 1, y: 3 },
      { x: 2, y: 4 },
      { x: 3, y: 4 },
      { x: 4, y: 3 },
      { x: 5, y: 2 },
      { x: 6, y: 1 },
      { x: 7, y: 1 },
      { x: 8, y: 2 },
      { x: 9, y: 3 },
      { x: 10, y: 4 }
    ],
    obstacles: [
      { x: 5, y: 2, type: "boss" }
    ],
    collectibles: [
      { x: 9, y: 3, type: "star" }
    ],
    starterCode: `// 🌌 Level 10: Async Abyss
// The astral key materializes asynchronously. Wait for it!

async function openDoor() {
  // Use await before hero.getKey()
  let key = ??? hero.getKey();
  
  hero.unlock(key);
  hero.moveRight(10);
}

openDoor();
`,
    validateCode: (code) => {
      const hasAwait = /let\s+key\s*=\s*await\s+hero\.getKey\s*\(\s*\)/.test(code);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*10\s*\)/.test(code);

      if (!hasAwait) return { success: false, message: "Use 'await' before hero.getKey() to wait for the promise!", steps: 0 };
      if (!hasMove) return { success: false, message: "Walk the cosmic wave with hero.moveRight(10)!", steps: 5 };
      return { success: true, message: "🌌 You waited patiently and traversed the astral wave!", steps: 10 };
    },
    hints: [
      "Some actions take time. Use await to pause the function until they finish",
      "let key = await hero.getKey();",
      "Make sure you moveRight(10) at the end"
    ],
    story: "Starlight flows in sinusoidal ripples across the void. The patient coder synchronizes with the cosmos..."
  },
  {
    id: 11,
    title: "Switch Station",
    subtitle: "Switch Statements",
    description: "Railroad junctions curve northward toward the mountain terminal. Direct the switch lever using a clean switch statement!",
    concept: "switch-statements",
    difficulty: "advanced",
    xpReward: 750,
    terrain: "bridge",
    gridWidth: 9,
    gridHeight: 6,
    gridSize: 9,
    startPos: { x: 0, y: 4 },
    goalPos: { x: 8, y: 3 },
    path: [
      { x: 0, y: 4 },
      { x: 1, y: 4 },
      { x: 2, y: 3 },
      { x: 3, y: 2 },
      { x: 4, y: 1 },
      { x: 5, y: 1 },
      { x: 6, y: 2 },
      { x: 7, y: 3 },
      { x: 8, y: 3 }
    ],
    obstacles: [
      { x: 4, y: 1, type: "gap" }
    ],
    collectibles: [
      { x: 2, y: 3, type: "star" },
      { x: 6, y: 2, type: "star" }
    ],
    starterCode: `// 🛤️ Level 11: Switch Station
// Route the train tracks around the curved junction!
// Destination is "North"

let direction = "North";

switch(direction) {
  case "East":
    hero.turnEast();
    break;
  case "???":
    hero.turnNorth();
    // Don't forget the break!
    ???
  default:
    hero.stop();
}

hero.moveRight(8);
`,
    validateCode: (code) => {
      const hasCase = /case\s*["']North["']\s*:/.test(code);
      const hasBreak = /break\s*;/.test(code.substring(code.indexOf('turnNorth()')));
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*8\s*\)/.test(code);

      if (!hasCase) return { success: false, message: "Add 'case \"North\":' to handle the North route!", steps: 0 };
      if (!hasBreak) return { success: false, message: "Don't forget 'break;' after turning North!", steps: 0 };
      if (!hasMove) return { success: false, message: "Move 8 steps along the tracks using hero.moveRight(8)", steps: 4 };
      return { success: true, message: "🛤️ Rails aligned! The train glided through the curved switch!", steps: 8 };
    },
    hints: [
      "Replace '???' with 'North'",
      "Add 'break;' after the hero.turnNorth() command",
      "A switch statement cleanly routes multiple branching conditions"
    ],
    story: "Rail tracks arch through the river canyon. Setting the track switcher keeps the locomotive on its smooth curving trajectory..."
  },
  {
    id: 12,
    title: "Arrow Archery",
    subtitle: "Arrow Functions",
    description: "An archery range curves around hillside targets. Write a sleek modern arrow function to hit the bullseye from each post!",
    concept: "arrow-functions",
    difficulty: "advanced",
    xpReward: 800,
    terrain: "forest",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: { x: 0, y: 2 },
    goalPos: { x: 9, y: 2 },
    path: [
      { x: 0, y: 2 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 3, y: 2 },
      { x: 4, y: 3 },
      { x: 5, y: 4 },
      { x: 6, y: 3 },
      { x: 7, y: 2 },
      { x: 8, y: 1 },
      { x: 9, y: 2 }
    ],
    obstacles: [
      { x: 5, y: 4, type: "boss" }
    ],
    collectibles: [
      { x: 3, y: 2, type: "gem" },
      { x: 7, y: 2, type: "gem" }
    ],
    starterCode: `// 🏹 Level 12: Arrow Archery
// Convert the standard function into a modern arrow function!

// Old syntax: function shoot() { ... }
// New syntax: let shoot = () => { ... }

let shoot = ??? => {
  hero.fireArrow();
};

shoot();
hero.moveRight(9);
`,
    validateCode: (code) => {
      const hasArrow = /let\s+shoot\s*=\s*\(\s*\)\s*=>/.test(code);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(code);

      if (!hasArrow) return { success: false, message: "Use the () => syntax to create the arrow function!", steps: 0 };
      if (!hasMove) return { success: false, message: "Move 9 steps along the hillside using hero.moveRight(9)", steps: 5 };
      return { success: true, message: "🏹 Bullseye! Your arrows and concise code flew true!", steps: 9 };
    },
    hints: [
      "Replace '???' with '()' to complete the arrow function syntax",
      "Arrow functions provide clean, concise syntax",
      "let shoot = () => { hero.fireArrow(); };"
    ],
    story: "Elven archers practice along undulating forest slopes. Concise arrow syntax strikes with pinpoint elegance..."
  },
  {
    id: 13,
    title: "Error Escape",
    subtitle: "Try / Catch",
    description: "Crumbling ledge switchbacks hover over a magma fissure! Protect your crossing with a try/catch jetpack fail-safe.",
    concept: "try-catch",
    difficulty: "boss",
    xpReward: 1000,
    terrain: "cave",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: { x: 0, y: 1 },
    goalPos: { x: 9, y: 3 },
    path: [
      { x: 0, y: 1 },
      { x: 1, y: 2 },
      { x: 2, y: 3 },
      { x: 3, y: 4 },
      { x: 4, y: 4 },
      { x: 5, y: 3 },
      { x: 6, y: 2 },
      { x: 7, y: 1 },
      { x: 8, y: 2 },
      { x: 9, y: 3 }
    ],
    obstacles: [
      { x: 4, y: 4, type: "gap" },
      { x: 5, y: 3, type: "gap" }
    ],
    collectibles: [
      { x: 8, y: 2, type: "star" }
    ],
    starterCode: `// ⚠️ Level 13: Error Escape
// Use try/catch to gracefully handle unstable ledges!

try {
  // Attempt crossing the crumbling path
  hero.crossUnstableBridge();
} ??? (error) {
  // If an error happens, engage jetpack propulsion!
  hero.useJetpack();
}

hero.moveRight(9);
`,
    validateCode: (code) => {
      const hasCatch = /catch\s*\(\s*error\s*\)/.test(code);
      const hasJetpack = /hero\.useJetpack\s*\(\s*\)/.test(code);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(code);

      if (!hasCatch) return { success: false, message: "Replace '???' with 'catch' to catch any runtime exceptions!", steps: 0 };
      if (!hasJetpack) return { success: false, message: "Call hero.useJetpack() inside the catch block!", steps: 4 };
      if (!hasMove) return { success: false, message: "Fly across the winding ledges with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "⚠️ You caught the error and jetpacked along the volcanic chasm!", steps: 9 };
    },
    hints: [
      "A try block is followed by a catch block",
      "Replace '???' with 'catch'",
      "Try/catch prevents runtime crashes when dealing with volatile code!"
    ],
    story: "Volcanic cliffs crumble unpredictably. Graceful error handling keeps the hero airborne and safe above the caldera..."
  },
  {
    id: 14,
    title: "String Seas",
    subtitle: "String Manipulation",
    description: "The secret passkey to the reef fortress is hidden in uppercase script. Transform it to lowercase to pass the sea gate!",
    concept: "strings",
    difficulty: "advanced",
    xpReward: 850,
    terrain: "ocean",
    gridWidth: 11,
    gridHeight: 6,
    gridSize: 11,
    startPos: { x: 0, y: 3 },
    goalPos: { x: 10, y: 1 },
    path: [
      { x: 0, y: 3 },
      { x: 1, y: 2 },
      { x: 2, y: 1 },
      { x: 3, y: 1 },
      { x: 4, y: 2 },
      { x: 5, y: 3 },
      { x: 6, y: 4 },
      { x: 7, y: 4 },
      { x: 8, y: 3 },
      { x: 9, y: 2 },
      { x: 10, y: 1 }
    ],
    obstacles: [
      { x: 5, y: 3, type: "boss" }
    ],
    collectibles: [
      { x: 3, y: 1, type: "gem" },
      { x: 7, y: 4, type: "star" }
    ],
    starterCode: `// 🌊 Level 14: String Seas
// The fortress password is stuck in loud uppercase. Convert to lowercase!

let hiddenPass = "OPEN SESAME";

// Use .toLowerCase() to match the gate's lock
let pass = hiddenPass.???();

hero.unlockGate(pass);
hero.moveRight(10);
`,
    validateCode: (code) => {
      const hasLower = /toLowerCase\s*\(\s*\)/.test(code);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*10\s*\)/.test(code);

      if (!hasLower) return { success: false, message: "Replace '???' with 'toLowerCase' to convert the passkey!", steps: 0 };
      if (!hasMove) return { success: false, message: "Ride the rolling crests to the treasure with hero.moveRight(10)", steps: 5 };
      return { success: true, message: "🌊 The coral gate opened! The secret cove is yours!", steps: 10 };
    },
    hints: [
      "String methods let you change text easily",
      "Replace '???' with 'toLowerCase'",
      "Make sure you include the parentheses ()"
    ],
    story: "Reef passages twist between coral heads like rolling waves. String manipulation unlocks ancient maritime secrets..."
  },
  {
    id: 15,
    title: "Matrix Mountain",
    subtitle: "2D Arrays",
    description: "The treasure labyrinth winds across an elevation grid. Locate and collect the treasure at coordinates [1][2]!",
    concept: "arrays-2d",
    difficulty: "boss",
    xpReward: 1500,
    terrain: "boss-arena",
    gridWidth: 11,
    gridHeight: 6,
    gridSize: 11,
    startPos: { x: 0, y: 4 },
    goalPos: { x: 10, y: 1 },
    path: [
      { x: 0, y: 4 },
      { x: 1, y: 3 },
      { x: 2, y: 2 },
      { x: 2, y: 1 },
      { x: 3, y: 1 },
      { x: 4, y: 2 },
      { x: 5, y: 3 },
      { x: 6, y: 4 },
      { x: 7, y: 4 },
      { x: 8, y: 3 },
      { x: 9, y: 2 },
      { x: 10, y: 1 }
    ],
    obstacles: [
      { x: 5, y: 3, type: "dragon" }
    ],
    collectibles: [
      { x: 8, y: 3, type: "star" },
      { x: 9, y: 2, type: "gem" }
    ],
    starterCode: `// 🏔️ Level 15: Matrix Mountain
// Navigate the 2D labyrinth map to claim the ultimate relic!

let map = [
  ["rock", "tree", "rock"],
  ["sand", "sand", "treasure"],
  ["water", "water", "sand"]
];

// Target item at row 1, column 2
let item = map[???][???];

if (item === "treasure") {
  hero.collectTreasure();
}

hero.moveRight(11);
`,
    validateCode: (code) => {
      const hasIndices = /map\[1\]\[2\]/.test(code.replace(/\s+/g, ''));
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*11\s*\)/.test(code);

      if (!hasIndices) return { success: false, message: "Replace the '???'s to access row 1 and column 2: map[1][2]", steps: 0 };
      if (!hasMove) return { success: false, message: "Ascend the matrix labyrinth with hero.moveRight(11)", steps: 6 };
      return { success: true, message: "🏔️ You conquered Matrix Mountain and opened the portal to the Outer Realms! 🌟", steps: 11 };
    },
    hints: [
      "Arrays are zero-indexed, meaning indices start at 0",
      "To access row 1, column 2, use map[1][2]",
      "The first bracket is the row, the second is the column"
    ],
    story: "The Grand Matrix citadel looms high with cascading stepped platforms. Only a master of 2D space claims the crown!"
  },
  {
    id: 16,
    title: "The Elixir Forge",
    subtitle: "Array .map()",
    description: "Cryo-alchemists in the Frost Glade brew stamina elixirs. Double each potion's potency using .map() to break the ice seal!",
    concept: "array-map",
    difficulty: "intermediate",
    xpReward: 900,
    terrain: "glacier",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":3},
    goalPos: {"x":9,"y":3},
    path: [ {       "x": 0,       "y": 3 }, {       "x": 1,       "y": 2 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 1 }, {       "x": 5,       "y": 2 }, {       "x": 6,       "y": 3 }, {       "x": 7,       "y": 4 }, {       "x": 8,       "y": 4 }, {       "x": 9,       "y": 3 }
],
    obstacles: [{"x":4,"y":1,"type":"gap"}],
    collectibles: [{"x":3,"y":1,"type":"crystal"},{"x":7,"y":4,"type":"potion"}],
    starterCode: "// ❄️ Level 16: The Elixir Forge\n// Double the potency of each frost potion using .map()!\n\nlet basePotions = [10, 25, 50, 75];\n\n// Multiply each potion value by 2\nlet superPotions = basePotions.map(potion => potion * ???);\n\nhero.drinkPotions(superPotions);\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasMap = /superPotions\s*=\s*basePotions\.map\s*\(\s*(potion|\w+)\s*=>\s*(potion|\w+)\s*\*\s*2\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasMap) return { success: false, message: "Use .map() to multiply each potion by 2: potion * 2", steps: 0 };
      if (!hasMove) return { success: false, message: "Glide across the ice sheet with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "❄️ Potions brewed to perfection! The frozen cavern melted open!", steps: 9 };
    },
    hints: [
      "Replace ??? with 2 to double each potion: potion * 2",
      "The .map() method transforms every element in an array",
      "superPotions should equal basePotions.map(potion => potion * 2)"
],
    story: "Icy winds swirl around bubbling alchemical cauldrons. Transforming data streams revitalizes weary travelers..."
  },
  {
    id: 17,
    title: "Cursed Crypt Filter",
    subtitle: "Array .filter()",
    description: "Shadow specters haunt the subterranean crypt. Sift out dark relics by keeping only items with power > 50 to illuminate the path!",
    concept: "array-filter",
    difficulty: "intermediate",
    xpReward: 950,
    terrain: "cave",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":4},
    goalPos: {"x":9,"y":2},
    path: [ {       "x": 0,       "y": 4 }, {       "x": 1,       "y": 3 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 1 }, {       "x": 5,       "y": 2 }, {       "x": 6,       "y": 3 }, {       "x": 7,       "y": 3 }, {       "x": 8,       "y": 2 }, {       "x": 9,       "y": 2 }
],
    obstacles: [{"x":5,"y":2,"type":"ghost"}],
    collectibles: [{"x":3,"y":1,"type":"gem"},{"x":7,"y":3,"type":"shield"}],
    starterCode: "// 🪨 Level 17: Cursed Crypt Filter\n// Keep only relics with holy power greater than 50!\n\nlet relics = [15, 80, 25, 95, 40, 110];\n\n// Use .filter() to keep items with power > 50\nlet holyRelics = relics.filter(power => power > ???);\n\nhero.equipRelics(holyRelics);\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasFilter = /holyRelics\s*=\s*relics\.filter\s*\(\s*(power|\w+)\s*=>\s*(power|\w+)\s*>\s*50\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasFilter) return { success: false, message: "Use .filter() to select relics with power > 50!", steps: 0 };
      if (!hasMove) return { success: false, message: "Venture deeper into the catacombs with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "🪨 The dark specters dispersed! Holy relics illuminate your way!", steps: 9 };
    },
    hints: [
      "The condition inside filter should be power > 50",
      "Replace ??? with 50",
      "Filter returns a new array with matching elements only"
],
    story: "Spectral whispers echo from crypt sarcophagi. Only high-frequency holy relics can pierce the gloom..."
  },
  {
    id: 18,
    title: "Dragon's Hoard Sum",
    subtitle: "Array .reduce()",
    description: "Atop the obsidian peak, molten scales weigh the volcano core. Calculate the total treasure sum using .reduce() to stabilize the magma vent!",
    concept: "array-reduce",
    difficulty: "intermediate",
    xpReward: 1000,
    terrain: "volcano",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":2},
    goalPos: {"x":9,"y":4},
    path: [ {       "x": 0,       "y": 2 }, {       "x": 1,       "y": 1 }, {       "x": 2,       "y": 1 }, {       "x": 3,       "y": 2 }, {       "x": 4,       "y": 3 }, {       "x": 5,       "y": 4 }, {       "x": 6,       "y": 4 }, {       "x": 7,       "y": 3 }, {       "x": 8,       "y": 3 }, {       "x": 9,       "y": 4 }
],
    obstacles: [{"x":4,"y":3,"type":"firewall"}],
    collectibles: [{"x":2,"y":1,"type":"coin"},{"x":6,"y":4,"type":"coin"}],
    starterCode: "// 🌋 Level 18: Dragon's Hoard Sum\n// Calculate total tribute gold using .reduce()!\n\nlet goldChests = [100, 250, 350, 300];\n\n// Sum the values: accumulator + current chest\nlet totalGold = goldChests.reduce((sum, chest) => sum + ???, 0);\n\nhero.payTribute(totalGold);\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasReduce = /goldChests\.reduce\s*\(\s*\((sum|\w+),\s*(chest|\w+)\)\s*=>\s*(sum|\w+)\s*\+\s*(chest|\w+)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasReduce) return { success: false, message: "Add the current chest value to the running sum in reduce()!", steps: 0 };
      if (!hasMove) return { success: false, message: "March past the magma crater with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "🌋 The magma vent cooled! The dragon bowed in respect!", steps: 9 };
    },
    hints: [
      "Replace ??? with chest (the current item being accumulated)",
      "Reduce boils down an entire array into a single accumulated value",
      "totalGold = goldChests.reduce((sum, chest) => sum + chest, 0);"
],
    story: "Heat waves distort the obsidian ridge. Accurate summation pacifies the ancient fire keeper..."
  },
  {
    id: 19,
    title: "The Bard's Runes",
    subtitle: "Template Literals",
    description: "Ancient tree trunks respond only to spoken verse. Construct the runic chant using ${title} and ${realm}!",
    concept: "template-literals",
    difficulty: "intermediate",
    xpReward: 1050,
    terrain: "forest",
    gridWidth: 9,
    gridHeight: 5,
    gridSize: 9,
    startPos: {"x":0,"y":3},
    goalPos: {"x":8,"y":1},
    path: [ {       "x": 0,       "y": 3 }, {       "x": 1,       "y": 3 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 2 }, {       "x": 4,       "y": 1 }, {       "x": 5,       "y": 1 }, {       "x": 6,       "y": 2 }, {       "x": 7,       "y": 2 }, {       "x": 8,       "y": 1 }
],
    obstacles: [],
    collectibles: [{"x":2,"y":2,"type":"scroll"},{"x":6,"y":2,"type":"gem"}],
    starterCode: "// 🌲 Level 19: The Bard's Runes\n// Compose a runic incantation using template literals ` ` and ${}!\n\nlet title = \"Archmage\";\nlet realm = \"Coderia\";\n\n// Form the chant using ${title} and ${realm}\nlet chant = `Hail ${???} of ${???}!`;\n\nhero.singChant(chant);\nhero.moveRight(8);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasChant = /chant\s*=\s*`Hail\s+\$\{title\}\s+of\s+\$\{realm\}!`/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*8\s*\)/.test(clean);
      if (!hasChant) return { success: false, message: "Fill in the template placeholders: ${title} and ${realm}", steps: 0 };
      if (!hasMove) return { success: false, message: "Walk the singing trail with hero.moveRight(8)", steps: 4 };
      return { success: true, message: "🌲 The forest gates parted to your melodious verse!", steps: 8 };
    },
    hints: [
      "Replace the first ??? with title, and the second with realm",
      "Template literals use backticks ` ` and ${variableName}",
      "chant = `Hail ${title} of ${realm}!`;"
],
    story: "Sentient willow trees hum in harmonic fifths. Poetic interpolation strikes deep into the forest's heart..."
  },
  {
    id: 20,
    title: "Gargoyle's Unpacking",
    subtitle: "Object Destructuring",
    description: "A clockwork sentinel guards the bronze valve. Destructure its passcode property directly to disarm its turret!",
    concept: "destructuring",
    difficulty: "intermediate",
    xpReward: 1100,
    terrain: "clockwork",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":4},
    goalPos: {"x":9,"y":2},
    path: [ {       "x": 0,       "y": 4 }, {       "x": 1,       "y": 3 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 1 }, {       "x": 5,       "y": 2 }, {       "x": 6,       "y": 3 }, {       "x": 7,       "y": 3 }, {       "x": 8,       "y": 2 }, {       "x": 9,       "y": 2 }
],
    obstacles: [{"x":5,"y":2,"type":"golem"}],
    collectibles: [{"x":3,"y":1,"type":"key"}],
    starterCode: "// ⚙️ Level 20: Gargoyle's Unpacking\n// Destructure the sentinel's passcode property directly!\n\nlet sentinel = {\n  x: 5,\n  y: 2,\n  passcode: \"OMEGA-KEY\",\n  armor: 300\n};\n\n// Destructure passcode from sentinel\nlet { passcode } = ???;\n\nhero.disarmSentinel(passcode);\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasDestructure = /let\s*\{\s*passcode\s*\}\s*=\s*sentinel/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasDestructure) return { success: false, message: "Destructure { passcode } from sentinel! Replace ??? with sentinel", steps: 0 };
      if (!hasMove) return { success: false, message: "Advance through the disarmed gear gate with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "⚙️ The sentinel powered down peacefully! Gears whir in harmony!", steps: 9 };
    },
    hints: [
      "Replace ??? with sentinel",
      "Destructuring lets you extract object properties cleanly: let { prop } = object;",
      "let { passcode } = sentinel;"
],
    story: "Brass gears interlock with micron precision. Swift extraction of security keys unlocks the vault core..."
  },
  {
    id: 21,
    title: "Desert Caravan Merge",
    subtitle: "Spread Operator (...)",
    description: "Two desert guilds combine their supplies before braving the Great Dune Sea. Merge both packs using the spread operator `...`!",
    concept: "spread-operator",
    difficulty: "intermediate",
    xpReward: 1150,
    terrain: "desert",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":1},
    goalPos: {"x":9,"y":4},
    path: [ {       "x": 0,       "y": 1 }, {       "x": 1,       "y": 2 }, {       "x": 2,       "y": 3 }, {       "x": 3,       "y": 4 }, {       "x": 4,       "y": 4 }, {       "x": 5,       "y": 3 }, {       "x": 6,       "y": 2 }, {       "x": 7,       "y": 2 }, {       "x": 8,       "y": 3 }, {       "x": 9,       "y": 4 }
],
    obstacles: [],
    collectibles: [{"x":3,"y":4,"type":"coin"},{"x":7,"y":2,"type":"potion"}],
    starterCode: "// 🏜️ Level 21: Desert Caravan Merge\n// Merge two caravans into one array using the spread operator ...!\n\nlet caravanA = [\"camel\", \"water\"];\nlet caravanB = [\"compass\", \"gold\"];\n\n// Combine both arrays using the spread operator\nlet combinedGuild = [???caravanA, ???caravanB];\n\nhero.leadCaravan(combinedGuild);\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasSpread = /combinedGuild\s*=\s*\[\s*\.\.\.caravanA\s*,\s*\.\.\.caravanB\s*\]/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasSpread) return { success: false, message: "Use ...caravanA and ...caravanB to spread the array contents!", steps: 0 };
      if (!hasMove) return { success: false, message: "Navigate the shifting sands with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "🏜️ Caravans united! The desert crossing is well supplied!", steps: 9 };
    },
    hints: [
      "Prefix both arrays with the three dots ...",
      "Replace ??? with ...",
      "let combinedGuild = [...caravanA, ...caravanB];"
],
    story: "Golden dunes shimmer under twin suns. Merging knowledge and rations ensures safe passage across arid wastes..."
  },
  {
    id: 22,
    title: "Sky Altar Rest",
    subtitle: "Rest Parameters (...args)",
    description: "The High Priest of the Sky Temple demands any number of cosmic offerings. Define a function with rest parameter `...offerings` to gather them all!",
    concept: "rest-parameters",
    difficulty: "intermediate",
    xpReward: 1200,
    terrain: "sky-temple",
    gridWidth: 9,
    gridHeight: 5,
    gridSize: 9,
    startPos: {"x":0,"y":3},
    goalPos: {"x":8,"y":1},
    path: [ {       "x": 0,       "y": 3 }, {       "x": 1,       "y": 2 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 1 }, {       "x": 5,       "y": 2 }, {       "x": 6,       "y": 3 }, {       "x": 7,       "y": 2 }, {       "x": 8,       "y": 1 }
],
    obstacles: [],
    collectibles: [{"x":4,"y":1,"type":"star"}],
    starterCode: "// 🏛️ Level 22: Sky Altar Rest\n// Use rest parameters ...items to accept any quantity of artifacts!\n\nfunction sacrificeToSky(...???) {\n  return items.length;\n}\n\nlet count = sacrificeToSky(\"ruby\", \"opal\", \"sunstone\", \"diamond\");\nhero.consecrateAltar(count);\nhero.moveRight(8);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasRest = /function\s+sacrificeToSky\s*\(\s*\.\.\.items\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*8\s*\)/.test(clean);
      if (!hasRest) return { success: false, message: "Use ...items as the rest parameter in the function declaration!", steps: 0 };
      if (!hasMove) return { success: false, message: "Ascend to the celestial altar with hero.moveRight(8)", steps: 4 };
      return { success: true, message: "🏛️ The sky heavens accepted all 4 offerings! Blessing bestowed!", steps: 8 };
    },
    hints: [
      "Replace ??? with items so it reads ...items",
      "Rest parameters collect all remaining arguments into an array",
      "function sacrificeToSky(...items) { ... }"
],
    story: "Floating marble pillars reach into azure skies. Flexible parameters appease the fickle gods of the wind..."
  },
  {
    id: 23,
    title: "Cyber Shield Default",
    subtitle: "Default Parameters",
    description: "Incoming rogue laser pulses! Set a default power of 100 for the energy barrier function if no power value is provided!",
    concept: "default-parameters",
    difficulty: "intermediate",
    xpReward: 1250,
    terrain: "cyber",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":2},
    goalPos: {"x":9,"y":3},
    path: [ {       "x": 0,       "y": 2 }, {       "x": 1,       "y": 1 }, {       "x": 2,       "y": 1 }, {       "x": 3,       "y": 2 }, {       "x": 4,       "y": 3 }, {       "x": 5,       "y": 4 }, {       "x": 6,       "y": 4 }, {       "x": 7,       "y": 3 }, {       "x": 8,       "y": 2 }, {       "x": 9,       "y": 3 }
],
    obstacles: [{"x":5,"y":4,"type":"laser"}],
    collectibles: [{"x":3,"y":2,"type":"crystal"}],
    starterCode: "// ⚡ Level 23: Cyber Shield Default\n// Give the shield power parameter a default value of 100!\n\nfunction bootShield(power = ???) {\n  hero.energizeShield(power);\n}\n\n// Call without arguments so the default 100 power engages\nbootShield();\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasDefault = /function\s+bootShield\s*\(\s*power\s*=\s*100\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasDefault) return { success: false, message: "Set power = 100 in the function parameter!", steps: 0 };
      if (!hasMove) return { success: false, message: "Stride across the cyber grid with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "⚡ Barrier energized at 100%! Deflected all incoming pulse fire!", steps: 9 };
    },
    hints: [
      "Replace ??? with 100",
      "Default parameters ensure a function runs safely even without arguments",
      "function bootShield(power = 100) { ... }"
],
    story: "Neon grids pulse with volatile cybernetic discharges. Built-in defaults safeguard critical defensive shields..."
  },
  {
    id: 24,
    title: "Finding the Spy",
    subtitle: "Array .find()",
    description: "A rogue infiltrator disguised as an ally lurks in the mist. Use .find() to locate the traveler whose role is 'spy'!",
    concept: "find-method",
    difficulty: "intermediate",
    xpReward: 1300,
    terrain: "fog-forest",
    gridWidth: 9,
    gridHeight: 5,
    gridSize: 9,
    startPos: {"x":0,"y":3},
    goalPos: {"x":8,"y":2},
    path: [ {       "x": 0,       "y": 3 }, {       "x": 1,       "y": 2 }, {       "x": 2,       "y": 1 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 2 }, {       "x": 5,       "y": 3 }, {       "x": 6,       "y": 3 }, {       "x": 7,       "y": 2 }, {       "x": 8,       "y": 2 }
],
    obstacles: [{"x":4,"y":2,"type":"fog"}],
    collectibles: [{"x":2,"y":1,"type":"scroll"}],
    starterCode: "// 🌫️ Level 24: Finding the Spy\n// Use .find() to locate the traveler with role 'spy'!\n\nlet suspects = [\n  { name: \"Aria\", role: \"merchant\" },\n  { name: \"Malik\", role: \"spy\" },\n  { name: \"Corin\", role: \"knight\" }\n];\n\nlet traitor = suspects.find(person => person.role === \"???\");\n\nhero.unmaskSpy(traitor.name);\nhero.moveRight(8);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasFind = /\.find\s*\(\s*(person|\w+)\s*=>\s*(person|\w+)\.role\s*===?\s*["']spy["']\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*8\s*\)/.test(clean);
      if (!hasFind) return { success: false, message: "Use .find() to find the person with role === 'spy'!", steps: 0 };
      if (!hasMove) return { success: false, message: "Pursue through the misty trail with hero.moveRight(8)", steps: 4 };
      return { success: true, message: "🌫️ Malik was unmasked! The caravan's secrets are safe!", steps: 8 };
    },
    hints: [
      "Replace ??? with spy",
      ".find() returns the first element that satisfies the test condition",
      "let traitor = suspects.find(person => person.role === \"spy\");"
],
    story: "Thick fog obscures cloaked travelers. A precise query isolates the impostor before betrayal strikes..."
  },
  {
    id: 25,
    title: "The Readiness Test",
    subtitle: "Array .every()",
    description: "The rope suspension bridge will collapse unless every adventurer has stamina above 20! Verify the party with .every()!",
    concept: "some-every",
    difficulty: "intermediate",
    xpReward: 1350,
    terrain: "bridge",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":4},
    goalPos: {"x":9,"y":1},
    path: [ {       "x": 0,       "y": 4 }, {       "x": 1,       "y": 4 }, {       "x": 2,       "y": 3 }, {       "x": 3,       "y": 2 }, {       "x": 4,       "y": 2 }, {       "x": 5,       "y": 1 }, {       "x": 6,       "y": 1 }, {       "x": 7,       "y": 2 }, {       "x": 8,       "y": 2 }, {       "x": 9,       "y": 1 }
],
    obstacles: [{"x":4,"y":2,"type":"gap"}],
    collectibles: [{"x":2,"y":3,"type":"shield"}],
    starterCode: "// 🌉 Level 25: The Readiness Test\n// Confirm every companion has stamina > 20 before the rope bridge!\n\nlet staminaScores = [42, 65, 30, 88];\n\nlet allReady = staminaScores.every(score => score > ???);\n\nif (allReady) {\n  hero.crossBridge();\n}\n\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasEvery = /staminaScores\.every\s*\(\s*(score|\w+)\s*=>\s*(score|\w+)\s*>\s*20\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasEvery) return { success: false, message: "Replace ??? with 20 to test score > 20!", steps: 0 };
      if (!hasMove) return { success: false, message: "Cross the creaking bridge with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "🌉 All members passed the stamina threshold! Bridge crossed safely!", steps: 9 };
    },
    hints: [
      "Replace ??? with 20",
      ".every() checks if ALL items in an array satisfy the condition",
      "staminaScores.every(score => score > 20)"
],
    story: "Planks swing wildly above the canyon gorge. Total team synchronization guarantees nobody falls behind..."
  },
  {
    id: 26,
    title: "Runic Deduplication",
    subtitle: "Sets (new Set())",
    description: "The vault door lock jams if duplicate key stones are inserted. Convert the array into a Set to filter out repeats!",
    concept: "sets",
    difficulty: "advanced",
    xpReward: 1400,
    terrain: "cave",
    gridWidth: 9,
    gridHeight: 5,
    gridSize: 9,
    startPos: {"x":0,"y":2},
    goalPos: {"x":8,"y":3},
    path: [ {       "x": 0,       "y": 2 }, {       "x": 1,       "y": 1 }, {       "x": 2,       "y": 1 }, {       "x": 3,       "y": 2 }, {       "x": 4,       "y": 3 }, {       "x": 5,       "y": 4 }, {       "x": 6,       "y": 4 }, {       "x": 7,       "y": 3 }, {       "x": 8,       "y": 3 }
],
    obstacles: [{"x":4,"y":3,"type":"gap"}],
    collectibles: [{"x":2,"y":1,"type":"gem"}],
    starterCode: "// 🪨 Level 26: Runic Deduplication\n// Deduplicate cursed key frequencies using new Set()!\n\nlet duplicateRunes = [\"rune-fire\", \"rune-ice\", \"rune-fire\", \"rune-wind\"];\n\n// Create a Set to extract unique runes\nlet uniqueRunes = new ???(duplicateRunes);\n\nhero.placeKeys(uniqueRunes.size); // Exactly 3 distinct runes!\nhero.moveRight(8);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasSet = /new\s+Set\s*\(\s*duplicateRunes\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*8\s*\)/.test(clean);
      if (!hasSet) return { success: false, message: "Instantiate a Set with 'new Set(duplicateRunes)'!", steps: 0 };
      if (!hasMove) return { success: false, message: "Slip past the unlocked runic portal with hero.moveRight(8)", steps: 4 };
      return { success: true, message: "🪨 Duplicate frequencies purged! The ancient vault clicked open!", steps: 8 };
    },
    hints: [
      "Replace ??? with Set",
      "Sets automatically enforce uniqueness for all elements",
      "let uniqueRunes = new Set(duplicateRunes);"
],
    story: "Resonance traps trigger when duplicate mana signatures collide. A Set distills pure harmonic singularity..."
  },
  {
    id: 27,
    title: "Elemental Affinity Map",
    subtitle: "Maps (new Map())",
    description: "Starlight prism portals require fast element lookups. Create a Map, set 'fire' to 'ice', and retrieve the counter-spell!",
    concept: "maps",
    difficulty: "advanced",
    xpReward: 1450,
    terrain: "space",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":2},
    goalPos: {"x":9,"y":2},
    path: [ {       "x": 0,       "y": 2 }, {       "x": 1,       "y": 3 }, {       "x": 2,       "y": 4 }, {       "x": 3,       "y": 4 }, {       "x": 4,       "y": 3 }, {       "x": 5,       "y": 2 }, {       "x": 6,       "y": 1 }, {       "x": 7,       "y": 1 }, {       "x": 8,       "y": 2 }, {       "x": 9,       "y": 2 }
],
    obstacles: [],
    collectibles: [{"x":3,"y":4,"type":"star"},{"x":7,"y":1,"type":"crystal"}],
    starterCode: "// 🌌 Level 27: Elemental Affinity Map\n// Look up the counter-element using a JavaScript Map!\n\nlet counterMap = new Map();\ncounterMap.set(\"fire\", \"ice\");\ncounterMap.set(\"lightning\", \"earth\");\n\n// Retrieve the counter for \"fire\"\nlet weakness = counterMap.???(\"fire\");\n\nhero.castWeakness(weakness);\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasGet = /counterMap\.get\s*\(\s*["']fire["']\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasGet) return { success: false, message: "Use counterMap.get('fire') to fetch the counter element!", steps: 0 };
      if (!hasMove) return { success: false, message: "Float through the cosmic nebula with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "🌌 Counter-spell cast: Ice extinguishes cosmic fire! Portal open!", steps: 9 };
    },
    hints: [
      "Replace ??? with get",
      "Maps use .get(key) to retrieve mapped values",
      "let weakness = counterMap.get(\"fire\");"
],
    story: "Interstellar gateways test travelers with astral elemental barriers. Map lookups provide instant answers in zero gravity..."
  },
  {
    id: 28,
    title: "The Recursive Descent",
    subtitle: "Recursion",
    description: "A floating spiral staircase ascends into the clouds. Descend through the steps recursively until reaching the base level 0!",
    concept: "recursion",
    difficulty: "advanced",
    xpReward: 1500,
    terrain: "sky-temple",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":1},
    goalPos: {"x":9,"y":4},
    path: [ {       "x": 0,       "y": 1 }, {       "x": 1,       "y": 1 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 2 }, {       "x": 4,       "y": 3 }, {       "x": 5,       "y": 3 }, {       "x": 6,       "y": 4 }, {       "x": 7,       "y": 4 }, {       "x": 8,       "y": 3 }, {       "x": 9,       "y": 4 }
],
    obstacles: [{"x":4,"y":3,"type":"golem"}],
    collectibles: [{"x":2,"y":2,"type":"scroll"}],
    starterCode: "// 🏛️ Level 28: The Recursive Descent\n// Descend through each step until reaching 0!\n\nfunction descend(steps) {\n  if (steps === 0) {\n    return \"Base Reached\";\n  }\n  hero.stepDown();\n  // Recursively call with steps - 1\n  return descend(steps - ???);\n}\n\ndescend(3);\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasRecursion = /descend\s*\(\s*steps\s*-\s*1\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasRecursion) return { success: false, message: "Call descend(steps - 1) to decrement steps toward the base condition!", steps: 0 };
      if (!hasMove) return { success: false, message: "Glide down the sky temple steps with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "🏛️ Touchdown! Self-referential recursion carried you safely to earth!", steps: 9 };
    },
    hints: [
      "Replace ??? with 1",
      "Recursive functions must get closer to the base case (steps === 0) on every step",
      "return descend(steps - 1);"
],
    story: "Cloud steps dissolve beneath each footprint. Trusting the recursive loop keeps the mind steady above the sky..."
  },
  {
    id: 29,
    title: "The Vault Closure",
    subtitle: "Closures",
    description: "A brass vault keeper preserves an internal counter that outsiders cannot tamper with directly. Complete the closure to charge mana by 25 each turn!",
    concept: "closures",
    difficulty: "advanced",
    xpReward: 1550,
    terrain: "clockwork",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":3},
    goalPos: {"x":9,"y":1},
    path: [ {       "x": 0,       "y": 3 }, {       "x": 1,       "y": 2 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 3 }, {       "x": 4,       "y": 4 }, {       "x": 5,       "y": 4 }, {       "x": 6,       "y": 3 }, {       "x": 7,       "y": 2 }, {       "x": 8,       "y": 1 }, {       "x": 9,       "y": 1 }
],
    obstacles: [],
    collectibles: [{"x":3,"y":3,"type":"coin"},{"x":7,"y":2,"type":"key"}],
    starterCode: "// ⚙️ Level 29: The Vault Closure\n// Increase mana by 25 inside the inner closure function!\n\nfunction createManaPool() {\n  let mana = 0;\n  return function() {\n    mana += ???; // Add 25 each call\n    return mana;\n  };\n}\n\nlet charge = createManaPool();\ncharge(); // mana = 25\ncharge(); // mana = 50\ncharge(); // mana = 75\n\nhero.dischargePool(charge()); // mana = 100!\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const has25 = /mana\s*\+=\s*25/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!has25) return { success: false, message: "Increment mana by 25 inside the inner function: mana += 25", steps: 0 };
      if (!hasMove) return { success: false, message: "Advance through the energized clockwork hall with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "⚙️ 100% Mana reached! The encapsulated state unlocked the door!", steps: 9 };
    },
    hints: [
      "Replace ??? with 25 so mana increments by 25 each time",
      "Closures retain access to outer variables even after the outer function finishes executing",
      "The variable 'mana' is private and fully shielded inside createManaPool"
],
    story: "Encapsulated clockwork mechanisms guard royal treasury vaults. Closures enclose secrets beyond public reach..."
  },
  {
    id: 30,
    title: "The Glitch Hydra",
    subtitle: "Scope Debugging",
    description: "The 3-Headed Glitch Hydra erupts from the chasm floor! Fix the severed loop counter and strike all three heads to conquer the Mid-Boss!",
    concept: "boss-battle",
    difficulty: "boss",
    xpReward: 2000,
    terrain: "boss-arena",
    gridWidth: 11,
    gridHeight: 6,
    gridSize: 11,
    startPos: {"x":0,"y":4},
    goalPos: {"x":10,"y":2},
    path: [ {       "x": 0,       "y": 4 }, {       "x": 1,       "y": 3 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 1 }, {       "x": 5,       "y": 2 }, {       "x": 6,       "y": 3 }, {       "x": 7,       "y": 4 }, {       "x": 8,       "y": 4 }, {       "x": 9,       "y": 3 }, {       "x": 10,       "y": 2 }
],
    obstacles: [{"x":5,"y":2,"type":"hydra"}],
    collectibles: [{"x":3,"y":1,"type":"sword"},{"x":7,"y":4,"type":"heart"}],
    starterCode: "// 👾 LEVEL 30 MINI-BOSS: The Glitch Hydra\n// Fix the counter bug and sever all 3 hydra heads!\n\nlet headsRemaining = 3;\n\nwhile (headsRemaining > 0) {\n  hero.strikeHydra();\n  // Decrement headsRemaining each strike!\n  headsRemaining???;\n}\n\nhero.moveRight(10);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasDec = /headsRemaining\s*(--|\s*-=\s*1)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*10\s*\)/.test(clean);
      if (!hasDec) return { success: false, message: "Decrement headsRemaining using headsRemaining-- inside the loop!", steps: 0 };
      if (!hasMove) return { success: false, message: "Leap across the conquered arena with hero.moveRight(10)", steps: 5 };
      return { success: true, message: "👾 MINI-BOSS SLAIN! All 3 heads of the Glitch Hydra collapsed into pixel dust! 🎉", steps: 10 };
    },
    hints: [
      "Replace ??? with -- so headsRemaining decrements each loop iteration",
      "If a while loop counter doesn't decrement, an infinite loop occurs",
      "headsRemaining--;"
],
    story: "A titanic three-headed hydra writhes in crimson flames. Precision loop control slices through chaotic regeneration..."
  },
  {
    id: 31,
    title: "The Golem Factory",
    subtitle: "Classes & Constructors",
    description: "Magma forge masters construct mechanical obsidian golems. Store properties inside the constructor with 'this'!",
    concept: "classes",
    difficulty: "intermediate",
    xpReward: 1600,
    terrain: "volcano",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":3},
    goalPos: {"x":9,"y":3},
    path: [ {       "x": 0,       "y": 3 }, {       "x": 1,       "y": 2 }, {       "x": 2,       "y": 1 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 2 }, {       "x": 5,       "y": 3 }, {       "x": 6,       "y": 4 }, {       "x": 7,       "y": 4 }, {       "x": 8,       "y": 3 }, {       "x": 9,       "y": 3 }
],
    obstacles: [],
    collectibles: [{"x":2,"y":1,"type":"shield"}],
    starterCode: "// 🌋 Level 31: The Golem Factory\n// Store properties inside the constructor with 'this'!\n\nclass LavaGolem {\n  constructor(name, power) {\n    this.name = name;\n    this.power = ???;\n  }\n}\n\nlet titan = new LavaGolem(\"Magmar\", 500);\nhero.summonGolem(titan);\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasThis = /this\.power\s*=\s*power/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasThis) return { success: false, message: "Assign 'this.power = power;' in the constructor!", steps: 0 };
      if (!hasMove) return { success: false, message: "March beside your golem with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "🌋 LavaGolem Magmar awakened! Obsidian fists smash open the tunnel!", steps: 9 };
    },
    hints: [
      "Replace ??? with power",
      "Constructors assign incoming arguments to this.propertyName",
      "this.power = power;"
],
    story: "Molten obsidian is poured into runic molds. Object-oriented engineering breathes life into stony sentinels..."
  },
  {
    id: 32,
    title: "The Dragon Hatchling",
    subtitle: "Class Inheritance",
    description: "A dragon hatchling inherits ancient breath techniques from its ancestor. Extend the Dragon class and tame the beast!",
    concept: "inheritance",
    difficulty: "intermediate",
    xpReward: 1650,
    terrain: "cave",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":2},
    goalPos: {"x":9,"y":4},
    path: [ {       "x": 0,       "y": 2 }, {       "x": 1,       "y": 1 }, {       "x": 2,       "y": 1 }, {       "x": 3,       "y": 2 }, {       "x": 4,       "y": 3 }, {       "x": 5,       "y": 4 }, {       "x": 6,       "y": 4 }, {       "x": 7,       "y": 3 }, {       "x": 8,       "y": 3 }, {       "x": 9,       "y": 4 }
],
    obstacles: [{"x":4,"y":3,"type":"dragon"}],
    collectibles: [{"x":2,"y":1,"type":"gem"}],
    starterCode: "// 🪨 Level 32: The Dragon Hatchling\n// Use 'extends' to inherit from Dragon!\n\nclass Dragon {\n  constructor(name) {\n    this.name = name;\n  }\n}\n\nclass FireDragon ??? Dragon {\n  constructor(name, heat) {\n    super(name);\n    this.heat = heat;\n  }\n}\n\nlet pyro = new FireDragon(\"Pyro\", 9000);\nhero.tameDragon(pyro);\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasExtends = /class\s+FireDragon\s+extends\s+Dragon/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasExtends) return { success: false, message: "Use the 'extends' keyword: class FireDragon extends Dragon", steps: 0 };
      if (!hasMove) return { success: false, message: "Ride through the caverns with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "🪨 Dragon tamed! Polymorphic wings lift you above the lava bed!", steps: 9 };
    },
    hints: [
      "Replace ??? with extends",
      "Subclasses use 'extends SuperClass' to inherit methods and properties",
      "class FireDragon extends Dragon { ... }"
],
    story: "Dragon nests line the subterranean vault ceilings. Inheritance chains allow offspring to wield ancient ancestral fire..."
  },
  {
    id: 33,
    title: "The Alchemist's Static Lab",
    subtitle: "Static Methods",
    description: "The Sun Alchemist performs transmutations directly on the guild handbook without needing an instance. Declare a static method!",
    concept: "static-methods",
    difficulty: "intermediate",
    xpReward: 1700,
    terrain: "desert",
    gridWidth: 9,
    gridHeight: 5,
    gridSize: 9,
    startPos: {"x":0,"y":3},
    goalPos: {"x":8,"y":1},
    path: [ {       "x": 0,       "y": 3 }, {       "x": 1,       "y": 2 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 1 }, {       "x": 5,       "y": 2 }, {       "x": 6,       "y": 3 }, {       "x": 7,       "y": 2 }, {       "x": 8,       "y": 1 }
],
    obstacles: [],
    collectibles: [{"x":4,"y":1,"type":"potion"}],
    starterCode: "// 🏜️ Level 33: The Alchemist's Static Lab\n// Add a static method to convert lead into gold!\n\nclass Alchemy {\n  ??? transmute(substance) {\n    return substance === \"lead\" ? \"gold\" : \"sand\";\n  }\n}\n\nlet precious = Alchemy.transmute(\"lead\");\nhero.fillPouch(precious);\nhero.moveRight(8);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasStatic = /static\s+transmute\s*\(/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*8\s*\)/.test(clean);
      if (!hasStatic) return { success: false, message: "Prefix transmute with 'static'!", steps: 0 };
      if (!hasMove) return { success: false, message: "Advance through the oasis sands with hero.moveRight(8)", steps: 4 };
      return { success: true, message: "🏜️ Lead transmuted to pure gold without instantiating an object!", steps: 8 };
    },
    hints: [
      "Replace ??? with static",
      "Static methods belong to the class itself, called as ClassName.methodName()",
      "static transmute(substance) { ... }"
],
    story: "Sunlight refracts through desert prism vials. Universal alchemical laws apply directly to the handbook itself..."
  },
  {
    id: 34,
    title: "Alien Cipher Decoder",
    subtitle: "JSON Parsing",
    description: "A strange transmission from the Pleiades sector arrives in JSON string format. Parse it into an object to tune your shield frequency!",
    concept: "json",
    difficulty: "intermediate",
    xpReward: 1750,
    terrain: "space",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":4},
    goalPos: {"x":9,"y":1},
    path: [ {       "x": 0,       "y": 4 }, {       "x": 1,       "y": 3 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 1 }, {       "x": 5,       "y": 2 }, {       "x": 6,       "y": 2 }, {       "x": 7,       "y": 3 }, {       "x": 8,       "y": 2 }, {       "x": 9,       "y": 1 }
],
    obstacles: [],
    collectibles: [{"x":3,"y":1,"type":"crystal"}],
    starterCode: "// 🌌 Level 34: Alien Cipher Decoder\n// Parse incoming JSON data using JSON.parse()!\n\nlet telemetry = '{\"ship\": \"Voyager\", \"shieldFrequency\": 440}';\n\nlet parsed = JSON.???(telemetry);\n\nhero.tuneShield(parsed.shieldFrequency);\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasParse = /JSON\.parse\s*\(\s*telemetry\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasParse) return { success: false, message: "Use JSON.parse(telemetry) to decode the string!", steps: 0 };
      if (!hasMove) return { success: false, message: "Traverse the stellar corridor with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "🌌 Telemetry decoded! Shield tuned to 440Hz harmonic resonance!", steps: 9 };
    },
    hints: [
      "Replace ??? with parse",
      "JSON.parse() turns formatted JSON text into a usable JavaScript object",
      "let parsed = JSON.parse(telemetry);"
],
    story: "Radio telescopes capture pulses from dying stars. Standardized serialization bridges civilizations across galaxies..."
  },
  {
    id: 35,
    title: "The Chrono Cannon",
    subtitle: "Timers & setTimeout",
    description: "The plasma orbital cannon requires a charge delay of 400ms before firing. Pass 400 to setTimeout to discharge the beam!",
    concept: "timers",
    difficulty: "intermediate",
    xpReward: 1800,
    terrain: "cyber",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":1},
    goalPos: {"x":9,"y":3},
    path: [ {       "x": 0,       "y": 1 }, {       "x": 1,       "y": 2 }, {       "x": 2,       "y": 3 }, {       "x": 3,       "y": 3 }, {       "x": 4,       "y": 2 }, {       "x": 5,       "y": 1 }, {       "x": 6,       "y": 1 }, {       "x": 7,       "y": 2 }, {       "x": 8,       "y": 3 }, {       "x": 9,       "y": 3 }
],
    obstacles: [{"x":4,"y":2,"type":"robot"}],
    collectibles: [{"x":2,"y":3,"type":"star"}],
    starterCode: "// ⚡ Level 35: The Chrono Cannon\n// Delay plasma discharge by 400 milliseconds!\n\nsetTimeout(() => {\n  hero.dischargeCannon();\n}, ???);\n\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasTimer = /setTimeout\s*\([^,]+,\s*400\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasTimer) return { success: false, message: "Replace ??? with 400 for the millisecond timer!", steps: 0 };
      if (!hasMove) return { success: false, message: "Sprint past the blasted barrier with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "⚡ BOOM! Chrono cannon fired after exact 400ms delay!", steps: 9 };
    },
    hints: [
      "Replace ??? with 400",
      "setTimeout takes a callback function and a delay in milliseconds",
      "setTimeout(() => { hero.dischargeCannon(); }, 400);"
],
    story: "Cybernetic capacitors whistle as electrical current gathers. Precise timing unleashes devastating tactical strikes..."
  },
  {
    id: 36,
    title: "The Glacial RegEx Gate",
    subtitle: "Regular Expressions",
    description: "Frost runes glow on the glacier gate. Verify that the hero's talisman code matches the runic format /^FROST-\\d+$/ using .test()!",
    concept: "regex",
    difficulty: "intermediate",
    xpReward: 1850,
    terrain: "glacier",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":3},
    goalPos: {"x":9,"y":2},
    path: [ {       "x": 0,       "y": 3 }, {       "x": 1,       "y": 2 }, {       "x": 2,       "y": 1 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 2 }, {       "x": 5,       "y": 3 }, {       "x": 6,       "y": 3 }, {       "x": 7,       "y": 4 }, {       "x": 8,       "y": 3 }, {       "x": 9,       "y": 2 }
],
    obstacles: [{"x":4,"y":2,"type":"gap"}],
    collectibles: [{"x":2,"y":1,"type":"crystal"}],
    starterCode: "// ❄️ Level 36: The Glacial RegEx Gate\n// Check if the rune matches /^FROST-\\d+$/ using .test()!\n\nlet runeCode = \"FROST-99\";\nlet frostPattern = /^FROST-\\d+$/;\n\nlet isMatch = frostPattern.???(runeCode);\n\nif (isMatch) {\n  hero.openGlacialGate();\n}\n\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasTest = /frostPattern\.test\s*\(\s*runeCode\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasTest) return { success: false, message: "Use frostPattern.test(runeCode) to validate the string!", steps: 0 };
      if (!hasMove) return { success: false, message: "Slide across the icy bridge with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "❄️ Pattern matched! The sheer ice wall parted in two!", steps: 9 };
    },
    hints: [
      "Replace ??? with test",
      "regex.test(str) returns true if the string matches the regular expression pattern",
      "let isMatch = frostPattern.test(runeCode);"
],
    story: "Crystalline runes pulse in geometric patterns. Regular expressions decode the glyphs carved in timeless ice..."
  },
  {
    id: 37,
    title: "Gladiator Ranks",
    subtitle: "Array .sort()",
    description: "Colosseum champions line up by power rating. Sort combat power scores in ascending order using (a, b) => a - b!",
    concept: "array-sort",
    difficulty: "intermediate",
    xpReward: 1900,
    terrain: "forest",
    gridWidth: 9,
    gridHeight: 5,
    gridSize: 9,
    startPos: {"x":0,"y":2},
    goalPos: {"x":8,"y":2},
    path: [ {       "x": 0,       "y": 2 }, {       "x": 1,       "y": 1 }, {       "x": 2,       "y": 1 }, {       "x": 3,       "y": 2 }, {       "x": 4,       "y": 3 }, {       "x": 5,       "y": 3 }, {       "x": 6,       "y": 2 }, {       "x": 7,       "y": 1 }, {       "x": 8,       "y": 2 }
],
    obstacles: [],
    collectibles: [{"x":2,"y":1,"type":"sword"},{"x":5,"y":3,"type":"gem"}],
    starterCode: "// 🌲 Level 37: Gladiator Ranks\n// Sort battle power ratings in ascending order: (a, b) => a - b!\n\nlet gladiators = [50, 10, 80, 20];\n\ngladiators.sort((a, b) => a - ???);\n\nhero.challengeGladiators(gladiators);\nhero.moveRight(8);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasSort = /gladiators\.sort\s*\(\s*\((a|\w+),\s*(b|\w+)\)\s*=>\s*(a|\w+)\s*-\s*(b|\w+)\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*8\s*\)/.test(clean);
      if (!hasSort) return { success: false, message: "Use (a, b) => a - b to sort numbers in ascending order!", steps: 0 };
      if (!hasMove) return { success: false, message: "Step into the arena ring with hero.moveRight(8)", steps: 4 };
      return { success: true, message: "🌲 Gladiators ranked in ascending order: [10, 20, 50, 80]!", steps: 8 };
    },
    hints: [
      "Replace ??? with b so the comparator is (a, b) => a - b",
      "Subtracting b from a sorts numbers numerically in ascending order",
      "gladiators.sort((a, b) => a - b);"
],
    story: "Cheering echoes through the forest amphitheater. Numerical sorting arranges challengers from apprentice to master..."
  },
  {
    id: 38,
    title: "The Ward of Containment",
    subtitle: "Array .includes()",
    description: "Slime hazards coat the cavern floor! Check if your satchel contains 'anti-toxin' before advancing through the mire.",
    concept: "array-includes",
    difficulty: "intermediate",
    xpReward: 1950,
    terrain: "cave",
    gridWidth: 9,
    gridHeight: 5,
    gridSize: 9,
    startPos: {"x":0,"y":3},
    goalPos: {"x":8,"y":1},
    path: [ {       "x": 0,       "y": 3 }, {       "x": 1,       "y": 3 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 1 }, {       "x": 5,       "y": 2 }, {       "x": 6,       "y": 2 }, {       "x": 7,       "y": 1 }, {       "x": 8,       "y": 1 }
],
    obstacles: [{"x":3,"y":1,"type":"slime"}],
    collectibles: [{"x":5,"y":2,"type":"gem"}],
    starterCode: "// 🪨 Level 38: The Ward of Containment\n// Check if the pack contains the anti-toxin!\n\nlet antidotes = [\"herb\", \"anti-toxin\", \"water\"];\n\nlet hasCure = antidotes.???(\"anti-toxin\");\n\nif (hasCure) {\n  hero.cureSlime();\n}\n\nhero.moveRight(8);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasIncludes = /antidotes\.includes\s*\(\s*["']anti-toxin["']\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*8\s*\)/.test(clean);
      if (!hasIncludes) return { success: false, message: "Use antidotes.includes('anti-toxin') to check inventory!", steps: 0 };
      if (!hasMove) return { success: false, message: "Sprint through the neutralized slime with hero.moveRight(8)", steps: 4 };
      return { success: true, message: "🪨 Anti-toxin confirmed! Slime barrier dissolved instantly!", steps: 8 };
    },
    hints: [
      "Replace ??? with includes",
      ".includes() returns true if an array contains the specified element",
      "let hasCure = antidotes.includes(\"anti-toxin\");"
],
    story: "Acidic green slime bubbles in dark rock crevices. Quick inventory verification prevents sticky demise..."
  },
  {
    id: 39,
    title: "The Fork of Destiny",
    subtitle: "Ternary Operator",
    description: "A crumbling mountain crossroads splits left or right. Use a concise ternary operator to select the safe route!",
    concept: "ternary",
    difficulty: "intermediate",
    xpReward: 2000,
    terrain: "bridge",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":3},
    goalPos: {"x":9,"y":2},
    path: [ {       "x": 0,       "y": 3 }, {       "x": 1,       "y": 2 }, {       "x": 2,       "y": 1 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 2 }, {       "x": 5,       "y": 3 }, {       "x": 6,       "y": 4 }, {       "x": 7,       "y": 4 }, {       "x": 8,       "y": 3 }, {       "x": 9,       "y": 2 }
],
    obstacles: [{"x":4,"y":2,"type":"gap"}],
    collectibles: [{"x":2,"y":1,"type":"star"}],
    starterCode: "// 🌉 Level 39: The Fork of Destiny\n// Choose \"bridge\" if safe is true, otherwise \"glider\"!\n\nlet safe = true;\n\nlet vehicle = safe ? \"bridge\" : \"???\";\n\nhero.travel(vehicle);\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasTernary = /vehicle\s*=\s*safe\s*\?\s*["']bridge["']\s*:\s*["']glider["']/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasTernary) return { success: false, message: "Complete the ternary operator: safe ? 'bridge' : 'glider'", steps: 0 };
      if (!hasMove) return { success: false, message: "Cross the chasm with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "🌉 Route selected via inline ternary evaluation! You glided across!", steps: 9 };
    },
    hints: [
      "Replace ??? with glider",
      "Ternary operator format: condition ? valueIfTrue : valueIfFalse",
      "let vehicle = safe ? \"bridge\" : \"glider\";"
],
    story: "Winds howl at the mountain crossroads. Fast single-line conditional branches make split-second decisions possible..."
  },
  {
    id: 40,
    title: "Clockwork Titan",
    subtitle: "Object Methods & 'this'",
    description: "The massive Bronze Titan stomps through the gears! Program your Mech's overdrive method using 'this.corePower' to break through bronze armor!",
    concept: "boss-battle",
    difficulty: "boss",
    xpReward: 2500,
    terrain: "clockwork",
    gridWidth: 11,
    gridHeight: 6,
    gridSize: 11,
    startPos: {"x":0,"y":4},
    goalPos: {"x":10,"y":1},
    path: [ {       "x": 0,       "y": 4 }, {       "x": 1,       "y": 4 }, {       "x": 2,       "y": 3 }, {       "x": 3,       "y": 2 }, {       "x": 4,       "y": 2 }, {       "x": 5,       "y": 3 }, {       "x": 6,       "y": 4 }, {       "x": 7,       "y": 3 }, {       "x": 8,       "y": 2 }, {       "x": 9,       "y": 1 }, {       "x": 10,       "y": 1 }
],
    obstacles: [{"x":5,"y":3,"type":"titan"}],
    collectibles: [{"x":3,"y":2,"type":"key"},{"x":8,"y":2,"type":"heart"}],
    starterCode: "// ⚙️ LEVEL 40 MINI-BOSS: Clockwork Titan\n// Access the mech's core power using 'this'!\n\nlet battleMech = {\n  corePower: 150,\n  overdrive: function() {\n    return ???.corePower * 2;\n  }\n};\n\nlet strike = battleMech.overdrive(); // 300 damage!\nhero.strikeTitan(strike);\nhero.moveRight(10);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasThis = /this\.corePower/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*10\s*\)/.test(clean);
      if (!hasThis) return { success: false, message: "Use 'this.corePower' inside the method to access the mech's power!", steps: 0 };
      if (!hasMove) return { success: false, message: "Stride past the dismantled Titan with hero.moveRight(10)", steps: 5 };
      return { success: true, message: "⚙️ TITAN TOPPLED! 300 Overdrive damage shattered the bronze armor! 💥", steps: 10 };
    },
    hints: [
      "Replace ??? with this",
      "Inside an object method, 'this' refers to the object itself",
      "return this.corePower * 2;"
],
    story: "A four-story bronze automaton pounds its iron fists. Internal method invocation powers up your mechanized armor..."
  },
  {
    id: 41,
    title: "The Mana Anomaly",
    subtitle: "Custom Errors & Throw",
    description: "Corrupted mana leaks into the temple altar. Throw a custom Error if mana drops below zero to trigger emergency containment!",
    concept: "custom-errors",
    difficulty: "advanced",
    xpReward: 2100,
    terrain: "volcano",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":2},
    goalPos: {"x":9,"y":3},
    path: [ {       "x": 0,       "y": 2 }, {       "x": 1,       "y": 1 }, {       "x": 2,       "y": 1 }, {       "x": 3,       "y": 2 }, {       "x": 4,       "y": 3 }, {       "x": 5,       "y": 4 }, {       "x": 6,       "y": 4 }, {       "x": 7,       "y": 3 }, {       "x": 8,       "y": 2 }, {       "x": 9,       "y": 3 }
],
    obstacles: [{"x":4,"y":3,"type":"firewall"}],
    collectibles: [{"x":2,"y":1,"type":"potion"}],
    starterCode: "// 🌋 Level 41: The Mana Anomaly\n// Throw an Error when corrupted mana is detected!\n\nfunction testMana(val) {\n  if (val < 0) {\n    throw new ???(\"Negative mana anomaly!\");\n  }\n}\n\ntry {\n  testMana(-10);\n} catch (e) {\n  hero.triggerShield();\n}\n\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasThrow = /throw\s+new\s+Error\s*\(/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasThrow) return { success: false, message: "Use 'throw new Error(...)' to trigger the catch block!", steps: 0 };
      if (!hasMove) return { success: false, message: "Proceed safely past the shielded rupture with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "🌋 Error thrown and caught! Emergency shield saved the expedition!", steps: 9 };
    },
    hints: [
      "Replace ??? with Error",
      "Throwing custom Error objects lets you handle exceptional conditions gracefully",
      "throw new Error(\"Negative mana anomaly!\");"
],
    story: "Mana conduits vibrate with unstable energy. Active error signals activate safety bulkheads before disaster strikes..."
  },
  {
    id: 42,
    title: "Tri-Elemental Convergence",
    subtitle: "Promise.all()",
    description: "Three celestial shrines must ignite at the exact same moment. Await Promise.all([fire, water, storm]) to open the golden sky gate!",
    concept: "promise-all",
    difficulty: "advanced",
    xpReward: 2200,
    terrain: "sky-temple",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":4},
    goalPos: {"x":9,"y":2},
    path: [ {       "x": 0,       "y": 4 }, {       "x": 1,       "y": 3 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 1 }, {       "x": 5,       "y": 2 }, {       "x": 6,       "y": 3 }, {       "x": 7,       "y": 3 }, {       "x": 8,       "y": 2 }, {       "x": 9,       "y": 2 }
],
    obstacles: [],
    collectibles: [{"x":3,"y":1,"type":"crown"},{"x":7,"y":3,"type":"star"}],
    starterCode: "// 🏛️ Level 42: Tri-Elemental Convergence\n// Await all three elemental altars simultaneously using Promise.all!\n\nasync function igniteAltars() {\n  let fire = hero.ignite(\"fire\");\n  let water = hero.ignite(\"water\");\n  let storm = hero.ignite(\"storm\");\n\n  await Promise.???([fire, water, storm]);\n\n  hero.openTempleGates();\n  hero.moveRight(9);\n}\n\nigniteAltars();\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasAll = /Promise\.all\s*\(\s*\[\s*fire,\s*water,\s*storm\s*\]\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasAll) return { success: false, message: "Use Promise.all([fire, water, storm]) to coordinate the altars!", steps: 0 };
      if (!hasMove) return { success: false, message: "Cross through the illuminated celestial gates with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "🏛️ All 3 promises resolved simultaneously! Celestial portal unlocked!", steps: 9 };
    },
    hints: [
      "Replace ??? with all",
      "Promise.all waits for every promise in the array to fulfill concurrently",
      "await Promise.all([fire, water, storm]);"
],
    story: "Three floating brazier towers ignite against the sunset. Concurrent execution opens the divine temple gates..."
  },
  {
    id: 43,
    title: "Cyber Matrix Bitmask",
    subtitle: "Bitwise Operators",
    description: "The mainframe vault uses bitwise security permissions. Combine READ and WRITE flags using the bitwise OR `|` operator!",
    concept: "bitwise",
    difficulty: "advanced",
    xpReward: 2300,
    terrain: "cyber",
    gridWidth: 10,
    gridHeight: 6,
    gridSize: 10,
    startPos: {"x":0,"y":2},
    goalPos: {"x":9,"y":4},
    path: [ {       "x": 0,       "y": 2 }, {       "x": 1,       "y": 1 }, {       "x": 2,       "y": 1 }, {       "x": 3,       "y": 2 }, {       "x": 4,       "y": 3 }, {       "x": 5,       "y": 3 }, {       "x": 6,       "y": 4 }, {       "x": 7,       "y": 4 }, {       "x": 8,       "y": 3 }, {       "x": 9,       "y": 4 }
],
    obstacles: [{"x":4,"y":3,"type":"laser"}],
    collectibles: [{"x":2,"y":1,"type":"crystal"}],
    starterCode: "// ⚡ Level 43: Cyber Matrix Bitmask\n// Combine system permissions with the bitwise OR | operator!\n\nlet READ = 1;   // 001\nlet WRITE = 2;  // 010\n\n// Combine permissions using the bitwise OR operator\nlet auth = READ ??? WRITE;\n\nhero.overrideFirewall(auth);\nhero.moveRight(9);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasBitwise = /auth\s*=\s*READ\s*\|\s*WRITE/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*9\s*\)/.test(clean);
      if (!hasBitwise) return { success: false, message: "Use the bitwise OR operator '|' to combine READ and WRITE: READ | WRITE", steps: 0 };
      if (!hasMove) return { success: false, message: "Interface through the security terminal with hero.moveRight(9)", steps: 4 };
      return { success: true, message: "⚡ Authorization granted! Combined bit flags 001 | 010 = 011 (3)!", steps: 9 };
    },
    hints: [
      "Replace ??? with |",
      "Bitwise OR (|) sets each bit to 1 if it is 1 in either operand: 1 | 2 = 3",
      "let auth = READ | WRITE;"
],
    story: "Fiber optic cables carry binary streams through crystalline semiconductors. Bitwise masks manipulate raw machine instructions..."
  },
  {
    id: 44,
    title: "Quantum Method Chaining",
    subtitle: "Chained Pipelines",
    description: "The cosmic telescope receives a noisy telemetry array. Filter out signals <= 5, then multiply the remaining ones by 10 using chained .map()!",
    concept: "method-chaining",
    difficulty: "advanced",
    xpReward: 2400,
    terrain: "space",
    gridWidth: 11,
    gridHeight: 6,
    gridSize: 11,
    startPos: {"x":0,"y":3},
    goalPos: {"x":10,"y":2},
    path: [ {       "x": 0,       "y": 3 }, {       "x": 1,       "y": 2 }, {       "x": 2,       "y": 1 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 2 }, {       "x": 5,       "y": 3 }, {       "x": 6,       "y": 4 }, {       "x": 7,       "y": 4 }, {       "x": 8,       "y": 3 }, {       "x": 9,       "y": 2 }, {       "x": 10,       "y": 2 }
],
    obstacles: [{"x":5,"y":3,"type":"laser"}],
    collectibles: [{"x":3,"y":1,"type":"crystal"},{"x":8,"y":3,"type":"star"}],
    starterCode: "// 🌌 Level 44: Quantum Method Chaining\n// Chain .filter() and .map() in one clean pipeline!\n\nlet rawFrequencies = [3, 8, 4, 12, 1];\n\n// 1. Keep frequencies > 5, then 2. Multiply each by 10\nlet tuned = rawFrequencies\n  .filter(f => f > 5)\n  .???(f => f * 10);\n\nhero.tuneWormhole(tuned);\nhero.moveRight(10);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasChain = /\.filter\s*\([^)]+\)\s*\.map\s*\(\s*(f|\w+)\s*=>\s*(f|\w+)\s*\*\s*10\s*\)/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*10\s*\)/.test(clean);
      if (!hasChain) return { success: false, message: "Chain .map(f => f * 10) after .filter()!", steps: 0 };
      if (!hasMove) return { success: false, message: "Fly through the calibrated wormhole with hero.moveRight(10)", steps: 5 };
      return { success: true, message: "🌌 Chaining mastery! [8, 12] filtered and scaled to [80, 120]!", steps: 10 };
    },
    hints: [
      "Replace ??? with map",
      "Methods that return arrays can be chained continuously: .filter().map()",
      ".map(f => f * 10);"
],
    story: "Deep space sensors hum with harmonic noise. Chained pipelines transform chaotic static into pristine cosmic coordinates..."
  },
  {
    id: 45,
    title: "THE OMEGA CORE: VOID EMPEROR",
    subtitle: "👑 Final Boss Battle",
    description: "THE ULTIMATE CLIMAX! The Void Emperor has collapsed the dimension! Empower your spells with .map(), sum artifact power with .reduce(), break the Emperor's invulnerability shield, and cast the Ultimate Finisher to save Coderia forever!",
    concept: "final-boss",
    difficulty: "boss",
    xpReward: 5000,
    terrain: "final-sanctum",
    gridWidth: 12,
    gridHeight: 6,
    gridSize: 12,
    startPos: {"x":0,"y":4},
    goalPos: {"x":11,"y":1},
    path: [ {       "x": 0,       "y": 4 }, {       "x": 1,       "y": 3 }, {       "x": 2,       "y": 2 }, {       "x": 3,       "y": 1 }, {       "x": 4,       "y": 1 }, {       "x": 5,       "y": 2 }, {       "x": 6,       "y": 3 }, {       "x": 7,       "y": 4 }, {       "x": 8,       "y": 4 }, {       "x": 9,       "y": 3 }, {       "x": 10,       "y": 2 }, {       "x": 11,       "y": 1 }
],
    obstacles: [{"x":6,"y":3,"type":"finalboss"}],
    collectibles: [{"x":3,"y":1,"type":"crown"},{"x":8,"y":4,"type":"sword"},{"x":10,"y":2,"type":"heart"}],
    starterCode: "// 👑 LEVEL 45 FINAL MEGA-BOSS: THE OMEGA VOID EMPEROR!\n// Unite all your programming skills to banish the Void Emperor!\n\n// Phase 1: Empower your elemental spell cards with .map()\nlet basicSpells = [\"pyro\", \"cryo\", \"electro\"];\nlet maxSpells = basicSpells.map(spell => spell.???());\n\n// Phase 2: Build the Grandmaster battle array with .reduce()\nlet artifacts = [250, 600, 150, 800];\nlet totalPower = artifacts.reduce((sum, val) => sum + ???, 0);\n\n// Phase 3: Configure your Sovereign Mech\nlet mech = {\n  pilot: \"Grandmaster\",\n  overdrive: 9001,\n  ready: true\n};\n\n// Phase 4: Break the Emperor's invulnerability shield\nif (mech.overdrive > 9000 && mech.ready) {\n  hero.???();\n}\n\n// Phase 5: Channel the ultimate strike into the Omega Core!\nhero.castUltimate(maxSpells, totalPower);\n\n// Phase 6: Claim the Multiverse Throne!\nhero.moveRight(11);\n",
    validateCode: (code) => {
      const clean = code.replace(/\/\/.*$/gm, '');
      const hasMap = /\.map\s*\(\s*(spell|\w+)\s*=>\s*(spell|\w+)\.toUpperCase\s*\(\s*\)\s*\)/.test(clean);
      const hasReduce = /\.reduce\s*\(\s*\((sum|\w+),\s*(val|\w+)\)\s*=>\s*(sum|\w+)\s*\+\s*(val|\w+)/.test(clean);
      const hasShatter = /hero\.shatterShields\s*\(\s*\)/.test(clean);
      const hasUltimate = /hero\.castUltimate\s*\(/.test(clean);
      const hasMove = /hero\.(moveRight|moveForward|move)\s*\(\s*11\s*\)/.test(clean);

      if (!hasMap) return { success: false, message: "Empower your spells using .map(spell => spell.toUpperCase())!", steps: 0 };
      if (!hasReduce) return { success: false, message: "Calculate your total artifact power using .reduce()!", steps: 0 };
      if (!hasShatter) return { success: false, message: "Call hero.shatterShields() inside the if block!", steps: 3 };
      if (!hasUltimate) return { success: false, message: "Unleash hero.castUltimate(maxSpells, totalPower) on the Omega Core!", steps: 6 };
      if (!hasMove) return { success: false, message: "March to the Multiverse Throne with hero.moveRight(11)!", steps: 8 };

      return {
        success: true,
        message: "👑 UNBELIEVABLE GRANDMASTER! You crushed the Omega Void Emperor, completed all 45 levels, and saved the digital cosmos! You are the True Vibe Coding Legend! 🏆🎉✨",
        steps: 11
      };
    },
    hints: [
      "Phase 1: Replace ??? with toUpperCase",
      "Phase 2: Replace ??? with val (or the current item being summed)",
      "Phase 4: Replace ??? with shatterShields to disarm the Emperor's invulnerability"
],
    story: "Black lightning shatters the dimensional canopy. The Void Emperor's shadow eclipses whole worlds. Every variable declared, every loop traversed, every function forged has led to this singular epic moment. Strike true, Grandmaster!"
  }
];

export const TERRAIN_THEMES = {
  forest: {
    bg: "from-emerald-950 via-green-950 to-teal-950",
    tile: "bg-emerald-900/60 border-emerald-500/40 shadow-emerald-950/50",
    activeTile: "bg-emerald-500/80 border-emerald-300 shadow-emerald-500/50",
    accent: "#10b981",
    accentGlow: "rgba(16, 185, 129, 0.4)",
    emoji: "🌲",
    groundEmoji: "🌿",
    decorations: ["🌲", "🍄", "🌸", "🪵", "🌿", "🦊", "✨", "🦋"]
  },
  bridge: {
    bg: "from-sky-950 via-blue-950 to-indigo-950",
    tile: "bg-sky-900/60 border-sky-500/40 shadow-sky-950/50",
    activeTile: "bg-sky-500/80 border-sky-300 shadow-sky-500/50",
    accent: "#0ea5e9",
    accentGlow: "rgba(14, 165, 233, 0.4)",
    emoji: "🌉",
    groundEmoji: "🪵",
    decorations: ["🌊", "💧", "🐟", "🪷", "🦀", "⛵", "✨", "🪨"]
  },
  cave: {
    bg: "from-stone-950 via-zinc-950 to-neutral-950",
    tile: "bg-stone-800/70 border-amber-600/40 shadow-stone-950/50",
    activeTile: "bg-amber-600/80 border-amber-300 shadow-amber-500/50",
    accent: "#f59e0b",
    accentGlow: "rgba(245, 158, 11, 0.4)",
    emoji: "🪨",
    groundEmoji: "💎",
    decorations: ["🪨", "💎", "🌋", "⛏️", "🦇", "🕯️", "🪙", "✨"]
  },
  "fog-forest": {
    bg: "from-purple-950 via-indigo-950 to-violet-950",
    tile: "bg-purple-900/60 border-purple-500/40 shadow-purple-950/50",
    activeTile: "bg-purple-600/80 border-purple-300 shadow-purple-500/50",
    accent: "#a855f7",
    accentGlow: "rgba(168, 85, 247, 0.4)",
    emoji: "🌫️",
    groundEmoji: "🍄",
    decorations: ["🌫️", "🍄", "🔮", "🦉", "👻", "🌿", "🕯️", "✨"]
  },
  ocean: {
    bg: "from-cyan-950 via-teal-950 to-blue-950",
    tile: "bg-cyan-900/60 border-cyan-500/40 shadow-cyan-950/50",
    activeTile: "bg-cyan-600/80 border-cyan-300 shadow-cyan-500/50",
    accent: "#06b6d4",
    accentGlow: "rgba(6, 182, 212, 0.4)",
    emoji: "🏝️",
    groundEmoji: "🐚",
    decorations: ["🌊", "🏝️", "🐚", "🐠", "🐙", "🪸", "🐬", "✨"]
  },
  "boss-arena": {
    bg: "from-red-950 via-rose-950 to-pink-950",
    tile: "bg-red-900/60 border-red-500/50 shadow-red-950/50",
    activeTile: "bg-red-500/80 border-red-300 shadow-red-500/60",
    accent: "#ef4444",
    accentGlow: "rgba(239, 68, 68, 0.5)",
    emoji: "🔥",
    groundEmoji: "⚡",
    decorations: ["🔥", "⚡", "💀", "⛓️", "🗡️", "🌋", "👁️", "✨"]
  },
  desert: {
    bg: "from-amber-950 via-yellow-950 to-orange-950",
    tile: "bg-amber-900/60 border-amber-500/40 shadow-amber-950/50",
    activeTile: "bg-amber-500/80 border-amber-200 shadow-amber-500/50",
    accent: "#f59e0b",
    accentGlow: "rgba(245, 158, 11, 0.4)",
    emoji: "🏜️",
    groundEmoji: "🏺",
    decorations: ["🏜️", "🌵", "🏺", "🐪", "🦂", "✨", "☀️", "🌪️"]
  },
  cyber: {
    bg: "from-fuchsia-950 via-slate-950 to-cyan-950",
    tile: "bg-cyan-950/70 border-cyan-400/40 shadow-cyan-950/60",
    activeTile: "bg-cyan-500/80 border-cyan-200 shadow-cyan-400/60",
    accent: "#06b6d4",
    accentGlow: "rgba(6, 182, 212, 0.5)",
    emoji: "⚡",
    groundEmoji: "💾",
    decorations: ["⚡", "💾", "📡", "🤖", "🕹️", "✨", "🛸", "🔋"]
  },
  volcano: {
    bg: "from-red-950 via-orange-950 to-stone-950",
    tile: "bg-orange-950/70 border-orange-500/40 shadow-orange-950/60",
    activeTile: "bg-orange-600/80 border-orange-300 shadow-orange-500/60",
    accent: "#ea580c",
    accentGlow: "rgba(234, 88, 12, 0.5)",
    emoji: "🌋",
    groundEmoji: "🔥",
    decorations: ["🌋", "🔥", "☄️", "💥", "🪨", "✨", "🛡️", "⚔️"]
  },
  glacier: {
    bg: "from-sky-950 via-cyan-950 to-blue-950",
    tile: "bg-sky-900/50 border-sky-300/40 shadow-sky-950/50",
    activeTile: "bg-sky-400/80 border-white shadow-sky-300/60",
    accent: "#38bdf8",
    accentGlow: "rgba(56, 189, 248, 0.4)",
    emoji: "❄️",
    groundEmoji: "🧊",
    decorations: ["❄️", "🧊", "🏔️", "🐧", "💎", "✨", "🌬️", "⛄"]
  },
  space: {
    bg: "from-indigo-950 via-black to-purple-950",
    tile: "bg-purple-950/60 border-purple-400/40 shadow-purple-950/60",
    activeTile: "bg-purple-600/80 border-purple-200 shadow-purple-500/60",
    accent: "#c084fc",
    accentGlow: "rgba(192, 132, 252, 0.5)",
    emoji: "🌌",
    groundEmoji: "🌠",
    decorations: ["🌌", "🌠", "🪐", "🛸", "☄️", "✨", "🚀", "🌙"]
  },
  "sky-temple": {
    bg: "from-amber-950 via-sky-950 to-indigo-950",
    tile: "bg-indigo-900/60 border-yellow-400/40 shadow-indigo-950/50",
    activeTile: "bg-amber-400/80 border-yellow-200 shadow-amber-400/60",
    accent: "#fbbf24",
    accentGlow: "rgba(251, 191, 36, 0.4)",
    emoji: "🏛️",
    groundEmoji: "☁️",
    decorations: ["🏛️", "☁️", "🕊️", "✨", "⚡", "🌟", "📜", "🪙"]
  },
  clockwork: {
    bg: "from-amber-950 via-stone-950 to-yellow-950",
    tile: "bg-amber-900/60 border-yellow-600/40 shadow-amber-950/50",
    activeTile: "bg-yellow-600/80 border-amber-300 shadow-yellow-500/50",
    accent: "#d97706",
    accentGlow: "rgba(217, 119, 6, 0.4)",
    emoji: "⚙️",
    groundEmoji: "🕰️",
    decorations: ["⚙️", "🕰️", "🧭", "🔧", "💡", "✨", "⏳", "🪙"]
  },
  "final-sanctum": {
    bg: "from-purple-950 via-black to-red-950",
    tile: "bg-red-950/70 border-purple-500/50 shadow-black/80",
    activeTile: "bg-purple-600/90 border-red-400 shadow-red-500/70",
    accent: "#f43f5e",
    accentGlow: "rgba(244, 63, 94, 0.6)",
    emoji: "👑",
    groundEmoji: "💥",
    decorations: ["👑", "💀", "👁️", "⚡", "🔥", "🌌", "⚔️", "✨"]
  }
};

export const OBSTACLE_EMOJIS = {
  gap: "🕳️",
  dragon: "🐉",
  fog: "🌫️",
  boss: "👾",
  golem: "🗿",
  laser: "⚡",
  robot: "🤖",
  slime: "🧪",
  hydra: "🐍",
  ghost: "👻",
  firewall: "🔥",
  titan: "👹",
  finalboss: "💀"
};

export const COLLECTIBLE_EMOJIS = {
  gem: "💎",
  star: "⭐",
  island: "🏝️",
  coin: "🪙",
  key: "🗝️",
  scroll: "📜",
  potion: "🧪",
  crystal: "🔮",
  shield: "🛡️",
  sword: "⚔️",
  crown: "👑",
  heart: "💖"
};
