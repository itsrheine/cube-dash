export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 450;

export const GROUND_Y = 350;
export const PLAYER_SIZE = 36;
export const GRAVITY = 0.6;
export const JUMP_FORCE = -13;
export const DOUBLE_JUMP_FORCE = -11;
export const SCROLL_SPEED_INITIAL = 5;
export const SCROLL_SPEED_MAX = 14;
export const SCROLL_SPEED_INCREASE = 0.002;

export const COIN_SIZE = 18;
export const SPIKE_SIZE = 36;
export const PLATFORM_HEIGHT = 20;

// Score thresholds to reach each level (index = level number, 0-based means level 1 starts at 0)
export const LEVEL_SCORE_THRESHOLDS = [0, 10_000, 23_000, 39_000, 58_000];

export const COLORS = {
  player: "#f59e0b",
  playerOutline: "#fbbf24",
  playerEye: "#fff",
  playerPupil: "#111",
  playerLegs: "#d97706",
  coin: "#fbbf24",
  coinShine: "#fef3c7",
  star: "#e2e8f0",
  heartFull: "#ef4444",
  heartEmpty: "rgba(239,68,68,0.2)",
  powerup: "#10b981",
  powerupGlow: "#34d399",
  shield: "#06b6d4",
  shieldGlow: "#22d3ee",
  explosion1: "#f59e0b",
  explosion2: "#ef4444",
  explosion3: "#fbbf24",
};

export interface LevelTheme {
  name: string;
  skyTop: string;
  skyBottom: string;
  groundFill: string;
  groundTopGlow: string;
  groundTileColor: string;
  spikeColor: string;
  spikeOutline: string;
  platformGrad1: string;
  platformGrad2: string;
  platformTop: string;
  particleColors: string[];
  uiAccent: string;
  bgElementColor: string;
  ambientColor: string;
}

export const LEVEL_THEMES: LevelTheme[] = [
  {
    name: "DEEP SPACE",
    skyTop: "#0f0c29",
    skyBottom: "#24243e",
    groundFill: "#1a1a3e",
    groundTopGlow: "#6c47ff",
    groundTileColor: "rgba(108,71,255,0.15)",
    spikeColor: "#ef4444",
    spikeOutline: "#fca5a5",
    platformGrad1: "#7c3aed",
    platformGrad2: "#4c1d95",
    platformTop: "#a78bfa",
    particleColors: ["#a78bfa", "#6c47ff", "#fff"],
    uiAccent: "#a78bfa",
    bgElementColor: "rgba(108,71,255,0.18)",
    ambientColor: "rgba(108,71,255,0.06)",
  },
  {
    name: "NEON CITY",
    skyTop: "#0a0015",
    skyBottom: "#1a0030",
    groundFill: "#120020",
    groundTopGlow: "#ff00cc",
    groundTileColor: "rgba(255,0,204,0.12)",
    spikeColor: "#ff2d78",
    spikeOutline: "#ff9ed5",
    platformGrad1: "#c026d3",
    platformGrad2: "#701a75",
    platformTop: "#e879f9",
    particleColors: ["#ff00cc", "#e879f9", "#fff"],
    uiAccent: "#e879f9",
    bgElementColor: "rgba(200,0,200,0.15)",
    ambientColor: "rgba(200,0,200,0.05)",
  },
  {
    name: "VOLCANIC",
    skyTop: "#1a0600",
    skyBottom: "#3d1200",
    groundFill: "#2a0800",
    groundTopGlow: "#ff4500",
    groundTileColor: "rgba(255,69,0,0.12)",
    spikeColor: "#ff6600",
    spikeOutline: "#ffb347",
    platformGrad1: "#b91c1c",
    platformGrad2: "#7f1d1d",
    platformTop: "#fca5a5",
    particleColors: ["#ff4500", "#ff6600", "#ffb347", "#ff0000"],
    uiAccent: "#fb923c",
    bgElementColor: "rgba(255,69,0,0.18)",
    ambientColor: "rgba(255,50,0,0.07)",
  },
  {
    name: "CRYSTAL CAVES",
    skyTop: "#010f1a",
    skyBottom: "#022c4a",
    groundFill: "#011020",
    groundTopGlow: "#00d4ff",
    groundTileColor: "rgba(0,212,255,0.1)",
    spikeColor: "#0ea5e9",
    spikeOutline: "#7dd3fc",
    platformGrad1: "#0369a1",
    platformGrad2: "#0c4a6e",
    platformTop: "#38bdf8",
    particleColors: ["#00d4ff", "#7dd3fc", "#e0f7ff"],
    uiAccent: "#38bdf8",
    bgElementColor: "rgba(0,180,255,0.18)",
    ambientColor: "rgba(0,180,255,0.06)",
  },
  {
    name: "STORM REALM",
    skyTop: "#050510",
    skyBottom: "#0a0a25",
    groundFill: "#050510",
    groundTopGlow: "#facc15",
    groundTileColor: "rgba(250,204,21,0.12)",
    spikeColor: "#eab308",
    spikeOutline: "#fde047",
    platformGrad1: "#1d4ed8",
    platformGrad2: "#1e3a8a",
    platformTop: "#60a5fa",
    particleColors: ["#facc15", "#a855f7", "#60a5fa", "#fff"],
    uiAccent: "#facc15",
    bgElementColor: "rgba(250,204,21,0.15)",
    ambientColor: "rgba(100,50,255,0.06)",
  },
];

export interface Laser {
  id: number;
  y: number;
  type: "floor" | "mid";
  state: "warning" | "firing";
  warningFrames: number;
  firingFrames: number;
}

export type ObstacleType = "spike" | "spike_group" | "platform" | "high_spike" | "double_spike" | "triple_spike" | "stacked";
export type PowerupType = "coin" | "heart" | "shield";

export interface Obstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  type: ObstacleType;
}

export interface Coin {
  x: number;
  y: number;
  collected: boolean;
  floatOffset: number;
  id: number;
}

export interface Powerup {
  x: number;
  y: number;
  type: PowerupType;
  collected: boolean;
  id: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  twinkle: number;
  twinkleSpeed: number;
}

export interface BgElement {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  variant: number;
  phase: number;
}

export interface GameState {
  running: boolean;
  dead: boolean;
  score: number;
  coins: number;
  lives: number;
  hasShield: boolean;
  shieldTimer: number;
  playerX: number;
  playerY: number;
  playerVY: number;
  onGround: boolean;
  jumpsLeft: number;
  obstacles: Obstacle[];
  coinItems: Coin[];
  powerups: Powerup[];
  particles: Particle[];
  stars: Star[];
  bgElements: BgElement[];
  scrollSpeed: number;
  distance: number;
  frame: number;
  combo: number;
  highScore: number;
  level: number;
  shakeTimer: number;
  invincibleTimer: number;
  backgroundOffset: number;
  levelUpTimer: number;
  lightningTimer: number;
  lightningX: number;
  lasers: Laser[];
  lavaFloorX: number;
}
