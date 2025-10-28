import { useState, useEffect, useRef, useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { Direction, GAME_SPEEDS, GameState, Difficulty, BOARD_SIZE } from '@/constants/game';
import { Position, GameStatus, GameAction } from '@/types/game';

export const useGameLogic = (
  onScoreChange: (score: number) => void, 
  onGameOver: (score: number) => void,
  initialHapticsEnabled: boolean = true
) => {
  const [hapticsEnabled, setHapticsEnabled] = useState(initialHapticsEnabled);
  // Game state
  const [gameState, setGameState] = useState<GameStatus>({
    gameState: GameState.IDLE,
    snake: [],
    food: { x: 0, y: 0 },
    direction: Direction.RIGHT,
    nextDirection: Direction.RIGHT,
    score: 0,
    highScore: 0,
    speed: GAME_SPEEDS.medium,
    difficulty: Difficulty.MEDIUM,
    boardSize: BOARD_SIZE,
  });

  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize game
  const initGame = useCallback(() => {
    // Initial snake in the middle of the board
    const initialSnake = [
      { x: Math.floor(BOARD_SIZE / 2), y: Math.floor(BOARD_SIZE / 2) },
      { x: Math.floor(BOARD_SIZE / 2) - 1, y: Math.floor(BOARD_SIZE / 2) },
      { x: Math.floor(BOARD_SIZE / 2) - 2, y: Math.floor(BOARD_SIZE / 2) },
    ];

    const initialFood = generateFood(initialSnake);

    setGameState(prev => ({
      ...prev,
      gameState: GameState.PLAYING,
      snake: initialSnake,
      food: initialFood,
      direction: Direction.RIGHT,
      nextDirection: Direction.RIGHT,
      score: 0,
    }));
  }, []);

  // Generate food at random position
  const generateFood = useCallback((snake: Position[]): Position => {
    let newFood: Position;
    let overlapping = true;

    while (overlapping) {
      newFood = {
        x: Math.floor(Math.random() * BOARD_SIZE),
        y: Math.floor(Math.random() * BOARD_SIZE),
      };

      // Check if food overlaps with snake
      overlapping = snake.some(segment => 
        segment.x === newFood.x && segment.y === newFood.y
      );
    }

    return newFood!;
  }, []);

  // Handle direction change
  const changeDirection = useCallback((newDirection: Direction) => {
    setGameState(prev => {
      // Prevent 180-degree turns
      if (
        (prev.direction === Direction.UP && newDirection === Direction.DOWN) ||
        (prev.direction === Direction.DOWN && newDirection === Direction.UP) ||
        (prev.direction === Direction.LEFT && newDirection === Direction.RIGHT) ||
        (prev.direction === Direction.RIGHT && newDirection === Direction.LEFT)
      ) {
        return prev;
      }

      return { ...prev, nextDirection: newDirection };
    });
  }, []);

  // Move snake
  const moveSnake = useCallback(() => {
    if (gameState.gameState !== GameState.PLAYING) return;

    setGameState(prev => {
      const { snake, food, nextDirection, score } = prev;
      const head = { ...snake[0] };
      
      // Update direction
      const direction = nextDirection;

      // Calculate new head position based on direction
      switch (direction) {
        case Direction.UP:
          head.y -= 1;
          break;
        case Direction.DOWN:
          head.y += 1;
          break;
        case Direction.LEFT:
          head.x -= 1;
          break;
        case Direction.RIGHT:
          head.x += 1;
          break;
      }

      // Check for collisions
      if (
        head.x < 0 || 
        head.x >= BOARD_SIZE || 
        head.y < 0 || 
        head.y >= BOARD_SIZE ||
        snake.some((segment, index) => index > 0 && segment.x === head.x && segment.y === head.y)
      ) {
        // Game over
        if (hapticsEnabled) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
        onGameOver(score);
        return { ...prev, gameState: GameState.GAME_OVER };
      }

      // Create new snake array
      const newSnake = [head, ...snake];
      
      // Check if snake ate food
      if (head.x === food.x && head.y === food.y) {
        // Generate new food
        const newFood = generateFood(newSnake);
        
        // Update score
        const newScore = score + 10;
        onScoreChange(newScore);
        
        // Trigger haptic feedback for food collection
        if (hapticsEnabled) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        
        return {
          ...prev,
          snake: newSnake,
          food: newFood,
          score: newScore,
          direction,
        };
      } else {
        // Remove tail if no food eaten
        newSnake.pop();
        return {
          ...prev,
          snake: newSnake,
          direction,
        };
      }
    });
  }, [gameState.gameState, generateFood, onScoreChange, onGameOver]);

  // Game loop
  useEffect(() => {
    if (gameState.gameState === GameState.PLAYING) {
      gameLoopRef.current = setTimeout(() => {
        moveSnake();
      }, gameState.speed);
    }

    return () => {
      if (gameLoopRef.current) {
        clearTimeout(gameLoopRef.current);
      }
    };
  }, [gameState, moveSnake]);

  // Reset game
  const resetGame = useCallback(() => {
    if (gameLoopRef.current) {
      clearTimeout(gameLoopRef.current);
    }
    initGame();
  }, [initGame]);

  // Pause/Resume game
  const togglePause = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      gameState: prev.gameState === GameState.PLAYING ? GameState.PAUSED : GameState.PLAYING
    }));
  }, []);

  // Set difficulty
  const setDifficulty = useCallback((difficulty: Difficulty) => {
    let speed;
    switch (difficulty) {
      case Difficulty.EASY:
        speed = GAME_SPEEDS.slow;
        break;
      case Difficulty.MEDIUM:
        speed = GAME_SPEEDS.medium;
        break;
      case Difficulty.HARD:
        speed = GAME_SPEEDS.fast;
        break;
      default:
        speed = GAME_SPEEDS.medium;
    }

    setGameState(prev => ({
      ...prev,
      difficulty,
      speed,
    }));
  }, []);

  // Toggle haptic feedback
  const toggleHaptics = useCallback(() => {
    setHapticsEnabled(prev => !prev);
  }, []);

  return {
    gameState,
    initGame,
    changeDirection,
    resetGame,
    togglePause,
    setDifficulty,
    hapticsEnabled,
    toggleHaptics,
  };
};