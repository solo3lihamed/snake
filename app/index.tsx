import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
  useColorScheme,
} from 'react-native';
import { THEME_COLORS } from '@/constants/game';
import GameBoard from '@/components/GameBoard';

export default function Index() {
  const colorScheme = useColorScheme();
  const themeColors = THEME_COLORS[colorScheme || 'light'];
  
  const [showGame, setShowGame] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const handleScoreChange = (newScore: number) => {
    setScore(newScore);
  };

  const handleGameOver = (finalScore: number) => {
    if (finalScore > highScore) {
      setHighScore(finalScore);
    }
  };

  if (showGame) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
        <GameBoard 
          onScoreChange={handleScoreChange} 
          onGameOver={handleGameOver} 
        />
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            { backgroundColor: themeColors.food },
            pressed && styles.buttonPressed,
          ]}
          onPress={() => setShowGame(false)}
        >
          <Text style={styles.buttonText}>Back to Menu</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: themeColors.text }]}>Snake Game</Text>
        <Text style={[styles.subtitle, { color: themeColors.text }]}>
          Classic Snake with a modern twist
        </Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={[styles.statLabel, { color: themeColors.text }]}>Current Score</Text>
            <Text style={[styles.statValue, { color: themeColors.snake }]}>
              {score.toString().padStart(4, '0')}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statLabel, { color: themeColors.text }]}>High Score</Text>
            <Text style={[styles.statValue, { color: '#f59e0b' }]}>
              {highScore.toString().padStart(4, '0')}
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.mainButton,
            { backgroundColor: themeColors.snake },
            pressed && styles.buttonPressed,
          ]}
          onPress={() => setShowGame(true)}
        >
          <Text style={styles.buttonText}>Start Game</Text>
        </Pressable>

        <Text style={[styles.instructions, { color: themeColors.text, marginTop: 30 }]}>
          Swipe or use the directional buttons to control the snake.
          Eat the red food to grow and earn points!
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 40,
    textAlign: 'center',
    opacity: 0.7,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 40,
  },
  statCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 15,
    borderRadius: 10,
    minWidth: 120,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  mainButton: {
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 30,
    alignItems: 'center',
    minWidth: 180,
    marginVertical: 10,
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
    alignItems: 'center',
    minWidth: 140,
    alignSelf: 'center',
    margin: 10,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  instructions: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
});
