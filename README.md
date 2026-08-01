# ChemLab Explorer

Build a real-time interactive 2D Chemistry Lab Simulator ("ChemLab Interactive") using React, Tailwind CSS, Framer Motion, HTML5 Canvas, Lucide-React icons, and Shadcn UI.

### 1. App Layout Architecture

Single-page responsive laboratory dashboard with 3 primary zones:

- **Left Sidebar (Chemical & Tool Shelf):** Searchable categorized library.

  - Tabs: [Solutions/Acids/Bases], [Solids/Metals], [Indicators], [Equipment].

  - Draggable or click-to-add items (Beaker, Pipette, Bunsen Burner, Thermometer, pH Strip).

- **Center Canvas (Interactive Lab Bench):**

  - Interactive glassware (Beaker / Erlenmeyer Flask) with dynamic liquid level, dynamic liquid color interpolation, dynamic temperature gauge, and real-time canvas overlay for animations.

  - Controls: Add Heat (Bunsen Burner toggle), Pour, Stir, Drain/Reset Bench.

- **Right Sidebar (Reaction Analysis & HUD):**

  - **Live Chemical Equation Display:** Animated step-by-step balanced equation display.

  - **Real-time Diagnostics:** pH Level Meter (0–14 bar), Temperature Gauge (°C), Exothermic/Endothermic Indicator.

  - **Micro-View Modal:** Atomic particle simulation (canvas showing moving molecules reacting).

  - **Safety & Educational Notes:** Hazard warnings, reaction type (Neutralization, Redox, Precipitation, Combustion).

- **Header:** Title, Mode Switcher ("Free Workbench" vs "Lab Challenges"), Sound Effects Toggle, Reset Button.

### 2. Core Reaction Matrix Engine (Data Model)

Implement a state machine handling these standard reactions with smooth fallbacks for generic mixtures:

```json

[

  {

    "reactants": ["HCl", "NaOH"],

    "products": "NaCl + H2O",

    "equation": "HCl + NaOH → NaCl + H2O",

    "type": "Neutralization",

    "liquidColor": "rgba(220, 240, 255, 0.6)",

    "effects": {"bubbles": false, "precipitate": false, "smoke": false, "tempDelta": 15},

    "resultingPh": 7,

    "description": "Exothermic acid-base neutralization forming salt water."

  },

  {

    "reactants": ["Na", "H2O"],

    "products": "NaOH + H2 ↑",

    "equation": "2Na + 2H2O → 2NaOH + H2 ↑",

    "type": "Redox / Violent",

    "liquidColor": "rgba(200, 230, 255, 0.7)",

    "effects": {"bubbles": true, "flame": true, "smoke": true, "tempDelta": 60},

    "resultingPh": 13,

    "description": "Sodium reacts vigorously with water releasing flammable Hydrogen gas."

  },

  {

    "reactants": ["CuSO4", "NaOH"],

    "products": "Cu(OH)2 ↓ + Na2SO4",

    "equation": "CuSO4 + 2NaOH → Cu(OH)2↓ + Na2SO4",

    "type": "Precipitation",

    "liquidColor": "rgba(0, 150, 255, 0.8)",

    "effects": {"precipitateColor": "#0055ff", "precipitate": true},

    "resultingPh": 9,

    "description": "Forms a bright blue gelatinous precipitate of Copper(II) hydroxide."

  },

  {

    "reactants": ["HCl", "CaCO3"],

    "products": "CaCl2 + H2O + CO2 ↑",

    "equation": "CaCO3 + 2HCl → CaCl2 + H2O + CO2 ↑",

    "type": "Gas Evolution",

    "liquidColor": "rgba(240, 240, 240, 0.5)",

    "effects": {"bubbles": true, "bubbleDensity": "high"},

    "resultingPh": 5,

    "description": "Effervescence! Carbon dioxide gas bubbles rapidly escape."

  },

  {

    "reactants": ["Phenolphthalein", "NaOH"],

    "products": "Base Indicator Complex",

    "equation": "Ind + OH⁻ → Pink Complex",

    "type": "pH Indicator",

    "liquidColor": "rgba(236, 72, 153, 0.85)",

    "effects": {},

    "resultingPh": 11,

    "description": "Phenolphthalein turns vivid magenta/pink in basic solutions."

  }

]

```

### 3. Realistic Particle & Fluid Animation Specifications

Render real-life visual physics inside the main beaker using **HTML5 2D Canvas**:

- **Fluid Surface:** Animated sine-wave liquid surface that sloshes slightly on chemical addition.

- **Color Transitions:** Interpolate RGB values smoothly over 1.5 seconds when liquids combine.

- **Gas Evolution (Effervescence):** Upward-rising particle system with varying radii and velocity, popping at the liquid surface.

- **Precipitation:** Particle system where solid particles sink slowly to the bottom of the flask and form a sediment layer.

- **Combustion/Thermal:** Rising particle smoke vectors + animated orange/yellow flame canvas overlay when Bunsen burner is ON or exothermic reactions exceed 60°C.

### 4. Interactive Learning Features

- **pH Strip Tool:** Drag a paper strip into liquid; it dynamically changes color matching the universal pH indicator scale with a tooltip showing exact pH.

- **Lab Challenge Mode:** Interactive mini-quests (e.g., "Challenge: Neutralize hydrochloric acid to reach pH 7" or "Challenge: Produce CO2 gas using limestone"). Display success modal with confetti when target reaction state is achieved.

- **Microscopic View:** Toggleable floating panel simulating real-time molecular collisions using floating 2D sphere particles corresponding to atoms/molecules.

### 5. UI/UX Refinements

- Modern dark laboratory theme (`bg-slate-950`, neon accent indicators, glassmorphism panel cards).

- Tooltips on every chemical detailing chemical formula, hazards, and default state.

- Smooth Framer Motion transitions for sidebar panels and reaction alert cards.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://real-time-chem-sim.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f320a8f1-b41d-4f16-8271-e63629f320e8).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
