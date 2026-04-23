import {
  CANVAS_WIDTH,
  COIN_SIZE,
  COLORS,
  DOUBLE_JUMP_FORCE,
  GRAVITY,
  GROUND_Y,
  JUMP_FORCE,
  LEVEL_SCORE_THRESHOLDS,
  LEVEL_THEMES,
  PLAYER_SIZE,
  SCROLL_SPEED_INCREASE,
  SCROLL_SPEED_INITIAL,
  SCROLL_SPEED_MAX,
  GameState,
  Obstacle,
  BgElement,
  Laser,
  Star,
} from "./constants";

let coinIdCounter = 0;
let powerupIdCounter = 0;
let laserIdCounter = 0;

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeBgElements(level: number): BgElement[] {
  const els: BgElement[] = [];
  const counts = [6, 8, 5, 7, 6];
  const n = counts[Math.min(level - 1, 4)];
  for (let i = 0; i < n; i++) {
    els.push({
      x: Math.random() * CANVAS_WIDTH,
      y: 40 + Math.random() * (GROUND_Y - 120),
      w: 20 + Math.random() * 60,
      h: 20 + Math.random() * 80,
      speed: 0.4 + Math.random() * 1.2,
      variant: Math.floor(Math.random() * 3),
      phase: Math.random() * Math.PI * 2,
    });
  }
  return els;
}

function makeStars(): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * (GROUND_Y - 60),
      size: Math.random() * 2 + 0.4,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.02 + Math.random() * 0.04,
    });
  }
  return stars;
}

export function makeInitialState(highScore: number): GameState {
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
    stars: makeStars(),
    bgElements: makeBgElements(1),
    scrollSpeed: SCROLL_SPEED_INITIAL,
    distance: 0,
    frame: 0,
    combo: 0,
    highScore,
    level: 1,
    shakeTimer: 0,
    invincibleTimer: 0,
    backgroundOffset: 0,
    levelUpTimer: 0,
    lightningTimer: 0,
    lightningX: 0,
    lasers: [],
    lavaFloorX: 0,
  };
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

function spawnLevelUpParticles(state: GameState): void {
  const theme = LEVEL_THEMES[Math.min(state.level - 1, 4)];
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * CANVAS_WIDTH;
    const y = Math.random() * (GROUND_Y - 60);
    spawnParticles(state, x, y, 1, theme.particleColors);
  }
}

function spawnObstacle(state: GameState): void {
  const level = state.level;
  const roll = Math.random();
  let newObs: Obstacle | null = null;

  if (level === 1) {
    if (roll < 0.50) {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 36, h: 36, type: "spike" };
    } else {
      const pw = randInt(80, 140);
      const platformY = GROUND_Y - randInt(90, 140);
      newObs = { x: CANVAS_WIDTH + 60, y: platformY, w: pw, h: 20, type: "platform" };
      coinItems_addAbovePlatform(state, CANVAS_WIDTH + 60, platformY, pw);
    }
  } else if (level === 2) {
    if (roll < 0.30) {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 36, h: 36, type: "spike" };
    } else if (roll < 0.55) {
      const count = randInt(2, 3);
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 36 * count + 8 * (count - 1), h: 36, type: "spike_group" };
    } else if (roll < 0.75) {
      const pw = randInt(70, 140);
      const platformY = GROUND_Y - randInt(90, 150);
      newObs = { x: CANVAS_WIDTH + 60, y: platformY, w: pw, h: 20, type: "platform" };
      coinItems_addAbovePlatform(state, CANVAS_WIDTH + 60, platformY, pw);
    } else {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 80, h: 36, type: "double_spike" };
    }
  } else if (level === 3) {
    if (roll < 0.20) {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 36, h: 36, type: "spike" };
    } else if (roll < 0.40) {
      const count = randInt(2, 4);
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 36 * count + 8 * (count - 1), h: 36, type: "spike_group" };
    } else if (roll < 0.55) {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 70, w: 36, h: 70, type: "high_spike" };
    } else if (roll < 0.70) {
      const pw = randInt(60, 120);
      const platformY = GROUND_Y - randInt(100, 160);
      newObs = { x: CANVAS_WIDTH + 60, y: platformY, w: pw, h: 20, type: "platform" };
      coinItems_addAbovePlatform(state, CANVAS_WIDTH + 60, platformY, pw);
    } else {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 80, h: 36, type: "double_spike" };
    }
  } else if (level === 4) {
    if (roll < 0.15) {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 36, h: 36, type: "spike" };
    } else if (roll < 0.35) {
      const count = randInt(3, 4);
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 36 * count + 8 * (count - 1), h: 36, type: "spike_group" };
    } else if (roll < 0.50) {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 80, w: 36, h: 80, type: "high_spike" };
    } else if (roll < 0.62) {
      const pw = randInt(60, 110);
      const platformY = GROUND_Y - randInt(100, 170);
      newObs = { x: CANVAS_WIDTH + 60, y: platformY, w: pw, h: 20, type: "platform" };
      coinItems_addAbovePlatform(state, CANVAS_WIDTH + 60, platformY, pw);
    } else if (roll < 0.78) {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 116, h: 36, type: "triple_spike" };
    } else {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 90, w: 36, h: 90, type: "stacked" };
    }
  } else {
    if (roll < 0.10) {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 36, h: 36, type: "spike" };
    } else if (roll < 0.30) {
      const count = randInt(3, 5);
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 36 * count + 8 * (count - 1), h: 36, type: "spike_group" };
    } else if (roll < 0.48) {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 90, w: 36, h: 90, type: "high_spike" };
    } else if (roll < 0.60) {
      const pw = randInt(60, 100);
      const platformY = GROUND_Y - randInt(110, 180);
      newObs = { x: CANVAS_WIDTH + 60, y: platformY, w: pw, h: 20, type: "platform" };
      coinItems_addAbovePlatform(state, CANVAS_WIDTH + 60, platformY, pw);
    } else if (roll < 0.75) {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 36, w: 116, h: 36, type: "triple_spike" };
    } else {
      newObs = { x: CANVAS_WIDTH + 60, y: GROUND_Y - 100, w: 36, h: 100, type: "stacked" };
    }
  }

  if (newObs) {
    const last = state.obstacles[state.obstacles.length - 1];
    const minGap = Math.max(30, 80 - level * 10);
    if (!last || last.x < CANVAS_WIDTH - minGap) {
      state.obstacles.push(newObs);
    }
  }
}

function seedLavaFloor(s: GameState): void {
  let edge = 0;
  while (edge < CANVAS_WIDTH + 500) {
    const platW = 150 + randInt(0, 100);
    s.obstacles.push({ x: edge, y: GROUND_Y - 20, w: platW, h: 20, type: "lava_platform" });
    edge += platW + 65 + randInt(0, 70);
  }
  s.lavaFloorX = edge;
}

function spawnLavaFloor(s: GameState): void {
  const floorPlats = s.obstacles.filter(o => o.type === "lava_platform");
  const rightEdge = floorPlats.length > 0
    ? Math.max(...floorPlats.map(o => o.x + o.w))
    : s.lavaFloorX;

  if (rightEdge >= CANVAS_WIDTH + 450) return;

  let edge = rightEdge;
  while (edge < CANVAS_WIDTH + 500) {
    const gap = 65 + randInt(0, 80);
    const platW = 130 + randInt(0, 110);
    edge += gap;
    s.obstacles.push({ x: edge, y: GROUND_Y - 20, w: platW, h: 20, type: "lava_platform" });

    if (Math.random() < 0.4) {
      const elevY = GROUND_Y - 110 - randInt(0, 55);
      const elevW = 70 + randInt(0, 50);
      s.obstacles.push({ x: edge + randInt(10, platW - elevW - 10), y: elevY, w: elevW, h: 20, type: "platform" });
      coinItems_addAbovePlatform(s, edge + 10, elevY, elevW);
    }
    if (Math.random() < 0.3) {
      const spikeX = edge + randInt(10, Math.max(11, platW - 44));
      s.obstacles.push({ x: spikeX, y: GROUND_Y - 56, w: 36, h: 36, type: "spike" });
    }
    edge += platW;
  }
  s.lavaFloorX = edge;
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

function spawnLaser(state: GameState): void {
  laserIdCounter++;
  const type: "floor" | "mid" = Math.random() < 0.55 ? "floor" : "mid";
  const y = type === "floor"
    ? GROUND_Y - 18          // sweeps through standing player — must jump
    : GROUND_Y - 120;        // sweeps through jumping player — must stay grounded
  state.lasers.push({
    id: laserIdCounter,
    y,
    type,
    state: "warning",
    warningFrames: 70,
    firingFrames: 45,
  });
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
    const theme = LEVEL_THEMES[Math.min(state.level - 1, 4)];
    spawnParticles(state, state.playerX + PLAYER_SIZE / 2, state.playerY + PLAYER_SIZE, 6, [...theme.particleColors, COLORS.player]);
  }
}

export function tick(state: GameState): GameState {
  if (!state.running || state.dead) return state;

  const s = { ...state };
  s.frame++;
  s.distance++;
  s.backgroundOffset = (s.backgroundOffset + s.scrollSpeed * 0.3) % CANVAS_WIDTH;

  if (s.shakeTimer > 0) s.shakeTimer--;
  if (s.invincibleTimer > 0) s.invincibleTimer--;
  if (s.levelUpTimer > 0) s.levelUpTimer--;
  if (s.lightningTimer > 0) s.lightningTimer--;
  if (s.hasShield && s.shieldTimer > 0) {
    s.shieldTimer--;
    if (s.shieldTimer === 0) s.hasShield = false;
  }

  const theme = LEVEL_THEMES[Math.min(s.level - 1, 4)];

  s.score += Math.ceil(s.scrollSpeed * 0.5);
  s.scrollSpeed = Math.min(SCROLL_SPEED_MAX, SCROLL_SPEED_INITIAL + s.distance * SCROLL_SPEED_INCREASE);

  if (s.level < 5 && s.score >= LEVEL_SCORE_THRESHOLDS[s.level]) {
    s.level = s.level + 1;
    s.levelUpTimer = 120;
    s.bgElements = makeBgElements(s.level);
    s.stars = makeStars();
    spawnLevelUpParticles(s);
    if (s.level === 3) {
      s.obstacles = s.obstacles.filter(o => o.type === "platform");
      seedLavaFloor(s);
    }
  }

  if (s.level === 5 && s.frame % 180 === 0) {
    s.lightningTimer = 12;
    s.lightningX = 100 + Math.random() * (CANVAS_WIDTH - 200);
  }

  s.playerVY += GRAVITY;
  s.playerY += s.playerVY;

  const groundLimit = GROUND_Y - PLAYER_SIZE;
  if (s.playerY >= groundLimit) {
    if (s.level === 3 && s.levelUpTimer === 0 && s.invincibleTimer === 0) {
      // Fell into lava — lose a life and respawn above the gap
      if (s.hasShield) {
        s.hasShield = false;
        s.shieldTimer = 0;
        s.invincibleTimer = 120;
        s.shakeTimer = 12;
      } else {
        s.lives = Math.max(0, s.lives - 1);
        s.combo = 0;
        s.shakeTimer = 25;
        spawnParticles(s, s.playerX + PLAYER_SIZE / 2, groundLimit, 18, ["#ff4500", "#ff6600", "#ffb347", "#fff"]);
        if (s.lives <= 0) {
          s.dead = true;
        }
        s.invincibleTimer = 150;
      }
      // Respawn safely above lava — player falls down and lands on the next platform
      s.playerY = GROUND_Y - 160 - PLAYER_SIZE;
      s.playerVY = 2;
      s.jumpsLeft = 2;
      s.onGround = false;
    } else {
      s.playerY = groundLimit;
      s.playerVY = 0;
      s.onGround = true;
      s.jumpsLeft = 2;
    }
  } else {
    s.onGround = false;
  }

  s.stars = s.stars.map(star => ({
    ...star,
    twinkle: star.twinkle + star.twinkleSpeed,
  }));

  s.bgElements = s.bgElements.map(el => {
    let nx = el.x - el.speed * (s.scrollSpeed * 0.18);
    if (nx + el.w < 0) nx = CANVAS_WIDTH + el.w;
    return { ...el, x: nx, phase: el.phase + 0.02 };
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
      life: p.life - 0.032,
      size: p.size * 0.97,
    }))
    .filter(p => p.life > 0 && p.size > 0.5);

  if (s.level === 3) {
    spawnLavaFloor(s);
  } else {
    const obstacleInterval = Math.max(35, 95 - s.level * 10);
    if (s.frame % obstacleInterval === 0) {
      spawnObstacle(s);
    }
  }

  const coinInterval = Math.max(65, 120 - s.level * 6);
  if (s.frame % coinInterval === 0 && Math.random() < 0.45) {
    spawnCoinRow(s);
  }

  const powerupInterval = Math.max(200, 350 - s.level * 20);
  if (s.frame % powerupInterval === 0 && Math.random() < 0.35) {
    spawnPowerup(s);
  }

  if (s.level === 5) {
    if (s.frame % 220 === 0 && s.lasers.length < 2) {
      spawnLaser(s);
    }
    s.lasers = s.lasers
      .map(laser => {
        if (laser.state === "warning") {
          const wf = laser.warningFrames - 1;
          if (wf <= 0) return { ...laser, state: "firing" as const, warningFrames: 0 };
          return { ...laser, warningFrames: wf };
        } else {
          return { ...laser, firingFrames: laser.firingFrames - 1 };
        }
      })
      .filter(laser => !(laser.state === "firing" && laser.firingFrames <= 0));
  } else {
    s.lasers = [];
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
    if (obs.type === "platform" || obs.type === "lava_platform") {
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
          spawnParticles(s, px + PLAYER_SIZE / 2, py + PLAYER_SIZE / 2, 22, theme.particleColors);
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

  if (!s.dead && s.invincibleTimer === 0) {
    for (const laser of s.lasers) {
      if (laser.state !== "firing") continue;
      const BEAM_HALF = 10;
      const beamTop = laser.y - BEAM_HALF;
      const beamBot = laser.y + BEAM_HALF;
      const playerTop = py;
      const playerBot = py + PLAYER_SIZE;
      if (playerTop < beamBot && playerBot > beamTop) {
        if (s.hasShield) {
          s.hasShield = false;
          s.shieldTimer = 0;
          s.invincibleTimer = 90;
          s.shakeTimer = 15;
          spawnParticles(s, px + PLAYER_SIZE / 2, py + PLAYER_SIZE / 2, 16, [COLORS.shieldGlow, COLORS.shield, "#fff"]);
        } else {
          s.lives--;
          s.combo = 0;
          s.shakeTimer = 25;
          s.invincibleTimer = 90;
          spawnParticles(s, px + PLAYER_SIZE / 2, py + PLAYER_SIZE / 2, 28, ["#facc15", "#fef08a", "#fff", "#f59e0b"]);
          if (s.lives <= 0) {
            s.dead = true;
            s.running = false;
            if (s.score > s.highScore) {
              s.highScore = s.score;
              localStorage.setItem("dashrunner_highscore", String(s.highScore));
            }
          }
        }
        break;
      }
    }
  }

  return s;
}
