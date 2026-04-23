import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COIN_SIZE,
  COLORS,
  GROUND_Y,
  PLAYER_SIZE,
  GameState,
  Obstacle,
} from "./constants";

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const r = /^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return r ? { r: parseInt(r[1], 16), g: parseInt(r[2], 16), b: parseInt(r[3], 16) } : null;
}

export function drawGame(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.save();

  if (state.shakeTimer > 0) {
    const shakeAmt = Math.min(state.shakeTimer * 0.6, 8);
    ctx.translate(
      (Math.random() - 0.5) * shakeAmt,
      (Math.random() - 0.5) * shakeAmt
    );
  }

  drawBackground(ctx, state);
  drawStars(ctx, state);
  drawClouds(ctx, state);
  drawGround(ctx, state);
  drawObstacles(ctx, state);
  drawCoins(ctx, state);
  drawPowerups(ctx, state);
  drawParticles(ctx, state);
  drawPlayer(ctx, state);
  drawHUD(ctx, state);

  ctx.restore();

  if (!state.running && !state.dead) {
    drawStartScreen(ctx, state);
  } else if (state.dead) {
    drawGameOverScreen(ctx, state);
  }
}

function drawBackground(ctx: CanvasRenderingContext2D, state: GameState): void {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, "#0f0c29");
  grad.addColorStop(0.5, "#302b63");
  grad.addColorStop(1, "#24243e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function drawStars(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const star of state.stars) {
    const bright = 0.5 + 0.5 * Math.sin(star.twinkle);
    ctx.save();
    ctx.globalAlpha = 0.3 + bright * 0.7;
    ctx.fillStyle = COLORS.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawClouds(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const cloud of state.clouds) {
    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(cloud.x + cloud.width / 2, cloud.y, cloud.width / 2, cloud.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawGround(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);

  const grad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 8);
  grad.addColorStop(0, COLORS.groundTop);
  grad.addColorStop(1, "transparent");
  ctx.fillStyle = grad;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 8);

  ctx.save();
  ctx.globalAlpha = 0.15;
  ctx.fillStyle = COLORS.groundTop;
  const tileW = 60;
  const offset = state.backgroundOffset % tileW;
  for (let x = -offset; x < CANVAS_WIDTH; x += tileW) {
    ctx.fillRect(x, GROUND_Y + 10, 2, CANVAS_HEIGHT - GROUND_Y);
  }
  ctx.restore();
}

function drawSpike(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const count = Math.round(w / 36);
  const spikeW = w / count;
  for (let i = 0; i < count; i++) {
    const sx = x + i * spikeW;
    ctx.save();
    ctx.shadowColor = COLORS.spike;
    ctx.shadowBlur = 8;
    ctx.fillStyle = COLORS.spike;
    ctx.beginPath();
    ctx.moveTo(sx, y + h);
    ctx.lineTo(sx + spikeW / 2, y);
    ctx.lineTo(sx + spikeW, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = COLORS.spikeOutline;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

function drawHighSpike(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.save();
  ctx.shadowColor = "#ff4444";
  ctx.shadowBlur = 12;
  ctx.fillStyle = COLORS.spike;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#fca5a5";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawPlatformBlock(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, "#7c3aed");
  grad.addColorStop(1, "#4c1d95");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();

  ctx.fillStyle = COLORS.platformTop;
  ctx.fillRect(x, y, w, 4);

  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = "#fff";
  ctx.fillRect(x + 6, y + 6, 20, 4);
  ctx.restore();

  ctx.strokeStyle = "#6d28d9";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.stroke();
}

function drawObstacles(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const obs of state.obstacles) {
    if (obs.type === "spike" || obs.type === "spike_group" || obs.type === "double_spike") {
      drawSpike(ctx, obs.x, obs.y, obs.w, obs.h);
    } else if (obs.type === "high_spike") {
      drawHighSpike(ctx, obs.x, obs.y, obs.w, obs.h);
    } else if (obs.type === "platform") {
      drawPlatformBlock(ctx, obs.x, obs.y, obs.w, obs.h);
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
      ctx.shadowBlur = 12;
      drawHeart(ctx, pu.x, pu.y, 28, 28);
    } else if (pu.type === "shield") {
      ctx.shadowColor = COLORS.shield;
      ctx.shadowBlur = 12;
      ctx.fillStyle = COLORS.shield;
      ctx.strokeStyle = COLORS.shieldGlow;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pu.x + 14, pu.y + 14, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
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

function drawPlayer(ctx: CanvasRenderingContext2D, state: GameState): void {
  const x = state.playerX;
  const y = state.playerY;
  const isMoving = !state.onGround;
  const frame = state.frame;

  if (state.hasShield) {
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.1 * Math.sin(frame * 0.15);
    ctx.strokeStyle = COLORS.shieldGlow;
    ctx.lineWidth = 3;
    ctx.shadowColor = COLORS.shieldGlow;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(x + PLAYER_SIZE / 2, y + PLAYER_SIZE / 2, PLAYER_SIZE * 0.75, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (state.invincibleTimer > 0 && Math.floor(state.invincibleTimer / 6) % 2 === 0) {
    return;
  }

  ctx.save();
  ctx.shadowColor = COLORS.player;
  ctx.shadowBlur = 16;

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
    const legSwing = Math.sin(frame * 0.25) * 6;
    ctx.fillStyle = COLORS.playerLegs;
    ctx.fillRect(x + 6, y + PLAYER_SIZE, 10, 6 + legSwing * 0.3);
    ctx.fillRect(x + PLAYER_SIZE - 16, y + PLAYER_SIZE, 10, 6 - legSwing * 0.3);
  }

  ctx.restore();
}

function drawHUD(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.save();
  ctx.fillStyle = "rgba(15,12,41,0.7)";
  ctx.beginPath();
  ctx.roundRect(8, 8, 200, 64, 10);
  ctx.fill();

  ctx.fillStyle = COLORS.ui;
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
    const hy = 16;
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
    const timeLeft = (state.shieldTimer / 300 * 100).toFixed(0);
    ctx.fillStyle = COLORS.shieldGlow;
    ctx.font = "bold 12px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`SHIELD ${timeLeft}%`, CANVAS_WIDTH / 2, 14);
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

  const lv = Math.min(5, state.level);
  ctx.fillStyle = "rgba(15,12,41,0.6)";
  ctx.beginPath();
  ctx.roundRect(8, CANVAS_HEIGHT - 26, 100, 18, 6);
  ctx.fill();
  ctx.fillStyle = "#a78bfa";
  ctx.font = "11px 'Inter', sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(`LEVEL ${lv}  SPD ${state.scrollSpeed.toFixed(1)}`, 14, CANVAS_HEIGHT - 17);

  ctx.restore();
}

function drawStartScreen(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.save();
  ctx.fillStyle = "rgba(10,8,30,0.82)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const cy = CANVAS_HEIGHT / 2;

  ctx.shadowColor = "#a78bfa";
  ctx.shadowBlur = 24;
  ctx.fillStyle = "#a78bfa";
  ctx.font = "bold 48px 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("DASH RUNNER", CANVAS_WIDTH / 2, cy - 70);
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#64748b";
  ctx.font = "14px 'Inter', sans-serif";
  ctx.fillText("Geometry Dash meets Super Mario", CANVAS_WIDTH / 2, cy - 30);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 18px 'Inter', sans-serif";
  ctx.fillText("Press SPACE or TAP to jump", CANVAS_WIDTH / 2, cy + 20);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px 'Inter', sans-serif";
  ctx.fillText("Double jump allowed! Collect coins, avoid spikes.", CANVAS_WIDTH / 2, cy + 48);

  drawControlHints(ctx, cy + 80);

  if (state.highScore > 0) {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 14px 'Inter', sans-serif";
    ctx.fillText(`BEST SCORE: ${state.highScore.toLocaleString()}`, CANVAS_WIDTH / 2, cy + 120);
  }

  ctx.restore();
}

function drawControlHints(ctx: CanvasRenderingContext2D, y: number): void {
  const items = [
    { icon: "♥", color: "#ef4444", label: "Extra life" },
    { icon: "S", color: "#06b6d4", label: "Shield bubble" },
    { icon: "●", color: "#fbbf24", label: "+50 pts" },
  ];
  const startX = CANVAS_WIDTH / 2 - 120;
  for (let i = 0; i < items.length; i++) {
    const ix = startX + i * 100;
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.beginPath();
    ctx.roundRect(ix - 30, y - 14, 60, 32, 8);
    ctx.fill();
    ctx.fillStyle = items[i].color;
    ctx.font = "bold 14px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(items[i].icon, ix, y + 2);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px 'Inter', sans-serif";
    ctx.fillText(items[i].label, ix, y + 16);
  }
}

function drawGameOverScreen(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.save();
  ctx.fillStyle = "rgba(10,8,30,0.88)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const cx = CANVAS_WIDTH / 2;
  const cy = CANVAS_HEIGHT / 2;

  ctx.shadowColor = "#ef4444";
  ctx.shadowBlur = 20;
  ctx.fillStyle = "#ef4444";
  ctx.font = "bold 44px 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GAME OVER", cx, cy - 80);
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 22px 'Inter', sans-serif";
  ctx.fillText(`Score: ${state.score.toLocaleString()}`, cx, cy - 30);

  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 17px 'Inter', sans-serif";
  ctx.fillText(`Coins: ${state.coins}`, cx, cy + 4);

  if (state.score >= state.highScore && state.score > 0) {
    ctx.fillStyle = "#a78bfa";
    ctx.font = "bold 16px 'Inter', sans-serif";
    ctx.fillText("NEW HIGH SCORE!", cx, cy + 36);
  } else {
    ctx.fillStyle = "#64748b";
    ctx.font = "14px 'Inter', sans-serif";
    ctx.fillText(`Best: ${state.highScore.toLocaleString()}`, cx, cy + 36);
  }

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 18px 'Inter', sans-serif";
  ctx.fillText("Press SPACE or TAP to play again", cx, cy + 80);

  ctx.restore();
}
