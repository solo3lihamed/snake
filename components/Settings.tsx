import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  Pressable,
} from 'react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { GAME_SPEEDS, Difficulty, THEME_COLORS } from '@/constants/game';

interface SettingsProps {
  difficulty: Difficulty;
  setDifficulty: (difficulty: Difficulty) => void;
  hapticsEnabled: boolean;
  toggleHaptics: () => void;
  onBack: () => void;
}

export default function Settings({ 
  difficulty, 
  setDifficulty, 
  hapticsEnabled, 
  toggleHaptics,
  onBack 
}: SettingsProps) {
  const colorScheme = useColorScheme();
  const themeColors = THEME_COLORS[colorScheme || 'light'];

  const difficultyOptions = [
    { value: Difficulty.EASY, label: 'Easy' },
    { value: Difficulty.MEDIUM, label: 'Medium' },
    { value: Difficulty.HARD, label: 'Hard' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <Text style={[styles.title, { color: themeColors.text }]}>Game Settings</Text>

      {/* Difficulty Settings */}
      <View style={styles.settingSection}>
        <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Difficulty</Text>
        <View style={styles.difficultyContainer}>
          {difficultyOptions.map((option) => (
            <Pressable
              key={option.value}
              style={[
                styles.difficultyButton,
                {
                  backgroundColor: 
                    difficulty === option.value 
                      ? themeColors.snake 
                      : themeColors.grid,
                  borderColor: themeColors.text,
                  borderWidth: 1,
                },
              ]}
              onPress={() => setDifficulty(option.value)}
            >
              <Text
                style={[
                  styles.difficultyText,
                  { 
                    color: 
                      difficulty === option.value 
                        ? 'white' 
                        : themeColors.text 
                  },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Haptic Feedback Toggle */}
      <View style={styles.settingSection}>
        <View style={styles.toggleContainer}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Haptic Feedback
          </Text>
          <Switch
            trackColor={{ false: '#767577', true: themeColors.snake }}
            thumbColor={hapticsEnabled ? 'white' : '#f4f3f4'}
            ios_backgroundColor="#3e3e3e"
            onValueChange={toggleHaptics}
            value={hapticsEnabled}
          />
        </View>
      </View>

      {/* Back Button */}
      <Pressable
        style={({ pressed }) => [
          styles.backButton,
          { backgroundColor: themeColors.snake },
          pressed && styles.buttonPressed,
        ]}
        onPress={onBack}
      >
        <Text style={styles.buttonText}>Back to Game</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  settingSection: {
    marginBottom: 30,
    padding: 15,
    borderRadius: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  difficultyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  difficultyButton: {
    flex: 1,
    padding: 12,
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: 'center',
  },
  difficultyText: {
    fontWeight: '600',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    alignItems: 'center',
    alignSelf: 'center',
    minWidth: 150,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  buttonPressed: {
    opacity: 0.7,
  },
});