import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COIN_SIZE,
  COLORS,
  DOUBLE_JUMP_FORCE,
  GRAVITY,
  GROUND_Y,
  JUMP_FORCE,
  PLAYER_SIZE,
  SCROLL_SPEED_INCREASE,
  SCROLL_SPEED_INITIAL,
  SCROLL_SPEED_MAX,
  GameState,
  Obstacle,
  Coin,
  Powerup,
  Particle,
  Star,
  Cloud,
} from "./constants";

let coinIdCounter = 0;
let powerupIdCounter = 0;

export function makeInitialState(highScore: number): GameState {
  const stars: Star[] = [];
  for (let i = 0; i < 80; i++) {
    stars.push({
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * (GROUND_Y - 60),
      size: Math.random() * 2 + 0.5,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.02 + Math.random() * 0.04,
    });
  }
  const clouds: Cloud[] = [];
  for (let i = 0; i < 5; i++) {
    clouds.push({
      x: Math.random() * CANVAS_WIDTH,
      y: 40 + Math.random() * 120,
      width: 80 + Math.random() * 120,
      height: 30 + Math.random() * 30,
      speed: 0.3 + Math.random() * 0.5,
    });
  }
  return {
    running: false,
    dead: false,
    score: 0,
    coins: 0,
    lives: 3,
    hasShield: false,
    shieldTimer: 0,
    playerX: 120,
    playerY: GROUND_Y - PLAYER_SIZE,
    playerVY: 0,
    onGround: true,
    jumpsLeft: 2,
    obstacles: [],
    coinItems: [],
    powerups: [],
    particles: [],
    stars,
    clouds,
    scrollSpeed: SCROLL_SPEED_INITIAL,
    distance: 0,
    frame: 0,
    combo: 0,
    highScore,
    level: 1,
    levelDistance: 0,
    shakeTimer: 0,
    invincibleTimer: 0,
    backgroundOffset: 0,
  };
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function spawnObstacle(state: GameState): void {
  const level = state.level;
  const roll = Math.random();

  let newObs: Obstacle | null = null;

  if (roll < 0.35) {
    newObs = {
      x: CANVAS_WIDTH + 60,
      y: GROUND_Y - 36,
      w: 36,
      h: 36,
      type: "spike",
    };
  } else if (roll < 0.55 && level >= 2) {
    const count = randInt(2, 3);
    newObs = {
      x: CANVAS_WIDTH + 60,
      y: GROUND_Y - 36,
      w: 36 * count + 8 * (count - 1),
      h: 36,
      type: "spike_group",
    };
  } else if (roll < 0.70) {
    const pw = randInt(80, 160);
    const platformY = GROUND_Y - randInt(90, 160);
    newObs = {
      x: CANVAS_WIDTH + 60,
      y: platformY,
      w: pw,
      h: 20,
      type: "platform",
    };
    coinItems_addAbovePlatform(state, CANVAS_WIDTH + 60, platformY, pw);
  } else if (roll < 0.82 && level >= 3) {
    newObs = {
      x: CANVAS_WIDTH + 60,
      y: GROUND_Y - 70,
      w: 36,
      h: 70,
      type: "high_spike",
    };
  } else if (roll < 0.92 && level >= 2) {
    newObs = {
      x: CANVAS_WIDTH + 60,
      y: GROUND_Y - 36,
      w: 80,
      h: 36,
      type: "double_spike",
    };
  }

  if (newObs) {
    const last = state.obstacles[state.obstacles.length - 1];
    if (!last || last.x < CANVAS_WIDTH - 50) {
      state.obstacles.push(newObs);
    }
  }
}

function coinItems_addAbovePlatform(state: GameState, px: number, py: number, pw: number): void {
  const count = Math.floor(pw / 28);
  for (let i = 0; i < count; i++) {
    coinIdCounter++;
    state.coinItems.push({
      x: px + 14 + i * 28,
      y: py - 30,
      collected: false,
      floatOffset: Math.random() * Math.PI * 2,
      id: coinIdCounter,
    });
  }
}

function spawnCoinRow(state: GameState): void {
  const y = GROUND_Y - 60 - Math.random() * 80;
  const count = randInt(3, 7);
  for (let i = 0; i < count; i++) {
    coinIdCounter++;
    state.coinItems.push({
      x: CANVAS_WIDTH + 40 + i * 30,
      y,
      collected: false,
      floatOffset: Math.random() * Math.PI * 2,
      id: coinIdCounter,
    });
  }
}

function spawnPowerup(state: GameState): void {
  powerupIdCounter++;
  const types: Array<"heart" | "shield"> = ["heart", "shield"];
  const type = types[Math.floor(Math.random() * types.length)];
  state.powerups.push({
    x: CANVAS_WIDTH + 60,
    y: GROUND_Y - 90 - Math.random() * 80,
    type,
    collected: false,
    id: powerupIdCounter,
  });
}

function spawnParticles(state: GameState, x: number, y: number, count: number, colors: string[]): void {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 5;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      life: 1,
      maxLife: 1,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 3 + Math.random() * 5,
    });
  }
}

function rectsOverlap(
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number,
  shrink = 6
): boolean {
  return (
    ax + shrink < bx + bw - shrink &&
    ax + aw - shrink > bx + shrink &&
    ay + shrink < by + bh - shrink &&
    ay + ah - shrink > by + shrink
  );
}

function circleRectOverlap(
  cx: number, cy: number, cr: number,
  rx: number, ry: number, rw: number, rh: number
): boolean {
  const nearX = Math.max(rx, Math.min(cx, rx + rw));
  const nearY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - nearX;
  const dy = cy - nearY;
  return dx * dx + dy * dy < cr * cr;
}

export function jump(state: GameState): void {
  if (!state.running || state.dead) return;
  if (state.jumpsLeft > 0) {
    if (state.onGround) {
      state.playerVY = JUMP_FORCE;
    } else {
      state.playerVY = DOUBLE_JUMP_FORCE;
    }
    state.jumpsLeft--;
    state.onGround = false;
    spawnParticles(state, state.playerX + PLAYER_SIZE / 2, state.playerY + PLAYER_SIZE, 6, [COLORS.player, "#fff"]);
  }
}

export function tick(state: GameState): GameState {
  if (!state.running || state.dead) return state;

  const s = { ...state };
  s.frame++;
  s.distance++;
  s.levelDistance++;
  s.backgroundOffset = (s.backgroundOffset + s.scrollSpeed * 0.3) % CANVAS_WIDTH;

  if (s.shakeTimer > 0) s.shakeTimer--;
  if (s.invincibleTimer > 0) s.invincibleTimer--;
  if (s.hasShield && s.shieldTimer > 0) {
    s.shieldTimer--;
    if (s.shieldTimer === 0) s.hasShield = false;
  }

  s.score += Math.ceil(s.scrollSpeed * 0.5);

  s.scrollSpeed = Math.min(SCROLL_SPEED_MAX, SCROLL_SPEED_INITIAL + s.distance * SCROLL_SPEED_INCREASE);

  if (s.levelDistance > 500) {
    s.level = Math.min(5, s.level + 1);
    s.levelDistance = 0;
  }

  s.playerVY += GRAVITY;
  s.playerY += s.playerVY;

  const groundLimit = GROUND_Y - PLAYER_SIZE;
  if (s.playerY >= groundLimit) {
    s.playerY = groundLimit;
    s.playerVY = 0;
    s.onGround = true;
    s.jumpsLeft = 2;
  } else {
    s.onGround = false;
  }

  s.stars = s.stars.map(star => ({
    ...star,
    twinkle: star.twinkle + star.twinkleSpeed,
  }));

  s.clouds = s.clouds.map(cloud => {
    let nx = cloud.x - cloud.speed;
    if (nx + cloud.width < 0) nx = CANVAS_WIDTH + 50;
    return { ...cloud, x: nx };
  });

  s.obstacles = s.obstacles
    .map(obs => ({ ...obs, x: obs.x - s.scrollSpeed }))
    .filter(obs => obs.x + obs.w > -60);

  s.coinItems = s.coinItems.map(coin => ({
    ...coin,
    x: coin.x - s.scrollSpeed,
    floatOffset: coin.floatOffset + 0.08,
  })).filter(coin => coin.x > -30);

  s.powerups = s.powerups.map(pu => ({
    ...pu,
    x: pu.x - s.scrollSpeed,
  })).filter(pu => pu.x > -30);

  s.particles = s.particles
    .map(p => ({
      ...p,
      x: p.x + p.vx,
      y: p.y + p.vy,
      vy: p.vy + 0.15,
      life: p.life - 0.035,
      size: p.size * 0.97,
    }))
    .filter(p => p.life > 0 && p.size > 0.5);

  const obstacleInterval = Math.max(40, 90 - s.level * 8);
  if (s.frame % obstacleInterval === 0) {
    spawnObstacle(s);
  }

  const coinInterval = Math.max(70, 120 - s.level * 5);
  if (s.frame % coinInterval === 0 && Math.random() < 0.4) {
    spawnCoinRow(s);
  }

  if (s.frame % 300 === 0 && Math.random() < 0.3) {
    spawnPowerup(s);
  }

  const px = s.playerX;
  const py = s.playerY;

  s.coinItems = s.coinItems.map(coin => {
    if (coin.collected) return coin;
    const fy = coin.y + Math.sin(coin.floatOffset) * 4;
    if (circleRectOverlap(px + PLAYER_SIZE / 2, py + PLAYER_SIZE / 2, COIN_SIZE / 2, coin.x - COIN_SIZE / 2, fy - COIN_SIZE / 2, COIN_SIZE, COIN_SIZE)) {
      spawnParticles(s, coin.x, fy, 8, [COLORS.coin, COLORS.coinShine, "#fff"]);
      s.coins++;
      s.combo++;
      s.score += 50 + s.combo * 10;
      return { ...coin, collected: true };
    }
    return coin;
  });

  s.powerups = s.powerups.map(pu => {
    if (pu.collected) return pu;
    if (circleRectOverlap(px + PLAYER_SIZE / 2, py + PLAYER_SIZE / 2, PLAYER_SIZE / 2 - 4, pu.x, pu.y, 28, 28)) {
      spawnParticles(s, pu.x + 14, pu.y + 14, 12, [COLORS.powerupGlow, COLORS.powerup, "#fff"]);
      if (pu.type === "heart") {
        s.lives = Math.min(5, s.lives + 1);
      } else if (pu.type === "shield") {
        s.hasShield = true;
        s.shieldTimer = 300;
      }
      return { ...pu, collected: true };
    }
    return pu;
  });

  for (const obs of s.obstacles) {
    if (obs.type === "platform") {
      if (
        px + PLAYER_SIZE - 6 > obs.x + 6 &&
        px + 6 < obs.x + obs.w - 6 &&
        s.playerVY > 0 &&
        py + PLAYER_SIZE > obs.y &&
        py + PLAYER_SIZE < obs.y + obs.h + s.playerVY + 4
      ) {
        s.playerY = obs.y - PLAYER_SIZE;
        s.playerVY = 0;
        s.onGround = true;
        s.jumpsLeft = 2;
      }
    } else {
      if (!s.dead && s.invincibleTimer === 0 && rectsOverlap(px, py, PLAYER_SIZE, PLAYER_SIZE, obs.x, obs.y, obs.w, obs.h)) {
        if (s.hasShield) {
          s.hasShield = false;
          s.shieldTimer = 0;
          s.invincibleTimer = 90;
          s.shakeTimer = 15;
          spawnParticles(s, px + PLAYER_SIZE / 2, py + PLAYER_SIZE / 2, 16, [COLORS.shieldGlow, COLORS.shield, "#fff"]);
        } else {
          s.lives--;
          s.combo = 0;
          s.shakeTimer = 20;
          s.invincibleTimer = 90;
          spawnParticles(s, px + PLAYER_SIZE / 2, py + PLAYER_SIZE / 2, 20, [COLORS.explosion1, COLORS.explosion2, COLORS.explosion3]);
          if (s.lives <= 0) {
            s.dead = true;
            s.running = false;
            if (s.score > s.highScore) {
              s.highScore = s.score;
              localStorage.setItem("dashrunner_highscore", String(s.highScore));
            }
          }
        }
      }
    }
  }

  return s;
}
