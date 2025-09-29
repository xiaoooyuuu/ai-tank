'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Position = { x: number; y: number };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const directionRef = useRef(direction);
  const isPausedRef = useRef(isPaused);

  // Generate random food position
  const generateFood = useCallback((): Position => {
    return {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  }, []);

  // Initialize game
  const initGame = useCallback(() => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood());
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
    isPausedRef.current = false;
    setIsPlaying(true);
  }, [generateFood]);

  // Handle keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (directionRef.current !== 'DOWN') {
            directionRef.current = 'UP';
            setDirection('UP');
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (directionRef.current !== 'UP') {
            directionRef.current = 'DOWN';
            setDirection('DOWN');
          }
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (directionRef.current !== 'RIGHT') {
            directionRef.current = 'LEFT';
            setDirection('LEFT');
          }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (directionRef.current !== 'LEFT') {
            directionRef.current = 'RIGHT';
            setDirection('RIGHT');
          }
          break;
        case ' ':
          togglePause();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying]);

  // Game loop
  useEffect(() => {
    if (!isPlaying || gameOver || isPausedRef.current) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };
        
        switch (directionRef.current) {
          case 'UP':
            head.y -= 1;
            break;
          case 'DOWN':
            head.y += 1;
            break;
          case 'LEFT':
            head.x -= 1;
            break;
          case 'RIGHT':
            head.x += 1;
            break;
        }

        // Check collision with walls
        if (
          head.x < 0 || 
          head.x >= GRID_SIZE || 
          head.y < 0 || 
          head.y >= GRID_SIZE
        ) {
          setGameOver(true);
          setIsPlaying(false);
          return prevSnake;
        }

        // Check collision with self
        if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          setIsPlaying(false);
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];
        
        // Check if food is eaten
        if (head.x === food.x && head.y === food.y) {
          setFood(generateFood());
          setScore(prev => prev + 10);
          return newSnake;
        }

        // Remove tail if no food eaten
        newSnake.pop();
        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, 150);
    return () => clearInterval(gameInterval);
  }, [isPlaying, gameOver, food, generateFood]);

  const togglePause = () => {
    if (!isPlaying) return;
    const newPaused = !isPausedRef.current;
    setIsPaused(newPaused);
    isPausedRef.current = newPaused;
  };

  const handleDirectionClick = (newDirection: Direction) => {
    if (!isPlaying) return;

    if (
      (newDirection === 'UP' && directionRef.current !== 'DOWN') ||
      (newDirection === 'DOWN' && directionRef.current !== 'UP') ||
      (newDirection === 'LEFT' && directionRef.current !== 'RIGHT') ||
      (newDirection === 'RIGHT' && directionRef.current !== 'LEFT')
    ) {
      directionRef.current = newDirection;
      setDirection(newDirection);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-indigo-800 text-white flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full">
        <h1 className="text-4xl font-bold text-center mb-2 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-red-500">
          贪吃蛇游戏
        </h1>
        
        <div className="flex justify-between items-center mb-4">
          <div className="text-xl font-semibold">得分: <span className="text-yellow-300">{score}</span></div>
          <div className="flex gap-2">
            {!isPlaying ? (
              <button
                onClick={initGame}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-medium transition-colors"
              >
                {gameOver ? '重新开始' : '开始游戏'}
              </button>
            ) : (
              <>
                <button
                  onClick={togglePause}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors"
                >
                  {isPaused ? '继续' : '暂停'}
                </button>
                <button
                  onClick={initGame}
                  className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg font-medium transition-colors"
                >
                  重置
                </button>
              </>
            )}
          </div>
        </div>

        {/* Game Board */}
        <div 
          className="relative bg-gray-900 border-4 border-indigo-700 rounded-lg mx-auto overflow-hidden"
          style={{ 
            width: GRID_SIZE * CELL_SIZE, 
            height: GRID_SIZE * CELL_SIZE 
          }}
        >
          {/* Grid lines */}
          <div className="absolute inset-0 bg-grid-pattern bg-[length:20px_20px] opacity-10"></div>
          
          {/* Food */}
          <div
            className="absolute bg-red-500 rounded-full"
            style={{
              width: CELL_SIZE - 2,
              height: CELL_SIZE - 2,
              left: food.x * CELL_SIZE + 1,
              top: food.y * CELL_SIZE + 1,
              boxShadow: '0 0 8px 2px rgba(239, 68, 68, 0.7)',
            }}
          />
          
          {/* Snake */}
          {snake.map((segment, index) => (
            <div
              key={index}
              className={`absolute rounded-sm ${
                index === 0 
                  ? 'bg-green-400' // Head
                  : 'bg-green-500' // Body
              }`}
              style={{
                width: CELL_SIZE - 2,
                height: CELL_SIZE - 2,
                left: segment.x * CELL_SIZE + 1,
                top: segment.y * CELL_SIZE + 1,
              }}
            />
          ))}

          {/* Game Over Overlay */}
          {gameOver && (
            <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center">
              <div className="text-2xl font-bold text-red-500 mb-2">游戏结束!</div>
              <div className="text-xl mb-4">最终得分: <span className="text-yellow-300">{score}</span></div>
              <button
                onClick={initGame}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-medium transition-colors"
              >
                再玩一次
              </button>
            </div>
          )}

          {/* Pause Overlay */}
          {isPaused && !gameOver && (
            <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
              <div className="text-2xl font-bold text-yellow-300">已暂停</div>
            </div>
          )}
        </div>

        {/* Controls info */}
        <div className="mt-4 text-center text-gray-300">
          <p>使用方向键或 WASD 控制蛇的方向</p>
          <p className="mt-1">空格键暂停/继续游戏</p>
        </div>

        {/* Mobile Controls */}
        <div className="mt-6 grid grid-cols-3 gap-3 max-w-[200px] mx-auto md:hidden">
          <div></div>
          <button
            onClick={() => handleDirectionClick('UP')}
            className="p-4 bg-indigo-700 hover:bg-indigo-600 rounded-lg flex items-center justify-center active:bg-indigo-800 transition-colors"
            aria-label="向上"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          </button>
          <div></div>
          
          <button
            onClick={() => handleDirectionClick('LEFT')}
            className="p-4 bg-indigo-700 hover:bg-indigo-600 rounded-lg flex items-center justify-center active:bg-indigo-800 transition-colors"
            aria-label="向左"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div></div>
          <button
            onClick={() => handleDirectionClick('RIGHT')}
            className="p-4 bg-indigo-700 hover:bg-indigo-600 rounded-lg flex items-center justify-center active:bg-indigo-800 transition-colors"
            aria-label="向右"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
          
          <div></div>
          <button
            onClick={() => handleDirectionClick('DOWN')}
            className="p-4 bg-indigo-700 hover:bg-indigo-600 rounded-lg flex items-center justify-center active:bg-indigo-800 transition-colors"
            aria-label="向下"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <div></div>
        </div>
      </div>

      <footer className="mt-8 text-center text-gray-400 text-sm">
        <p>使用方向键或WASD控制 | 移动端点击方向按钮控制</p>
      </footer>
    </div>
  );
}
