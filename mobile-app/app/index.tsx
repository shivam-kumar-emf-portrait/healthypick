import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
// import { Audio } from 'expo-av'; // We will mock this or handle it cleanly if the file is missing

export default function SplashScreen() {
  const router = useRouter();
  const progressAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  
  const [displayText, setDisplayText] = useState('');
  const fullText = "HealthyPick";
  const [loadingComplete, setLoadingComplete] = useState(false);

  useEffect(() => {
    // 1. Animate Progress Bar
    Animated.timing(progressAnim, {
      toValue: 100,
      duration: 1500, // 1.5 seconds loading
      useNativeDriver: false,
    }).start(() => {
      setLoadingComplete(true);
    });
  }, []);

  useEffect(() => {
    // 2. Typewriter Effect
    if (loadingComplete) {
      let index = 0;
      const interval = setInterval(() => {
        if (index < fullText.length) {
          setDisplayText(fullText.slice(0, index + 1));
          // We can try to play a click sound here if available
          // playClickSound();
          index++;
        } else {
          clearInterval(interval);
          // 3. Fade out and navigate to main tabs
          setTimeout(() => {
            Animated.timing(opacityAnim, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }).start(() => {
              router.replace('/(tabs)');
            });
          }, 800);
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [loadingComplete]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.content, { opacity: opacityAnim }]}>
        {!loadingComplete ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>loading...</Text>
            <View style={styles.progressBarBackground}>
              <Animated.View style={[styles.progressBarFill, { width: progressWidth }]} />
            </View>
          </View>
        ) : (
          <View style={styles.titleContainer}>
            <Text style={styles.titleText}>{displayText}</Text>
            <View style={styles.cursor} />
          </View>
        )}
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a', // Dark theme matching the reference
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  loadingContainer: {
    width: '80%',
    alignItems: 'center',
  },
  loadingText: {
    color: '#34d399',
    fontSize: 16,
    marginBottom: 12,
    fontFamily: 'monospace', // Or a custom font
  },
  progressBarBackground: {
    width: '100%',
    height: 12,
    backgroundColor: '#1e293b',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#34d399',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#34d399',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleText: {
    color: '#34d399',
    fontSize: 36,
    fontWeight: 'bold',
  },
  cursor: {
    width: 3,
    height: 36,
    backgroundColor: '#34d399',
    marginLeft: 4,
    opacity: 0.8,
  },
});
