/**
 * Game constants for the Snake game
 */

// Game board dimensions
export const BOARD_SIZE = 20;
export const CELL_SIZE = 20;

// Game speeds (milliseconds between moves)
export const GAME_SPEEDS = {
  slow: 200,
  medium: 120,
  fast: 80,
};

// Direction constants
export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
}

// Game states
export enum GameState {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
}

// Game difficulty levels
export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

// Theme colors
export const THEME_COLORS = {
  light: {
    snake: '#22c55e', // green-500
    snakeHead: '#16a34a', // green-600
    food: '#ef4444', // red-500
    board: '#f3f4f6', // gray-100
    grid: '#e5e7eb', // gray-200
    text: '#11181C', // from Colors.light.text
    background: '#fff', // from Colors.light.background
  },
  dark: {
    snake: '#16a34a', // green-600
    snakeHead: '#22c55e', // green-500
    food: '#dc2626', // red-600
    board: '#1f2937', // gray-800
    grid: '#374151', // gray-700
    text: '#ECEDEE', // from Colors.dark.text
    background: '#151718', // from Colors.dark.background
  },
};

// Initial snake position (in the middle of the board)
export const INITIAL_SNAKE = [
  { x: Math.floor(BOARD_SIZE / 2), y: Math.floor(BOARD_SIZE / 2) },
  { x: Math.floor(BOARD_SIZE / 2) - 1, y: Math.floor(BOARD_SIZE / 2) },
  { x: Math.floor(BOARD_SIZE / 2) - 2, y: Math.floor(BOARD_SIZE / 2) },
];

// Default direction
export const DEFAULT_DIRECTION = Direction.RIGHT;