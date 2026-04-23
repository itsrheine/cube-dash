import { useEffect, useRef, useCallback, useState } from "react";
import { GameState } from "./game/constants";
import { makeInitialState, tick, jump } from "./game/engine";
import { drawGame } from "./game/renderer";
import { musicEngine } from "./game/music";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 450;

function getHighScore(): number {
  try {
    return parseInt(localStorage.getItem("dashrunner_highscore") || "0", 10) || 0;
  } catch {
    return 0;
  }
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(makeInitialState(getHighScore()));
  const animFrameRef = useRef<number>(0);
  const prevLevelRef = useRef<number>(1);
  const [muted, setMuted] = useState(false);
  const [, forceRender] = useState(0);

  const startGame = useCallback(() => {
    stateRef.current = makeInitialState(getHighScore());
    stateRef.current.running = true;
    stateRef.current.dead = false;
    prevLevelRef.current = 1;
    musicEngine.play(1);
  }, []);

  const handleJump = useCallback(() => {
    const s = stateRef.current;
    if (!s.running && !s.dead) {
      startGame();
    } else if (s.dead) {
      startGame();
    } else {
      jump(stateRef.current);
    }
  }, [startGame]);

  const handleMute = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    const nowMuted = musicEngine.toggleMute();
    setMuted(nowMuted);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        handleJump();
      }
      if (e.code === "KeyM") {
        const nowMuted = musicEngine.toggleMute();
        setMuted(nowMuted);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleJump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = 0;
    const FRAME_INTERVAL = 1000 / 60;

    function loop(time: number) {
      if (time - lastTime >= FRAME_INTERVAL - 2) {
        lastTime = time;
        const prev = stateRef.current;
        stateRef.current = tick(stateRef.current);
        const cur = stateRef.current;

        // Level changed — switch music track
        if (cur.running && !cur.dead && cur.level !== prevLevelRef.current) {
          prevLevelRef.current = cur.level;
          musicEngine.setLevel(cur.level);
        }

        // Game just ended — stop music
        if (cur.dead && !prev.dead) {
          musicEngine.stop();
        }

        drawGame(ctx!, cur);
      }
      animFrameRef.current = requestAnimationFrame(loop);
    }

    drawGame(ctx, stateRef.current);
    animFrameRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      musicEngine.stop();
    };
  }, []);

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen bg-[#0a0820]"
      onPointerDown={(e) => {
        e.preventDefault();
        handleJump();
      }}
      style={{ userSelect: "none", touchAction: "none" }}
    >
      <div style={{ position: "relative", display: "inline-block" }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          style={{
            borderRadius: "12px",
            boxShadow: "0 0 60px rgba(108, 71, 255, 0.4), 0 0 120px rgba(108, 71, 255, 0.15)",
            maxWidth: "100vw",
            maxHeight: "100vh",
            aspectRatio: `${CANVAS_WIDTH}/${CANVAS_HEIGHT}`,
            cursor: "pointer",
            display: "block",
          }}
        />
        <button
          onPointerDown={handleMute}
          title={muted ? "Unmute (M)" : "Mute (M)"}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: "rgba(10,8,32,0.75)",
            border: "1.5px solid rgba(255,255,255,0.18)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            color: "#fff",
            backdropFilter: "blur(4px)",
            zIndex: 10,
            lineHeight: 1,
          }}
        >
          {muted ? "🔇" : "🔊"}
        </button>
      </div>
      <p className="mt-3 text-[#4a4070] text-xs select-none">
        SPACE / TAP to jump · Double jump allowed · M to mute
      </p>
    </div>
  );
}
