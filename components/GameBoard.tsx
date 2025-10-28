import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
  Vibration,
  Platform,
  Pressable,
  Image,
  useColorScheme,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { BOARD_SIZE, CELL_SIZE, Direction, GAME_SPEEDS, GameState, THEME_COLORS } from '@/constants/game';
import { Position, GameStatus, Difficulty } from '@/types/game';
import { useGameLogic } from '@/hooks/useGameLogic';

const { width } = Dimensions.get('window');
const BOARD_DIMENSION = Math.min(width * 0.9, 400); // Limit max board size
const CELL_DIMENSION = BOARD_DIMENSION / BOARD_SIZE;

interface GameBoardProps {
  onScoreChange: (score: number) => void;
  onGameOver: (score: number) => void;
}

export default function GameBoard({ onScoreChange, onGameOver }: GameBoardProps) {
  const colorScheme = useColorScheme();
  const themeColors = THEME_COLORS[colorScheme || 'light'];
  
  // Use game logic hook
  const { gameState, initGame, changeDirection, resetGame, togglePause, setDifficulty, hapticsEnabled, toggleHaptics } = useGameLogic(
    onScoreChange,
    onGameOver
  );

  // Animation values
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const boardRef = useRef<View>(null);

  // Animate food
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Animate game over
  useEffect(() => {
    if (gameState.gameState === GameState.GAME_OVER) {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [gameState.gameState]);

  // Pan responder for swipe controls
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (evt, gestureState) => {
        const { dx, dy } = gestureState;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);
        
        // Minimum swipe distance to trigger direction change
        if (Math.max(absDx, absDy) > 10) {
          if (absDx > absDy) {
            // Horizontal swipe
            if (dx > 0) {
              changeDirection(Direction.RIGHT);
            } else {
              changeDirection(Direction.LEFT);
            }
          } else {
            // Vertical swipe
            if (dy > 0) {
              changeDirection(Direction.DOWN);
            } else {
              changeDirection(Direction.UP);
            }
          }
        }
      },
    })
  ).current;

  // Render game board cells
  const renderBoard = () => {
    const cells = [];
    
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        const isSnake = gameState.snake.some(segment => segment.x === x && segment.y === y);
        const isHead = gameState.snake[0] && gameState.snake[0].x === x && gameState.snake[0].y === y;
        const isFood = gameState.food.x === x && gameState.food.y === y;
        
        let cellStyle = {
          width: CELL_DIMENSION,
          height: CELL_DIMENSION,
          margin: 1,
          backgroundColor: themeColors.board,
          borderRadius: 4,
        };
        
        if (isHead) {
          cellStyle.backgroundColor = themeColors.snakeHead;
          // Add gradient effect for snake head
          cellStyle = {
            ...cellStyle,
            transform: [{ scale: 1.1 }],
          };
        } else if (isSnake) {
          cellStyle.backgroundColor = themeColors.snake;
        } else if (isFood) {
          cellStyle.backgroundColor = themeColors.food;
          // Add animation for food
          cellStyle = {
            ...cellStyle,
            borderRadius: CELL_DIMENSION / 2,
            transform: [{ scale: scaleAnim }],
          };
        }
        
        cells.push(
          <View
            key={`${x}-${y}`}
            style={cellStyle}
          />
        );
      }
    }
    
    return cells;
  };

  return (
    <View style={styles.container}>
      {/* Score display with modern styling */}
      <View style={styles.scoreContainer}>
        <View style={styles.scoreCard}>
          <Text style={[styles.scoreLabel, { color: themeColors.text }]}>SCORE</Text>
          <Text style={[styles.scoreValue, { color: themeColors.snake }]}>
            {gameState.score.toString().padStart(4, '0')}
          </Text>
        </View>
        <View style={styles.scoreCard}>
          <Text style={[styles.scoreLabel, { color: themeColors.text }]}>HIGH SCORE</Text>
          <Text style={[styles.scoreValue, { color: '#f59e0b' }]}>
            {gameState.highScore.toString().padStart(4, '0')}
          </Text>
        </View>
      </View>

      {/* Game board */}
      <Animated.View
        ref={boardRef}
        style={[
          styles.board,
          {
            width: BOARD_DIMENSION,
            height: BOARD_DIMENSION,
            backgroundColor: themeColors.grid,
            borderRadius: 12,
            overflow: 'hidden',
            shadowColor: themeColors.text,
            shadowOffset: {
              width: 0,
              height: 4,
            },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 8,
          },
          panResponder.panHandlers
        ]}
      >
        {renderBoard()}
      </Animated.View>

      {/* Game controls with modern styling */}
      <View style={styles.controls}>
        {/* Start/Pause button */}
        <View style={styles.buttonContainer}>
          {gameState.gameState === GameState.IDLE || gameState.gameState === GameState.GAME_OVER ? (
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.primaryButton,
                pressed && styles.buttonPressed
              ]}
              onPress={initGame}
            >
              <Text style={styles.buttonText}>
                {gameState.gameState === GameState.GAME_OVER ? 'PLAY AGAIN' : 'START GAME'}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.primaryButton,
                pressed && styles.buttonPressed
              ]}
              onPress={togglePause}
            >
              <Text style={styles.buttonText}>
                {gameState.gameState === GameState.PLAYING ? 'PAUSE' : 'RESUME'}
              </Text>
            </Pressable>
          )}
        </View>

        {/* Reset button */}
        <View style={styles.buttonContainer}>
          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              styles.secondaryButton,
              pressed && styles.buttonPressed
            ]}
            onPress={resetGame}
          >
            <Text style={styles.buttonText}>RESET</Text>
          </Pressable>
        </View>
      </View>

      {/* Directional controls for better UX */}
      <View style={styles.directionalControls}>
        <View style={styles.directionalRow}>
          <Pressable
            style={({ pressed }) => [styles.directionButton, pressed && styles.buttonPressed]}
            onPress={() => changeDirection(Direction.UP)}
          >
            <Text style={styles.directionButtonText}>↑</Text>
          </Pressable>
        </View>
        <View style={styles.directionalRow}>
          <Pressable
            style={({ pressed }) => [styles.directionButton, pressed && styles.buttonPressed]}
            onPress={() => changeDirection(Direction.LEFT)}
          >
            <Text style={styles.directionButtonText}>←</Text>
          </Pressable>
          <View style={{ width: 60 }} />
          <Pressable
            style={({ pressed }) => [styles.directionButton, pressed && styles.buttonPressed]}
            onPress={() => changeDirection(Direction.RIGHT)}
          >
            <Text style={styles.directionButtonText}>→</Text>
          </Pressable>
        </View>
        <View style={styles.directionalRow}>
          <Pressable
            style={({ pressed }) => [styles.directionButton, pressed && styles.buttonPressed]}
            onPress={() => changeDirection(Direction.DOWN)}
          >
            <Text style={styles.directionButtonText}>↓</Text>
          </Pressable>
        </View>
      </View>

      {/* Game over overlay */}
      {gameState.gameState === GameState.GAME_OVER && (
        <Animated.View style={styles.overlay}>
          <View style={styles.gameOverContainer}>
            <Text style={[styles.gameOverText, { color: themeColors.text }]}>Game Over!</Text>
            <Text style={[styles.finalScoreText, { color: themeColors.text }]}>
              Your Score: {gameState.score}
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.primaryButton,
                pressed && styles.buttonPressed
              ]}
              onPress={initGame}
            >
              <Text style={styles.buttonText}>PLAY AGAIN</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}

      {/* Pause overlay */}
      {gameState.gameState === GameState.PAUSED && (
        <Animated.View style={styles.overlay}>
          <View style={styles.pauseContainer}>
            <Text style={[styles.pauseText, { color: themeColors.text }]}>Game Paused</Text>
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.primaryButton,
                pressed && styles.buttonPressed
              ]}
              onPress={togglePause}
            >
              <Text style={styles.buttonText}>RESUME</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  board: {
    marginVertical: 20,
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
    paddingHorizontal: 10,
  },
  scoreCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 12,
    borderRadius: 10,
    minWidth: 120,
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '90%',
    marginTop: 10,
  },
  buttonContainer: {
    flex: 1,
    alignItems: 'center',
  },
  actionButton: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 30,
    alignItems: 'center',
    minWidth: 130,
    marginHorizontal: 5,
  },
  primaryButton: {
    backgroundColor: '#22c55e',
  },
  secondaryButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  gameOverContainer: {
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
    width: '80%',
    maxWidth: 300,
  },
  gameOverText: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  finalScoreText: {
    fontSize: 18,
    marginBottom: 20,
    textAlign: 'center',
  },
  pauseContainer: {
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
    width: '80%',
    maxWidth: 300,
  },
  pauseText: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  directionalControls: {
    marginTop: 20,
    width: '60%',
    alignItems: 'center',
  },
  directionalRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 5,
  },
  directionButton: {
    backgroundColor: 'rgba(100,100,100,0.2)',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  directionButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
});