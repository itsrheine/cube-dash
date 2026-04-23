import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COIN_SIZE,
  COLORS,
  GROUND_Y,
  LEVEL_SCORE_THRESHOLDS,
  LEVEL_THEMES,
  LevelTheme,
  PLAYER_SIZE,
  GameState,
  BgElement,
} from "./constants";

export function drawGame(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.save();

  if (state.shakeTimer > 0) {
    const amt = Math.min(state.shakeTimer * 0.6, 8);
    ctx.translate((Math.random() - 0.5) * amt, (Math.random() - 0.5) * amt);
  }

  const theme = LEVEL_THEMES[Math.min(state.level - 1, 4)];

  drawBackground(ctx, state, theme);
  drawBgElements(ctx, state, theme);
  drawStars(ctx, state, theme);
  if (state.level === 5 && state.lightningTimer > 0) drawLightning(ctx, state);
  drawGround(ctx, state, theme);
  drawLasers(ctx, state);
  drawObstacles(ctx, state, theme);
  drawCoins(ctx, state);
  drawPowerups(ctx, state);
  drawParticles(ctx, state);
  drawPlayer(ctx, state, theme);
  drawHUD(ctx, state, theme);

  ctx.restore();

  if (state.levelUpTimer > 0) drawLevelUpFlash(ctx, state, theme);
  if (!state.running && !state.dead) drawStartScreen(ctx, state);
  else if (state.dead) drawGameOverScreen(ctx, state);
}

function lerpColor(c1: string, c2: string, t: number): string {
  const parse = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return [r, g, b];
  };
  const [r1, g1, b1] = parse(c1);
  const [r2, g2, b2] = parse(c2);
  return `rgb(${Math.round(r1 + (r2 - r1) * t)},${Math.round(g1 + (g2 - g1) * t)},${Math.round(b1 + (b2 - b1) * t)})`;
}

function drawBackground(ctx: CanvasRenderingContext2D, state: GameState, theme: LevelTheme): void {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, theme.skyTop);
  grad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = theme.ambientColor;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function drawBgElements(ctx: CanvasRenderingContext2D, state: GameState, theme: LevelTheme): void {
  const level = state.level;
  for (const el of state.bgElements) {
    ctx.save();
    ctx.globalAlpha = 0.18 + 0.07 * Math.sin(el.phase);

    if (level === 1) {
      drawSpaceElement(ctx, el, theme);
    } else if (level === 2) {
      drawCityElement(ctx, el, theme);
    } else if (level === 3) {
      drawVolcanoElement(ctx, el, theme);
    } else if (level === 4) {
      drawCrystalElement(ctx, el, theme);
    } else {
      drawStormElement(ctx, el, theme);
    }

    ctx.restore();
  }
}

function drawSpaceElement(ctx: CanvasRenderingContext2D, el: BgElement, theme: LevelTheme): void {
  if (el.variant === 0) {
    ctx.strokeStyle = theme.bgElementColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(el.x, el.y, el.w / 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = theme.bgElementColor;
    ctx.beginPath();
    ctx.arc(el.x, el.y, el.w / 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (el.variant === 1) {
    const grd = ctx.createRadialGradient(el.x, el.y, 0, el.x, el.y, el.w * 0.6);
    grd.addColorStop(0, theme.bgElementColor.replace("0.18", "0.5"));
    grd.addColorStop(1, "transparent");
    ctx.fillStyle = grd;
    ctx.fillRect(el.x - el.w, el.y - el.w * 0.4, el.w * 2, el.w * 0.8);
  } else {
    ctx.fillStyle = theme.bgElementColor;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(el.x + i * 8, el.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCityElement(ctx: CanvasRenderingContext2D, el: BgElement, theme: LevelTheme): void {
  ctx.fillStyle = theme.bgElementColor;
  ctx.fillRect(el.x, el.y, el.w, el.h);
  ctx.fillStyle = theme.bgElementColor.replace("0.15", "0.4");
  for (let row = 0; row < el.h / 14; row++) {
    for (let col = 0; col < el.w / 10; col++) {
      if (Math.sin(el.phase + row * 1.3 + col * 0.7) > 0.3) {
        ctx.fillRect(el.x + col * 10 + 2, el.y + row * 14 + 2, 5, 8);
      }
    }
  }
}

function drawVolcanoElement(ctx: CanvasRenderingContext2D, el: BgElement, theme: LevelTheme): void {
  if (el.variant === 0) {
    ctx.fillStyle = theme.bgElementColor;
    ctx.beginPath();
    ctx.moveTo(el.x, el.y + el.h);
    ctx.lineTo(el.x + el.w / 2, el.y);
    ctx.lineTo(el.x + el.w, el.y + el.h);
    ctx.fill();
    const glowGrad = ctx.createRadialGradient(el.x + el.w / 2, el.y, 2, el.x + el.w / 2, el.y, 30);
    glowGrad.addColorStop(0, "rgba(255,100,0,0.6)");
    glowGrad.addColorStop(1, "transparent");
    ctx.globalAlpha = 0.3 + 0.15 * Math.abs(Math.sin(el.phase * 2));
    ctx.fillStyle = glowGrad;
    ctx.fillRect(el.x + el.w / 2 - 30, el.y - 30, 60, 40);
  } else {
    ctx.fillStyle = theme.bgElementColor;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(el.x + i * 12, el.y + Math.sin(el.phase + i) * 5, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCrystalElement(ctx: CanvasRenderingContext2D, el: BgElement, theme: LevelTheme): void {
  ctx.fillStyle = theme.bgElementColor;
  const cx = el.x + el.w / 2;
  ctx.beginPath();
  ctx.moveTo(cx, el.y);
  ctx.lineTo(cx + el.w * 0.4, el.y + el.h * 0.4);
  ctx.lineTo(cx + el.w * 0.25, el.y + el.h);
  ctx.lineTo(cx - el.w * 0.25, el.y + el.h);
  ctx.lineTo(cx - el.w * 0.4, el.y + el.h * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = theme.platformTop;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.4 + 0.2 * Math.sin(el.phase * 2);
  ctx.stroke();
}

function drawStormElement(ctx: CanvasRenderingContext2D, el: BgElement, theme: LevelTheme): void {
  if (el.variant === 0) {
    ctx.strokeStyle = theme.bgElementColor;
    ctx.lineWidth = el.w * 0.15;
    ctx.beginPath();
    ctx.moveTo(el.x, el.y);
    ctx.lineTo(el.x + el.w * 0.4, el.y + el.h * 0.4);
    ctx.lineTo(el.x + el.w * 0.2, el.y + el.h * 0.5);
    ctx.lineTo(el.x + el.w * 0.6, el.y + el.h);
    ctx.stroke();
  } else {
    ctx.fillStyle = theme.bgElementColor;
    ctx.beginPath();
    ctx.arc(el.x, el.y, el.w * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(el.x + el.w * 0.5, el.y + 6, el.w * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(el.x - el.w * 0.2, el.y + 8, el.w * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStars(ctx: CanvasRenderingContext2D, state: GameState, theme: LevelTheme): void {
  for (const star of state.stars) {
    const bright = 0.5 + 0.5 * Math.sin(star.twinkle);
    ctx.save();
    ctx.globalAlpha = 0.25 + bright * 0.65;
    ctx.fillStyle = COLORS.star;
    ctx.shadowColor = theme.uiAccent;
    ctx.shadowBlur = star.size > 1.5 ? 4 : 0;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawLightning(ctx: CanvasRenderingContext2D, state: GameState): void {
  const alpha = state.lightningTimer / 12;
  ctx.save();
  ctx.globalAlpha = alpha * 0.85;
  ctx.fillStyle = "rgba(250,204,21,0.08)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "#fef08a";
  ctx.lineWidth = 2;
  ctx.shadowColor = "#facc15";
  ctx.shadowBlur = 14;
  let lx = state.lightningX;
  let ly = 0;
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  while (ly < GROUND_Y - 20) {
    lx += (Math.random() - 0.5) * 30;
    ly += 25 + Math.random() * 20;
    ctx.lineTo(lx, ly);
  }
  ctx.stroke();
  ctx.restore();
}

function drawLasers(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const laser of state.lasers) {
    ctx.save();

    if (laser.state === "warning") {
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(laser.warningFrames * 0.25));

      ctx.globalAlpha = 0.2 + pulse * 0.5;
      ctx.strokeStyle = laser.type === "floor" ? "#facc15" : "#a78bfa";
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 8]);
      ctx.lineDashOffset = -state.frame * 2;
      ctx.shadowColor = laser.type === "floor" ? "#facc15" : "#a78bfa";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, laser.y);
      ctx.lineTo(CANVAS_WIDTH, laser.y);
      ctx.stroke();
      ctx.setLineDash([]);

      const label = laser.type === "floor" ? "JUMP!" : "STAY LOW!";
      const labelColor = laser.type === "floor" ? "#facc15" : "#c084fc";
      ctx.globalAlpha = pulse;
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.beginPath();
      ctx.roundRect(CANVAS_WIDTH / 2 - 48, laser.y - 26, 96, 22, 6);
      ctx.fill();
      ctx.fillStyle = labelColor;
      ctx.font = "bold 13px 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = labelColor;
      ctx.shadowBlur = 8;
      ctx.fillText(label, CANVAS_WIDTH / 2, laser.y - 15);

      const barW = 100;
      const barFill = (1 - laser.warningFrames / 70) * barW;
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.roundRect(CANVAS_WIDTH / 2 - barW / 2, laser.y + 8, barW, 5, 2);
      ctx.fill();
      ctx.fillStyle = labelColor;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.roundRect(CANVAS_WIDTH / 2 - barW / 2, laser.y + 8, barFill, 5, 2);
      ctx.fill();

      const emitterW = 18;
      const emitterH = 22;
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = "rgba(20,20,40,0.95)";
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.roundRect(CANVAS_WIDTH - emitterW, laser.y - emitterH / 2, emitterW, emitterH, 4);
      ctx.fill();
      ctx.strokeStyle = labelColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();

    } else {
      const intense = 0.85 + 0.15 * Math.sin(state.frame * 0.8);

      ctx.globalAlpha = intense;
      const beamGrad = ctx.createLinearGradient(0, laser.y - 10, 0, laser.y + 10);
      beamGrad.addColorStop(0, "rgba(255,255,200,0)");
      beamGrad.addColorStop(0.3, laser.type === "floor" ? "rgba(255,230,0,0.9)" : "rgba(180,100,255,0.9)");
      beamGrad.addColorStop(0.5, laser.type === "floor" ? "#fffde7" : "#f0e6ff");
      beamGrad.addColorStop(0.7, laser.type === "floor" ? "rgba(255,230,0,0.9)" : "rgba(180,100,255,0.9)");
      beamGrad.addColorStop(1, "rgba(255,255,200,0)");

      ctx.shadowColor = laser.type === "floor" ? "#facc15" : "#a855f7";
      ctx.shadowBlur = 28;
      ctx.fillStyle = beamGrad;
      ctx.fillRect(0, laser.y - 10, CANVAS_WIDTH, 20);

      ctx.shadowBlur = 50;
      ctx.strokeStyle = laser.type === "floor" ? "#fff9c4" : "#ede9fe";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, laser.y);
      ctx.lineTo(CANVAS_WIDTH, laser.y);
      ctx.stroke();

      const emitterW = 22;
      const emitterH = 28;
      const emitterGrad = ctx.createRadialGradient(
        CANVAS_WIDTH - emitterW / 2, laser.y, 2,
        CANVAS_WIDTH - emitterW / 2, laser.y, emitterH
      );
      emitterGrad.addColorStop(0, laser.type === "floor" ? "#fffde7" : "#f5f3ff");
      emitterGrad.addColorStop(1, laser.type === "floor" ? "#ca8a04" : "#7c3aed");
      ctx.fillStyle = emitterGrad;
      ctx.shadowBlur = 20;
      ctx.shadowColor = laser.type === "floor" ? "#facc15" : "#a855f7";
      ctx.beginPath();
      ctx.roundRect(CANVAS_WIDTH - emitterW, laser.y - emitterH / 2, emitterW, emitterH, 4);
      ctx.fill();

      const flickerAlpha = 0.06 + 0.04 * Math.sin(state.frame * 3);
      ctx.globalAlpha = flickerAlpha;
      ctx.fillStyle = laser.type === "floor" ? "#facc15" : "#a855f7";
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    ctx.restore();
  }
}

function drawLava(ctx: CanvasRenderingContext2D, state: GameState): void {
  const f = state.frame;
  const groundH = CANVAS_HEIGHT - GROUND_Y;

  ctx.save();

  // Dark molten rock base
  ctx.fillStyle = "#1a0400";
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, groundH);

  // Flowing lava rivers — horizontal bands moving left
  const riverCount = 4;
  const riverH = 10;
  for (let r = 0; r < riverCount; r++) {
    const ry = GROUND_Y + 14 + r * 18;
    const shift = ((f * (1.2 + r * 0.4) + r * 80) % CANVAS_WIDTH);
    const riverGrad = ctx.createLinearGradient(0, ry, CANVAS_WIDTH, ry);
    riverGrad.addColorStop(0, "rgba(255,80,0,0)");
    riverGrad.addColorStop(0.15, r % 2 === 0 ? "rgba(255,140,0,0.85)" : "rgba(255,60,0,0.75)");
    riverGrad.addColorStop(0.5, r % 2 === 0 ? "rgba(255,200,50,0.95)" : "rgba(255,100,0,0.9)");
    riverGrad.addColorStop(0.85, r % 2 === 0 ? "rgba(255,140,0,0.85)" : "rgba(255,60,0,0.75)");
    riverGrad.addColorStop(1, "rgba(255,80,0,0)");
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = riverGrad;
    // draw two copies for seamless scroll
    ctx.fillRect(-shift, ry, CANVAS_WIDTH, riverH);
    ctx.fillRect(CANVAS_WIDTH - shift, ry, CANVAS_WIDTH, riverH);
    ctx.restore();
  }

  // Animated surface wave — undulates at the very top
  const waveAmp = 3;
  const waveFreq = 0.018;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= CANVAS_WIDTH; x += 4) {
    const wave = Math.sin(x * waveFreq + f * 0.07) * waveAmp
                + Math.sin(x * waveFreq * 2.3 - f * 0.04) * (waveAmp * 0.4);
    ctx.lineTo(x, GROUND_Y + wave);
  }
  ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.lineTo(0, CANVAS_HEIGHT);
  ctx.closePath();
  const surfaceGrad = ctx.createLinearGradient(0, GROUND_Y - 2, 0, GROUND_Y + 20);
  surfaceGrad.addColorStop(0, "#ff8c00");
  surfaceGrad.addColorStop(0.4, "#ff4500");
  surfaceGrad.addColorStop(1, "#7f1200");
  ctx.fillStyle = surfaceGrad;
  ctx.fill();
  ctx.restore();

  // Lava glow rising from surface
  const glowGrad = ctx.createLinearGradient(0, GROUND_Y - 18, 0, GROUND_Y + 6);
  glowGrad.addColorStop(0, "rgba(255,80,0,0)");
  glowGrad.addColorStop(0.5, "rgba(255,120,0,0.22)");
  glowGrad.addColorStop(1, "rgba(255,160,0,0.55)");
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, GROUND_Y - 18, CANVAS_WIDTH, 24);

  // Bubbles — deterministic from frame so they animate smoothly
  const bubbleSeeds = [0.13, 0.27, 0.41, 0.55, 0.68, 0.79, 0.91];
  for (let i = 0; i < bubbleSeeds.length; i++) {
    const bx = (bubbleSeeds[i] * CANVAS_WIDTH + f * (0.6 + i * 0.2)) % CANVAS_WIDTH;
    const lifeCycle = (f * 0.04 + i * 1.3) % 1;
    if (lifeCycle > 0.75) continue; // hidden between pops
    const bRadius = 2 + lifeCycle * 5;
    const by = GROUND_Y + 4 + lifeCycle * 6;
    const alpha = lifeCycle < 0.5 ? lifeCycle * 2 : 1 - (lifeCycle - 0.5) * 4;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha) * 0.9;
    ctx.beginPath();
    ctx.arc(bx, by, bRadius, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 === 0 ? "#ffb347" : "#ff6600";
    ctx.lineWidth = 1.5;
    ctx.shadowColor = "#ff6600";
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.restore();
  }

  // Bright edge line at the top of the lava surface
  ctx.save();
  ctx.strokeStyle = "#ffd700";
  ctx.lineWidth = 1.5;
  ctx.shadowColor = "#ffb300";
  ctx.shadowBlur = 12;
  ctx.globalAlpha = 0.6 + 0.4 * Math.abs(Math.sin(f * 0.05));
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawGround(ctx: CanvasRenderingContext2D, state: GameState, theme: LevelTheme): void {
  if (state.level === 3) {
    drawLava(ctx, state);
    return;
  }

  ctx.fillStyle = theme.groundFill;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);

  const topGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 8);
  topGrad.addColorStop(0, theme.groundTopGlow);
  topGrad.addColorStop(1, "transparent");
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 8);

  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = theme.groundTopGlow;
  const tileW = 60;
  const offset = state.backgroundOffset % tileW;
  for (let x = -offset; x < CANVAS_WIDTH; x += tileW) {
    ctx.fillRect(x, GROUND_Y + 10, 2, CANVAS_HEIGHT - GROUND_Y);
  }
  ctx.restore();
}

function drawSpikePoly(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, theme: LevelTheme, count?: number): void {
  const n = count ?? Math.round(w / 36);
  const sw = w / n;
  for (let i = 0; i < n; i++) {
    const sx = x + i * sw;
    ctx.save();
    ctx.shadowColor = theme.spikeColor;
    ctx.shadowBlur = 10;
    ctx.fillStyle = theme.spikeColor;
    ctx.beginPath();
    ctx.moveTo(sx, y + h);
    ctx.lineTo(sx + sw * 0.5, y);
    ctx.lineTo(sx + sw, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = theme.spikeOutline;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

function drawStackedSpike(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, theme: LevelTheme): void {
  ctx.save();
  ctx.fillStyle = theme.spikeColor;
  ctx.shadowColor = theme.spikeColor;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = theme.spikeOutline;
  ctx.lineWidth = 2;
  ctx.stroke();
  const secondY = y + h * 0.5;
  ctx.fillStyle = theme.spikeColor;
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + h);
  ctx.lineTo(x + w / 2 - 4, secondY);
  ctx.lineTo(x + w - 4, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLavaPlatformBlock(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, frame: number): void {
  ctx.save();

  // Basalt rock body
  const rockGrad = ctx.createLinearGradient(x, y, x, y + h);
  rockGrad.addColorStop(0, "#3d1a00");
  rockGrad.addColorStop(0.4, "#2a1000");
  rockGrad.addColorStop(1, "#1a0600");
  ctx.fillStyle = rockGrad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 3);
  ctx.fill();

  // Glowing lava cracks (deterministic per platform x position)
  const crackCount = Math.max(1, Math.floor(w / 55));
  for (let i = 0; i < crackCount; i++) {
    const cx = x + 20 + (i * (w - 40)) / Math.max(1, crackCount - 1);
    const pulse = 0.6 + 0.4 * Math.abs(Math.sin(frame * 0.04 + i * 1.7));
    ctx.save();
    ctx.globalAlpha = pulse * 0.85;
    ctx.strokeStyle = "#ff6600";
    ctx.shadowColor = "#ff4500";
    ctx.shadowBlur = 8;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, y + 2);
    ctx.lineTo(cx - 3, y + h * 0.5);
    ctx.lineTo(cx + 2, y + h - 2);
    ctx.stroke();
    ctx.restore();
  }

  // Hot top edge glow
  const edgePulse = 0.7 + 0.3 * Math.abs(Math.sin(frame * 0.05));
  ctx.globalAlpha = edgePulse;
  ctx.shadowColor = "#ff6600";
  ctx.shadowBlur = 14;
  ctx.strokeStyle = "#ff8c00";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 1);
  ctx.lineTo(x + w - 3, y + 1);
  ctx.stroke();

  // Lava seeping from bottom into the lava pool
  const seepGrad = ctx.createLinearGradient(x, y + h - 4, x, y + h + 6);
  seepGrad.addColorStop(0, "rgba(255,80,0,0.6)");
  seepGrad.addColorStop(1, "rgba(255,80,0,0)");
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = seepGrad;
  ctx.fillRect(x + 4, y + h - 3, w - 8, 8);

  ctx.restore();
}

function drawPlatformBlock(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, theme: LevelTheme): void {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, theme.platformGrad1);
  grad.addColorStop(1, theme.platformGrad2);
  ctx.fillStyle = grad;
  ctx.save();
  ctx.shadowColor = theme.platformTop;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = theme.platformTop;
  ctx.fillRect(x, y, w, 4);

  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = "#fff";
  ctx.fillRect(x + 6, y + 6, Math.min(24, w - 12), 4);
  ctx.restore();

  ctx.strokeStyle = theme.platformGrad1;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.stroke();
}

function drawObstacles(ctx: CanvasRenderingContext2D, state: GameState, theme: LevelTheme): void {
  for (const obs of state.obstacles) {
    if (obs.type === "spike") {
      drawSpikePoly(ctx, obs.x, obs.y, obs.w, obs.h, theme, 1);
    } else if (obs.type === "spike_group") {
      const count = Math.round(obs.w / (36 + 8));
      drawSpikePoly(ctx, obs.x, obs.y, obs.w, obs.h, theme, count);
    } else if (obs.type === "double_spike") {
      drawSpikePoly(ctx, obs.x, obs.y, obs.w, obs.h, theme, 2);
    } else if (obs.type === "triple_spike") {
      drawSpikePoly(ctx, obs.x, obs.y, obs.w, obs.h, theme, 3);
    } else if (obs.type === "high_spike") {
      drawSpikePoly(ctx, obs.x, obs.y, obs.w, obs.h, theme, 1);
    } else if (obs.type === "stacked") {
      drawStackedSpike(ctx, obs.x, obs.y, 36, obs.h, theme);
    } else if (obs.type === "platform") {
      drawPlatformBlock(ctx, obs.x, obs.y, obs.w, obs.h, theme);
    } else if (obs.type === "lava_platform") {
      drawLavaPlatformBlock(ctx, obs.x, obs.y, obs.w, obs.h, state.frame);
    }
  }
}

function drawCoins(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const coin of state.coinItems) {
    if (coin.collected) continue;
    const fy = coin.y + Math.sin(coin.floatOffset) * 4;
    ctx.save();
    ctx.shadowColor = COLORS.coin;
    ctx.shadowBlur = 10;
    ctx.fillStyle = COLORS.coin;
    ctx.beginPath();
    ctx.arc(coin.x, fy, COIN_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.coinShine;
    ctx.beginPath();
    ctx.arc(coin.x - 3, fy - 3, COIN_SIZE / 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(coin.x, fy, COIN_SIZE / 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawPowerups(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const pu of state.powerups) {
    if (pu.collected) continue;
    ctx.save();
    if (pu.type === "heart") {
      ctx.shadowColor = COLORS.heartFull;
      ctx.shadowBlur = 14;
      drawHeart(ctx, pu.x, pu.y, 28, 28);
    } else if (pu.type === "shield") {
      ctx.shadowColor = COLORS.shieldGlow;
      ctx.shadowBlur = 14;
      const grd = ctx.createRadialGradient(pu.x + 14, pu.y + 14, 2, pu.x + 14, pu.y + 14, 14);
      grd.addColorStop(0, COLORS.shieldGlow);
      grd.addColorStop(1, COLORS.shield);
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(pu.x + 14, pu.y + 14, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("S", pu.x + 14, pu.y + 14);
    }
    ctx.restore();
  }
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.fillStyle = COLORS.heartFull;
  ctx.beginPath();
  ctx.moveTo(cx, cy + h * 0.3);
  ctx.bezierCurveTo(cx, cy + h * 0.15, cx - w * 0.5, cy - h * 0.05, cx - w * 0.25, cy - h * 0.25);
  ctx.bezierCurveTo(cx - w * 0.05, cy - h * 0.4, cx, cy - h * 0.25, cx, cy - h * 0.1);
  ctx.bezierCurveTo(cx, cy - h * 0.25, cx + w * 0.05, cy - h * 0.4, cx + w * 0.25, cy - h * 0.25);
  ctx.bezierCurveTo(cx + w * 0.5, cy - h * 0.05, cx, cy + h * 0.15, cx, cy + h * 0.3);
  ctx.closePath();
  ctx.fill();
}

function drawParticles(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPlayer(ctx: CanvasRenderingContext2D, state: GameState, theme: LevelTheme): void {
  const x = state.playerX;
  const y = state.playerY;
  const frame = state.frame;

  if (state.hasShield) {
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.1 * Math.sin(frame * 0.15);
    ctx.strokeStyle = COLORS.shieldGlow;
    ctx.lineWidth = 3;
    ctx.shadowColor = COLORS.shieldGlow;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(x + PLAYER_SIZE / 2, y + PLAYER_SIZE / 2, PLAYER_SIZE * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (state.invincibleTimer > 0 && Math.floor(state.invincibleTimer / 6) % 2 === 0) return;

  ctx.save();
  ctx.shadowColor = COLORS.player;
  ctx.shadowBlur = 18;

  const grad = ctx.createLinearGradient(x, y, x + PLAYER_SIZE, y + PLAYER_SIZE);
  grad.addColorStop(0, "#fbbf24");
  grad.addColorStop(1, "#d97706");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, PLAYER_SIZE, PLAYER_SIZE, 8);
  ctx.fill();

  ctx.strokeStyle = COLORS.playerOutline;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.fillStyle = COLORS.playerEye;
  ctx.beginPath();
  ctx.arc(x + PLAYER_SIZE * 0.68, y + PLAYER_SIZE * 0.32, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.playerPupil;
  ctx.beginPath();
  ctx.arc(x + PLAYER_SIZE * 0.72, y + PLAYER_SIZE * 0.34, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = COLORS.playerOutline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + PLAYER_SIZE * 0.5, y + PLAYER_SIZE * 0.5);
  ctx.lineTo(x + PLAYER_SIZE * 0.5, y + PLAYER_SIZE * 0.75);
  ctx.stroke();

  if (state.onGround) {
    const legSwing = Math.sin(frame * 0.28) * 6;
    ctx.fillStyle = COLORS.playerLegs;
    ctx.fillRect(x + 6, y + PLAYER_SIZE, 10, 6 + legSwing * 0.3);
    ctx.fillRect(x + PLAYER_SIZE - 16, y + PLAYER_SIZE, 10, 6 - legSwing * 0.3);
  }

  ctx.restore();
}

function drawHUD(ctx: CanvasRenderingContext2D, state: GameState, theme: LevelTheme): void {
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.beginPath();
  ctx.roundRect(8, 8, 200, 68, 10);
  ctx.fill();

  ctx.fillStyle = theme.uiAccent;
  ctx.font = "bold 13px 'Inter', sans-serif";
  ctx.textBaseline = "top";
  ctx.fillText(`SCORE  ${state.score.toLocaleString()}`, 18, 14);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "11px 'Inter', sans-serif";
  ctx.fillText(`BEST  ${state.highScore.toLocaleString()}`, 18, 34);
  ctx.fillStyle = COLORS.coin;
  ctx.font = "bold 13px 'Inter', sans-serif";
  ctx.fillText(`\u25CF  ${state.coins}`, 18, 50);

  for (let i = 0; i < 5; i++) {
    const hx = CANVAS_WIDTH - 30 - i * 26;
    const hy = 14;
    if (i < state.lives) {
      ctx.fillStyle = COLORS.heartFull;
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 6;
    } else {
      ctx.fillStyle = COLORS.heartEmpty;
      ctx.shadowBlur = 0;
    }
    drawHeart(ctx, hx, hy, 20, 20);
  }
  ctx.shadowBlur = 0;

  if (state.hasShield) {
    const pct = (state.shieldTimer / 300 * 100).toFixed(0);
    ctx.fillStyle = COLORS.shieldGlow;
    ctx.font = "bold 12px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`SHIELD ${pct}%`, CANVAS_WIDTH / 2, 14);
    ctx.textAlign = "left";
  }

  if (state.combo > 1) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (state.combo - 1) * 0.2 + 0.5);
    ctx.fillStyle = "#f59e0b";
    ctx.font = `bold ${14 + Math.min(state.combo, 10)}px 'Inter', sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(`${state.combo}x COMBO!`, CANVAS_WIDTH / 2, 38);
    ctx.restore();
  }

  const fromScore = LEVEL_SCORE_THRESHOLDS[state.level - 1];
  const toScore = state.level < 5 ? LEVEL_SCORE_THRESHOLDS[state.level] : LEVEL_SCORE_THRESHOLDS[4] + 1;
  const progress = state.level >= 5 ? 1 : Math.min(1, (state.score - fromScore) / (toScore - fromScore));
  const barW = 160;
  const barX = CANVAS_WIDTH / 2 - barW / 2;
  const barY = CANVAS_HEIGHT - 22;

  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.beginPath();
  ctx.roundRect(barX - 4, barY - 4, barW + 8, 12, 4);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 4, 2);
  ctx.fill();

  const fillGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
  fillGrad.addColorStop(0, theme.groundTopGlow);
  fillGrad.addColorStop(1, theme.uiAccent);
  ctx.fillStyle = fillGrad;
  ctx.shadowColor = theme.uiAccent;
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW * progress, 4, 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = theme.uiAccent;
  ctx.font = "bold 10px 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`LV ${state.level}  ${theme.name}`, CANVAS_WIDTH / 2, barY - 8);

  ctx.restore();
}

function drawLevelUpFlash(ctx: CanvasRenderingContext2D, state: GameState, theme: LevelTheme): void {
  const t = state.levelUpTimer / 120;
  const alpha = t < 0.5 ? t * 2 : (1 - t) * 2;
  ctx.save();

  ctx.globalAlpha = alpha * 0.3;
  ctx.fillStyle = theme.groundTopGlow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#fff";
  ctx.font = "bold 48px 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = theme.uiAccent;
  ctx.shadowBlur = 30;
  ctx.fillText(`LEVEL ${state.level}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
  ctx.font = "bold 22px 'Inter', sans-serif";
  ctx.shadowBlur = 12;
  ctx.fillStyle = theme.uiAccent;
  ctx.fillText(theme.name, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 28);

  ctx.restore();
}

function drawStartScreen(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.save();
  ctx.fillStyle = "rgba(5,5,20,0.84)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const cy = CANVAS_HEIGHT / 2;

  ctx.shadowColor = "#a78bfa";
  ctx.shadowBlur = 28;
  ctx.fillStyle = "#a78bfa";
  ctx.font = "bold 52px 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("DASH RUNNER", CANVAS_WIDTH / 2, cy - 80);
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#64748b";
  ctx.font = "14px 'Inter', sans-serif";
  ctx.fillText("Geometry Dash meets Super Mario", CANVAS_WIDTH / 2, cy - 38);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 19px 'Inter', sans-serif";
  ctx.fillText("Press SPACE or TAP to start", CANVAS_WIDTH / 2, cy + 12);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "12px 'Inter', sans-serif";
  ctx.fillText("Double jump available! 5 worlds. It gets tough.", CANVAS_WIDTH / 2, cy + 40);

  const worlds = ["DEEP SPACE", "NEON CITY", "VOLCANIC", "CRYSTAL CAVES", "STORM REALM"];
  const wColors = ["#a78bfa", "#e879f9", "#fb923c", "#38bdf8", "#facc15"];
  ctx.font = "bold 11px 'Inter', sans-serif";
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = wColors[i];
    ctx.fillText(`LV${i + 1}: ${worlds[i]}`, CANVAS_WIDTH / 2 - 160 + i * 80, cy + 68);
  }

  const items = [
    { icon: "♥", color: "#ef4444", label: "Extra life" },
    { icon: "S", color: "#06b6d4", label: "Shield" },
    { icon: "●", color: "#fbbf24", label: "+Coins" },
  ];
  for (let i = 0; i < items.length; i++) {
    const ix = CANVAS_WIDTH / 2 - 100 + i * 100;
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.beginPath();
    ctx.roundRect(ix - 30, cy + 84, 60, 30, 8);
    ctx.fill();
    ctx.fillStyle = items[i].color;
    ctx.font = "bold 14px 'Inter', sans-serif";
    ctx.fillText(items[i].icon, ix, cy + 96);
    ctx.fillStyle = "#64748b";
    ctx.font = "10px 'Inter', sans-serif";
    ctx.fillText(items[i].label, ix, cy + 110);
  }

  if (state.highScore > 0) {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 14px 'Inter', sans-serif";
    ctx.fillText(`BEST: ${state.highScore.toLocaleString()}`, CANVAS_WIDTH / 2, cy + 132);
  }

  ctx.restore();
}

function drawGameOverScreen(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.save();
  ctx.fillStyle = "rgba(5,5,20,0.9)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const cx = CANVAS_WIDTH / 2;
  const cy = CANVAS_HEIGHT / 2;

  ctx.shadowColor = "#ef4444";
  ctx.shadowBlur = 24;
  ctx.fillStyle = "#ef4444";
  ctx.font = "bold 48px 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GAME OVER", cx, cy - 80);
  ctx.shadowBlur = 0;

  const theme = LEVEL_THEMES[Math.min(state.level - 1, 4)];
  ctx.fillStyle = theme.uiAccent;
  ctx.font = "13px 'Inter', sans-serif";
  ctx.fillText(`Reached: LV${state.level} — ${theme.name}`, cx, cy - 44);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 24px 'Inter', sans-serif";
  ctx.fillText(`Score: ${state.score.toLocaleString()}`, cx, cy - 10);

  ctx.fillStyle = COLORS.coin;
  ctx.font = "bold 16px 'Inter', sans-serif";
  ctx.fillText(`Coins: ${state.coins}`, cx, cy + 22);

  if (state.score >= state.highScore && state.score > 0) {
    ctx.fillStyle = theme.uiAccent;
    ctx.shadowColor = theme.uiAccent;
    ctx.shadowBlur = 10;
    ctx.font = "bold 18px 'Inter', sans-serif";
    ctx.fillText("NEW HIGH SCORE!", cx, cy + 56);
    ctx.shadowBlur = 0;
  } else {
    ctx.fillStyle = "#64748b";
    ctx.font = "14px 'Inter', sans-serif";
    ctx.fillText(`Best: ${state.highScore.toLocaleString()}`, cx, cy + 56);
  }

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 17px 'Inter', sans-serif";
  ctx.fillText("Press SPACE or TAP to play again", cx, cy + 96);

  ctx.restore();
}
