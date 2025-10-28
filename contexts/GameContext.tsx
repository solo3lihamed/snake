import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameAction, GameStatus, GameState } from '@/types/game';
import { INITIAL_SNAKE, DEFAULT_DIRECTION, BOARD_SIZE } from '@/constants/game';

// Define the shape of our context
interface GameContextType {
  gameState: GameStatus;
  dispatch: React.Dispatch<GameAction>;
}

// Create the context
const GameContext = createContext<GameContextType | undefined>(undefined);

// Function to create initial state to avoid early evaluation
const createInitialState = (): GameStatus => ({
  gameState: GameState.IDLE,
  snake: INITIAL_SNAKE,
  food: { x: 0, y: 0 }, // Will be set in the game logic
  direction: DEFAULT_DIRECTION,
  nextDirection: DEFAULT_DIRECTION,
  score: 0,
  highScore: 0,
  speed: 120, // Medium speed
  difficulty: Difficulty.MEDIUM,
  boardSize: BOARD_SIZE,
});

// Reducer function
const gameReducer = (state: GameStatus, action: GameAction): GameStatus => {
  switch (action.type) {
    case 'START_GAME':
      return {
        ...state,
        gameState: GameState.PLAYING,
        score: 0,
        snake: INITIAL_SNAKE,
      };
    case 'PAUSE_GAME':
      return {
        ...state,
        gameState: GameState.PAUSED,
      };
    case 'RESUME_GAME':
      return {
        ...state,
        gameState: GameState.PLAYING,
      };
    case 'GAME_OVER':
      const newHighScore = Math.max(state.score, state.highScore);
      return {
        ...state,
        gameState: GameState.GAME_OVER,
        highScore: newHighScore,
      };
    case 'MOVE_SNAKE':
      // This will be handled in the hook since it requires complex logic
      return state;
    case 'CHANGE_DIRECTION':
      return {
        ...state,
        nextDirection: action.payload,
      };
    case 'EAT_FOOD':
      return {
        ...state,
        food: action.newFood,
      };
    case 'UPDATE_SCORE':
      return {
        ...state,
        score: state.score + action.points,
      };
    case 'SET_SPEED':
      return {
        ...state,
        speed: action.speed,
      };
    case 'SET_DIFFICULTY':
      return {
        ...state,
        difficulty: action.difficulty,
      };
    case 'RESET_GAME':
      return {
        ...state,
        gameState: GameState.IDLE,
        snake: INITIAL_SNAKE,
        score: 0,
        direction: DEFAULT_DIRECTION,
        nextDirection: DEFAULT_DIRECTION,
      };
    default:
      return state;
  }
};

// Game Provider component
export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(gameReducer, createInitialState());

  // Load high score from storage on initial render
  useEffect(() => {
    const loadHighScore = async () => {
      try {
        const highScore = await AsyncStorage.getItem('snakeHighScore');
        if (highScore) {
          dispatch({ type: 'UPDATE_SCORE', points: parseInt(highScore, 10) });
        }
      } catch (error) {
        console.error('Failed to load high score:', error);
      }
    };

    loadHighScore();
  }, []);

  // Save high score to storage when it changes
  useEffect(() => {
    const saveHighScore = async () => {
      try {
        await AsyncStorage.setItem('snakeHighScore', state.highScore.toString());
      } catch (error) {
        console.error('Failed to save high score:', error);
      }
    };

    if (state.highScore > 0) {
      saveHighScore();
    }
  }, [state.highScore]);

  return (
    <GameContext.Provider value={{ gameState: state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
};

// Custom hook to use the game context
export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};