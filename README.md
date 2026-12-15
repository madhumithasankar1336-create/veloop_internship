# VELOOP Rewards — Level-Up Dashboard (`/Lvl-Dashboard`)

## Project Overview
A redesigned, responsive **Level-Up Progression, Rewards & Engagement Hub** for **VELOOP Rewards** built with React, TypeScript, Vite, Tailwind CSS, and CSS Modules. The dashboard transforms static level tracking into an interactive fintech-inspired experience combining XP progression, next-level vault rewards, an 8-tier progression roadmap, a functional **XP Catcher** mini-game, actionable earning cards, and live XP activity tracking.

## Level System
- Displays the user's **Current Level** (`Level 05 · Gold Voyager`) with a custom octagonal crest badge.
- Tracks **Levels 01–08** across clear visual states: `Completed`, `You Are Here`, `Next Goal`, and `Locked`.
- Clicking any level card on the **Level Rewards Roadmap** opens milestone thresholds, demo rewards, and unlocked tier perks.
- Includes an accessible `[i]` **Level System** tooltip explaining XP progression.

## XP System
- Prominently shows **Current XP** (`6,420 XP`), **Next Level Target** (`8,000 XP`), **XP Remaining** (`1,580 XP to reach Level 06`), and an animated progress bar (`80%`).
- Includes **Today's Boost** summary (`XP Earned`, `Tasks Done`, `Streak`), **XP Sources** distribution bar, and a filterable **Recent Activity** feed (`All`, `Games`, `Tasks`, `Watch`, `Referrals`, `Streaks`).
- All numeric metrics use `tabular-nums` monospace alignment.

## Next-Level Rewards
- Features a **Level 06 Reward Vault** preview (`500 VEs` + `25 Gems`) with an illustrated treasure chest, partially locked vault progress indicator, `[i]` reward configuration notice, **View Rewards** vault modal, and **Level-Up Celebration Modal**.

## Game Concept (`XP Catcher`)
- Mandatory skill/engagement-based **Play & Earn** mini-game built with `requestAnimationFrame` and CSS Modules (`Game.module.css`).
- **Start State**: Explains controls, collectible point values, 20-second round timer, reward tiers, eligibility, and prototype disclaimer.
- **Gameplay State**: Move the woven golden basket via pointer/touch drag, keyboard (`ArrowLeft`/`ArrowRight`/`A`/`D`), or nudge buttons to catch falling XP Orbs, VE Coins, Emerald Gems, and `2X` Boosters.
- **Result State**: Shows `CHALLENGE COMPLETE!`, laurel trophy badge, final score, `New Best!` indicator, earned XP & VEs, updated level progress bar, and `Play Again` / `Back to Dashboard` actions.

## Game Rules
- **Duration**: 20 seconds per round.
- **Scoring**: XP Orb (`+10 pts`), VE Coin (`+12 pts`), Emerald Gem (`+18 pts`), `2X Booster` (5 seconds double points).
- **Demo Reward Tiers**: `0–49 pts` (`+15 XP · +4 VEs`), `50–89 pts` (`+25 XP · +8 VEs`), `90+ pts` (`+35 XP · +12 VEs`).
- **Trust & Safety**: Purely skill/engagement-based with zero wagering, betting, or casino mechanics.

## Earning Features
- **Active Demo Actions**: `Watch & Earn`, `Daily Missions`, `Refer & Earn` (with referral link copy), `XP Catcher`, `Mini Games`, and `Streak Bonus`.
- **Planned Concepts (Clearly Marked Coming Soon)**: `Reward Hunt`, `Quick Quiz`, and `Weekly Quest`.

## Technology Stack
- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v4** + **CSS Modules** (`.module.css`)
- **Lucide React** + Custom Layered SVG Badges & Unique Obsidian Constellation Background

## Installation & Development Commands
```bash
npm install
npm run dev
npm run lint
npm run build
```

## Folder Structure
```text
src/
├── components/
│   ├── CustomBadges/
│   ├── DashboardStates/
│   ├── EarnMoreXP/
│   ├── LevelHero/
│   ├── LevelInfo/
│   ├── LevelRoadmap/
│   ├── LevelUpModal/
│   ├── NextLevelReward/
│   ├── PlayAndEarn/
│   │   ├── Game.module.css
│   │   ├── GameContainer.tsx
│   │   ├── GamePlay.tsx
│   │   ├── GameResult.tsx
│   │   └── GameStart.tsx
│   ├── UniqueBackground/
│   └── XPActivity/
├── data/
│   └── levelData.ts
├── hooks/
│   └── useLevelDashboard.ts
├── pages/
│   └── LevelDashboard/
│       └── LevelDashboard.tsx
├── types/
│   └── level.ts
├── App.tsx
├── index.css
└── main.tsx
```

## Responsive Behavior
- Tested across **Mobile (`320px+`)**, **Tablet (`768px+`)**, **Laptop (`1280px+`)**, **Desktop (`1440px+`)**, and **Large Screens (`1920px+`)**.
- Mobile view includes a compact bottom quick-navigation bar (`Home`, `Earn`, `Play`, `Rewards`, `Activity`).

## Animation Details
- Smooth `700ms` animated XP progress fill with subtle shimmer.
- Pointer-reactive obsidian constellation & orbital vault background (`prefers-reduced-motion` aware).
- `60fps` `requestAnimationFrame` mini-game physics and floating score popups.
- Subtle level-up badge reveal modal without excessive confetti.
