export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 450;

export const GROUND_Y = 350;
export const PLAYER_SIZE = 36;
export const GRAVITY = 0.6;
export const JUMP_FORCE = -13;
export const DOUBLE_JUMP_FORCE = -11;
export const SCROLL_SPEED_INITIAL = 5;
export const SCROLL_SPEED_MAX = 12;
export const SCROLL_SPEED_INCREASE = 0.0015;

export const COIN_SIZE = 18;
export const SPIKE_SIZE = 36;
export const PLATFORM_HEIGHT = 20;

export const COLORS = {
  sky: ["#0f0c29", "#302b63", "#24243e"],
  ground: "#1a1a3e",
  groundTop: "#6c47ff",
  player: "#f59e0b",
  playerOutline: "#fbbf24",
  playerEye: "#fff",
  playerPupil: "#111",
  playerLegs: "#d97706",
  spike: "#ef4444",
  spikeOutline: "#fca5a5",
  platform: "#6c47ff",
  platformTop: "#a78bfa",
  coin: "#fbbf24",
  coinShine: "#fef3c7",
  star: "#e2e8f0",
  cloud: "rgba(255,255,255,0.08)",
  ui: "#a78bfa",
  uiBg: "rgba(15,12,41,0.85)",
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

export type ObstacleType = "spike" | "spike_group" | "platform" | "high_spike" | "gap" | "double_spike";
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

export interface Cloud {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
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
  clouds: Cloud[];
  scrollSpeed: number;
  distance: number;
  frame: number;
  combo: number;
  highScore: number;
  level: number;
  levelDistance: number;
  shakeTimer: number;
  invincibleTimer: number;
  backgroundOffset: number;
}
