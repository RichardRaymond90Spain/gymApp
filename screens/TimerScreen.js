// Import React and hooks for state management and lifecycle
import React, { useState, useEffect, useRef } from 'react';

// Import React Native components for building the UI
import { 
  View,           // Container component
  Text,           // Text display component
  StyleSheet,     // For styling
  TouchableOpacity, // Touchable button component
  TextInput,      // Input field for text
  Alert,          // For showing alerts/dialogs
  ScrollView,     // Scrollable container
  Dimensions,     // For getting screen dimensions
} from 'react-native';

// TimerScreen component - CrossFit and HIIT workout timer
// { navigation } is a prop passed by React Navigation that allows us to navigate between screens
export default function TimerScreen({ navigation }) {
  // State variables for timer functionality
  const [isRunning, setIsRunning] = useState(false);        // Whether timer is currently running
  const [timeLeft, setTimeLeft] = useState(0);             // Time remaining in current interval
  const [workTime, setWorkTime] = useState(30);            // Work interval duration (seconds)
  const [restTime, setRestTime] = useState(10);            // Rest interval duration (seconds)
  const [rounds, setRounds] = useState(8);                 // Number of rounds
  const [currentRound, setCurrentRound] = useState(1);     // Current round number
  const [isWorkPhase, setIsWorkPhase] = useState(true);    // Whether currently in work or rest phase
  const [isCompleted, setIsCompleted] = useState(false);   // Whether all rounds are completed
  const [orientation, setOrientation] = useState('portrait'); // Screen orientation
  
  // Reference to the timer interval
  const intervalRef = useRef(null);

  // useEffect hook to detect orientation changes
  useEffect(() => {
    const updateOrientation = () => {
      const { width, height } = Dimensions.get('window');
      setOrientation(width > height ? 'landscape' : 'portrait');
    };

    // Set initial orientation
    updateOrientation();

    // Listen for orientation changes
    const subscription = Dimensions.addEventListener('change', updateOrientation);

    return () => subscription?.remove();
  }, []);

  // useEffect hook to handle timer logic
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      // Start the timer countdown
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            // Time is up, switch phases or complete workout
            handlePhaseComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      // Stop the timer
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    // Cleanup function to clear interval when component unmounts
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  // Function to handle when a phase (work/rest) is completed
  const handlePhaseComplete = () => {
    if (isWorkPhase) {
      // Work phase completed, switch to rest
      if (currentRound < rounds) {
        setIsWorkPhase(false);
        setTimeLeft(restTime);
      } else {
        // All rounds completed
        setIsCompleted(true);
        setIsRunning(false);
        Alert.alert('Workout Complete!', `Great job! You completed ${rounds} rounds.`);
      }
    } else {
      // Rest phase completed, switch to work for next round
      setCurrentRound(prev => prev + 1);
      setIsWorkPhase(true);
      setTimeLeft(workTime);
    }
  };

  // Function to start/pause the timer
  const toggleTimer = () => {
    if (isCompleted) {
      // Reset the workout
      resetWorkout();
    } else {
      setIsRunning(!isRunning);
    }
  };

  // Function to reset the workout
  const resetWorkout = () => {
    setIsRunning(false);
    setCurrentRound(1);
    setIsWorkPhase(true);
    setTimeLeft(workTime);
    setIsCompleted(false);
  };

  // Function to format time display (MM:SS)
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Function to update settings and reset timer
  const updateSettings = () => {
    if (isRunning) {
      Alert.alert('Timer Running', 'Please stop the timer before changing settings.');
      return;
    }
    setTimeLeft(isWorkPhase ? workTime : restTime);
    setIsCompleted(false);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header section with back button and title */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Workout Timer</Text>
        <Text style={styles.subtitle}>CrossFit & HIIT Timer</Text>
      </View>

      {/* Main timer display */}
      <View style={[
        orientation === 'landscape' ? styles.timerDisplayLandscape : styles.timerDisplay, 
        isWorkPhase ? styles.workBackground : styles.restBackground
      ]}>
        <Text style={orientation === 'landscape' ? styles.phaseTextLandscape : styles.phaseText}>
          {isCompleted ? 'COMPLETE!' : (isWorkPhase ? 'WORK' : 'REST')}
        </Text>
        <Text style={orientation === 'landscape' ? styles.timeTextLandscape : styles.timeText}>
          {formatTime(timeLeft)}
        </Text>
        <Text style={orientation === 'landscape' ? styles.roundTextLandscape : styles.roundText}>
          Round {currentRound} of {rounds}
        </Text>
      </View>

      {/* Control buttons */}
      <View style={orientation === 'landscape' ? styles.controlsContainerLandscape : styles.controlsContainer}>
        <TouchableOpacity 
          style={[styles.controlButton, isRunning ? styles.pauseButton : styles.startButton]}
          onPress={toggleTimer}
        >
          <Text style={styles.controlButtonText}>
            {isCompleted ? 'Reset' : (isRunning ? 'Pause' : 'Start')}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.controlButton, styles.resetButton]}
          onPress={resetWorkout}
        >
          <Text style={styles.controlButtonText}>Reset</Text>
        </TouchableOpacity>
      </View>

      {/* Settings section */}
      <View style={styles.settingsContainer}>
        <Text style={styles.settingsTitle}>Timer Settings</Text>
        
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Work Time (seconds):</Text>
          <TextInput
            style={styles.settingInput}
            value={workTime.toString()}
            onChangeText={(text) => {
              const value = parseInt(text) || 30;
              setWorkTime(value);
              if (!isRunning && isWorkPhase) {
                setTimeLeft(value);
              }
            }}
            keyboardType="numeric"
            editable={!isRunning}
          />
        </View>

        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Rest Time (seconds):</Text>
          <TextInput
            style={styles.settingInput}
            value={restTime.toString()}
            onChangeText={(text) => {
              const value = parseInt(text) || 10;
              setRestTime(value);
              if (!isRunning && !isWorkPhase) {
                setTimeLeft(value);
              }
            }}
            keyboardType="numeric"
            editable={!isRunning}
          />
        </View>

        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Rounds:</Text>
          <TextInput
            style={styles.settingInput}
            value={rounds.toString()}
            onChangeText={(text) => {
              const value = parseInt(text) || 8;
              setRounds(value);
            }}
            keyboardType="numeric"
            editable={!isRunning}
          />
        </View>
      </View>

      {/* Quick preset buttons */}
      <View style={styles.presetsContainer}>
        <Text style={styles.presetsTitle}>Quick Presets</Text>
        <View style={styles.presetsRow}>
          <TouchableOpacity 
            style={styles.presetButton}
            onPress={() => {
              if (!isRunning) {
                setWorkTime(20);
                setRestTime(10);
                setRounds(8);
                setTimeLeft(20);
                setIsWorkPhase(true);
                setCurrentRound(1);
                setIsCompleted(false);
              }
            }}
          >
            <Text style={styles.presetButtonText}>Tabata</Text>
            <Text style={styles.presetSubtext}>20s/10s x8</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.presetButton}
            onPress={() => {
              if (!isRunning) {
                setWorkTime(45);
                setRestTime(15);
                setRounds(10);
                setTimeLeft(45);
                setIsWorkPhase(true);
                setCurrentRound(1);
                setIsCompleted(false);
              }
            }}
          >
            <Text style={styles.presetButtonText}>HIIT</Text>
            <Text style={styles.presetSubtext}>45s/15s x10</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.presetButton}
            onPress={() => {
              if (!isRunning) {
                setWorkTime(60);
                setRestTime(30);
                setRounds(5);
                setTimeLeft(60);
                setIsWorkPhase(true);
                setCurrentRound(1);
                setIsCompleted(false);
              }
            }}
          >
            <Text style={styles.presetButtonText}>AMRAP</Text>
            <Text style={styles.presetSubtext}>60s/30s x5</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

// StyleSheet.create() creates a stylesheet object with all our component styles
const styles = StyleSheet.create({
  // Main container style - takes up full screen with light gray background
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  
  // Header section styling - dark background with padding
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#2c3e50',
  },
  backButton: {
    marginBottom: 10,
  },
  backButtonText: {
    color: '#3498db',
    fontSize: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#bdc3c7',
    textAlign: 'center',
    marginTop: 5,
  },
  
  // Timer display styling
  timerDisplay: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  timerDisplayLandscape: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    margin: 10,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  workBackground: {
    backgroundColor: '#27ae60', // Green for work
  },
  restBackground: {
    backgroundColor: '#e74c3c', // Red for rest
  },
  phaseText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
  },
  phaseTextLandscape: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  timeText: {
    fontSize: 72,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
  },
  timeTextLandscape: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  roundText: {
    fontSize: 18,
    color: 'white',
  },
  roundTextLandscape: {
    fontSize: 16,
    color: 'white',
  },
  
  // Controls styling
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
  },
  controlsContainerLandscape: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
  },
  controlButton: {
    padding: 15,
    borderRadius: 10,
    minWidth: 100,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#27ae60',
  },
  pauseButton: {
    backgroundColor: '#e74c3c',
  },
  resetButton: {
    backgroundColor: '#95a5a6',
  },
  controlButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  
  // Settings styling
  settingsContainer: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  settingsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
    textAlign: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  settingLabel: {
    fontSize: 16,
    color: '#2c3e50',
    flex: 1,
  },
  settingInput: {
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    width: 80,
    textAlign: 'center',
  },
  
  // Presets styling
  presetsContainer: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  presetsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
    textAlign: 'center',
  },
  presetsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  presetButton: {
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    minWidth: 80,
  },
  presetButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  presetSubtext: {
    color: 'white',
    fontSize: 12,
    marginTop: 2,
  },
});
