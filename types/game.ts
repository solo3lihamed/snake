/**
 * Type definitions for the Snake game
 */

import { Direction, Difficulty, GameState } from './game';

// Position type
export type Position = {
  x: number;
  y: number;
};

// Game state type
export type GameStatus = {
  gameState: GameState;
  snake: Position[];
  food: Position;
  direction: Direction;
  nextDirection: Direction;
  score: number;
  highScore: number;
  speed: number;
  difficulty: Difficulty;
  boardSize: number;
};

// Game action types
export type GameAction =
  | { type: 'START_GAME' }
  | { type: 'PAUSE_GAME' }
  | { type: 'RESUME_GAME' }
  | { type: 'GAME_OVER' }
  | { type: 'MOVE_SNAKE' }
  | { type: 'CHANGE_DIRECTION'; payload: Direction }
  | { type: 'EAT_FOOD'; newFood: Position }
  | { type: 'UPDATE_SCORE'; points: number }
  | { type: 'SET_SPEED'; speed: number }
  | { type: 'SET_DIFFICULTY'; difficulty: Difficulty }
  | { type: 'RESET_GAME' };