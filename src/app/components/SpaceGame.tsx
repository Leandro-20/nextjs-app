"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface Position {
  x: number;
  y: number;
}

interface Bullet {
  id: number;
  x: number;
  y: number;
}

interface Enemy {
  id: number;
  x: number;
  y: number;
  speed: number;
}

export default function SpaceGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [lives, setLives] = useState(5);
  const [isInvulnerable, setIsInvulnerable] = useState(false);

  const gameStateRef = useRef({
    player: { x: 375, y: 520 },
    bullets: [] as Bullet[],
    enemies: [] as Enemy[],
    keys: {} as { [key: string]: boolean },
    bulletId: 0,
    enemyId: 0,
    lastShot: 0,
    lastEnemySpawn: 0,
    score: 0,
    animationFrame: 0,
    invulnerabilityEnd: 0,
  });

  const resetGame = () => {
    const state = gameStateRef.current;
    state.player = { x: 375, y: 520 };
    state.bullets = [];
    state.enemies = [];
    state.keys = {};
    state.bulletId = 0;
    state.enemyId = 0;
    state.lastShot = 0;
    state.lastEnemySpawn = 0;
    state.score = 0;
    state.invulnerabilityEnd = 0;
    setScore(0);
    setLives(5);
    setIsInvulnerable(false);
    setGameOver(false);
    setIsPlaying(true);
  };

  const drawPlayer = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number) => {
    // Cuerpo de la nave
    ctx.fillStyle = "#3b82f6";
    ctx.beginPath();
    ctx.moveTo(x + 25, y);
    ctx.lineTo(x + 50, y + 60);
    ctx.lineTo(x + 25, y + 50);
    ctx.lineTo(x, y + 60);
    ctx.closePath();
    ctx.fill();

    // Cabina
    ctx.fillStyle = "#60a5fa";
    ctx.beginPath();
    ctx.arc(x + 25, y + 25, 8, 0, Math.PI * 2);
    ctx.fill();

    // Propulsores
    ctx.fillStyle = "#f97316";
    ctx.fillRect(x + 10, y + 55, 8, 12);
    ctx.fillRect(x + 32, y + 55, 8, 12);

    // Llama de propulsor
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 67);
    ctx.lineTo(x + 14, y + 75 + Math.random() * 8);
    ctx.lineTo(x + 16, y + 67);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 34, y + 67);
    ctx.lineTo(x + 36, y + 75 + Math.random() * 8);
    ctx.lineTo(x + 38, y + 67);
    ctx.fill();
  }, []);

  const drawBullet = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.fillStyle = "#22d3ee";
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#22d3ee";
    ctx.fillRect(x - 2, y, 6, 15);
    ctx.shadowBlur = 0;
  }, []);

  const drawEnemy = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number) => {
    // Cuerpo del enemigo
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 40);
    ctx.lineTo(x + 40, y);
    ctx.lineTo(x + 20, y + 10);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();

    // Ojos
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(x + 12, y + 18, 4, 0, Math.PI * 2);
    ctx.arc(x + 28, y + 18, 4, 0, Math.PI * 2);
    ctx.fill();

    // Centro
    ctx.fillStyle = "#7f1d1d";
    ctx.beginPath();
    ctx.arc(x + 20, y + 25, 5, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  const drawStars = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number, offset: number) => {
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 100; i++) {
      const x = (i * 37 + offset * 0.1) % width;
      const y = (i * 23 + offset * (0.5 + (i % 3) * 0.2)) % height;
      const size = 1 + (i % 3) * 0.5;
      ctx.globalAlpha = 0.3 + (i % 5) * 0.15;
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalAlpha = 1;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = 800;
    const height = 600;
    canvas.width = width;
    canvas.height = height;

    let frameCount = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      gameStateRef.current.keys[e.key] = true;
      if (e.key === " " && !isPlaying && gameOver) {
        resetGame();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      gameStateRef.current.keys[e.key] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    const gameLoop = () => {
      if (!isPlaying) {
        gameStateRef.current.animationFrame = requestAnimationFrame(gameLoop);
        return;
      }

      const state = gameStateRef.current;
      frameCount++;

      // Limpiar canvas
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, width, height);

      // Dibujar estrellas
      drawStars(ctx, width, height, frameCount);

      // Mover jugador
      if (state.keys["ArrowLeft"] || state.keys["a"]) {
        state.player.x = Math.max(0, state.player.x - 6);
      }
      if (state.keys["ArrowRight"] || state.keys["d"]) {
        state.player.x = Math.min(width - 50, state.player.x + 6);
      }
      if (state.keys["ArrowUp"] || state.keys["w"]) {
        state.player.y = Math.max(0, state.player.y - 6);
      }
      if (state.keys["ArrowDown"] || state.keys["s"]) {
        state.player.y = Math.min(height - 70, state.player.y + 6);
      }

      // Disparar
      const now = Date.now();
      if (state.keys[" "] && now - state.lastShot > 250) {
        state.bullets.push({
          id: state.bulletId++,
          x: state.player.x + 25,
          y: state.player.y,
        });
        state.lastShot = now;
      }

      // Spawn enemigos
      if (now - state.lastEnemySpawn > 800) {
        state.enemies.push({
          id: state.enemyId++,
          x: Math.random() * (width - 40),
          y: -50,
          speed: 2 + Math.random() * 3 + state.score * 0.01,
        });
        state.lastEnemySpawn = now;
      }

      // Actualizar balas
      state.bullets = state.bullets.filter((bullet) => {
        bullet.y -= 8;
        return bullet.y > -20;
      });

      // Actualizar enemigos y detectar colisiones
      const playerRect = {
        x: state.player.x + 10,
        y: state.player.y + 10,
        width: 30,
        height: 50,
      };

      state.enemies = state.enemies.filter((enemy) => {
        enemy.y += enemy.speed;

        // Colisión con jugador
        const enemyRect = {
          x: enemy.x + 5,
          y: enemy.y + 5,
          width: 30,
          height: 35,
        };

        const now = Date.now();
        if (
          now > state.invulnerabilityEnd &&
          playerRect.x < enemyRect.x + enemyRect.width &&
          playerRect.x + playerRect.width > enemyRect.x &&
          playerRect.y < enemyRect.y + enemyRect.height &&
          playerRect.y + playerRect.height > enemyRect.y
        ) {
          const newLives = lives - 1;
          setLives(newLives);

          if (newLives <= 0) {
            setGameOver(true);
            setIsPlaying(false);
          } else {
            // Invencibilidad temporal después de recibir daño
            state.invulnerabilityEnd = now + 2000;
            setIsInvulnerable(true);
            setTimeout(() => setIsInvulnerable(false), 2000);
          }
          return false;
        }

        // Colisión con balas
        let hit = false;
        state.bullets = state.bullets.filter((bullet) => {
          if (
            bullet.x > enemy.x &&
            bullet.x < enemy.x + 40 &&
            bullet.y > enemy.y &&
            bullet.y < enemy.y + 40
          ) {
            hit = true;
            state.score += 10;
            setScore(state.score);
            return false;
          }
          return true;
        });

        return !hit && enemy.y < height + 50;
      });

      // Dibujar elementos
      state.bullets.forEach((bullet) => drawBullet(ctx, bullet.x, bullet.y));
      state.enemies.forEach((enemy) => drawEnemy(ctx, enemy.x, enemy.y));

      // Dibujar jugador con efecto de parpadeo si es invencible
      const currentTime = Date.now();
      if (currentTime < state.invulnerabilityEnd) {
        const timeLeft = state.invulnerabilityEnd - currentTime;
        if (Math.floor(timeLeft / 100) % 2 === 0) {
          drawPlayer(ctx, state.player.x, state.player.y);
        }
      } else {
        drawPlayer(ctx, state.player.x, state.player.y);
      }

      // Dibujar vidas en el canvas (esquina superior izquierda)
      ctx.font = "20px monospace";
      ctx.fillStyle = "#ef4444";
      ctx.fillText("♥".repeat(lives), 15, 30);

      state.animationFrame = requestAnimationFrame(gameLoop);
    };

    gameLoop();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      cancelAnimationFrame(gameStateRef.current.animationFrame);
    };
  }, [isPlaying, gameOver, drawPlayer, drawBullet, drawEnemy, drawStars, lives]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="rounded-lg border-2 border-blue-500 shadow-2xl shadow-blue-500/20"
          style={{ imageRendering: "pixelated" }}
        />

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 rounded-lg">
            <h2 className="text-4xl font-bold text-white mb-4">SPACE SHOOTER</h2>
            <p className="text-gray-300 mb-2">Usa las flechas o WASD para moverte</p>
            <p className="text-gray-300 mb-6">Barra espaciadora para disparar</p>
            <button
              onClick={resetGame}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors"
            >
              JUGAR
            </button>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 rounded-lg">
            <h2 className="text-4xl font-bold text-red-500 mb-4">GAME OVER</h2>
            <p className="text-2xl text-white mb-2">Puntuación: {score}</p>
            <button
              onClick={resetGame}
              className="mt-6 px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors"
            >
              REINTENTAR
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-8 text-white">
        <div className="text-xl font-mono">
          Puntos: <span className="text-cyan-400 font-bold">{score}</span>
        </div>
        <div className="text-xl font-mono flex items-center gap-2">
          <span className="text-red-500">♥</span>
          <span className="text-red-400 font-bold">{lives}</span>
          {isInvulnerable && (
            <span className="text-yellow-400 text-sm animate-pulse">(Invencible)</span>
          )}
        </div>
        {isPlaying && (
          <button
            onClick={() => setIsPlaying(false)}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded transition-colors"
          >
            Pausar
          </button>
        )}
      </div>

      <div className="text-sm text-gray-400 text-center">
        <p>Controles: ← → ↑ ↓ o WASD | ESPACIO para disparar</p>
      </div>
    </div>
  );
}
