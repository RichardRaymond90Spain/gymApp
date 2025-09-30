// Import React and hooks for state management and lifecycle
import React, { useState, useEffect } from 'react';

// Import React Native components for building the UI
// View: A container component (like a div in web development)
// Text: For displaying text
// StyleSheet: For creating and organizing styles
// TouchableOpacity: A button that responds to touch with visual feedback
// ScrollView: A scrollable container for content that might overflow
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

// Import AsyncStorage for persistent data storage
import AsyncStorage from '@react-native-async-storage/async-storage';

// HomeScreen component - the main dashboard of our app
// { navigation } is a prop passed by React Navigation that allows us to navigate between screens
export default function HomeScreen({ navigation }) {
  // State to store the last completion dates for each workout day
  const [workoutDates, setWorkoutDates] = useState({});
  // State to store custom workout days
  const [customWorkoutDays, setCustomWorkoutDays] = useState([]);

  // Define our default workout data as a constant array
  // Each workout day has: id (unique identifier), name, number of exercises, and a color
  const defaultWorkoutDays = [
    { id: 1, name: 'Chest & Triceps', exercises: 6, color: '#FF6B6B' },    // Red
    { id: 2, name: 'Back & Biceps', exercises: 5, color: '#4ECDC4' },     // Teal
    { id: 3, name: 'Shoulders & Arms', exercises: 6, color: '#45B7D1' },  // Blue
    { id: 4, name: 'Legs & Core', exercises: 6, color: '#96CEB4' },       // Green
  ];

  // Combine default and custom workout days
  const allWorkoutDays = [...defaultWorkoutDays, ...customWorkoutDays];

  // Load workout completion dates and custom days when component mounts
  useEffect(() => {
    loadWorkoutDates();
    loadCustomWorkoutDays();
  }, []);

  // Refresh dates when screen comes into focus (when returning from workout screen)
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadWorkoutDates();
      loadCustomWorkoutDays();
    });

    return unsubscribe;
  }, [navigation]);

  // Function to load the last completion date for each workout day
  const loadWorkoutDates = async () => {
    const dates = {};
    for (const day of allWorkoutDays) {
      try {
        const savedData = await AsyncStorage.getItem(`workout_${day.id}`);
        if (savedData) {
          const exercises = JSON.parse(savedData);
          const completedExercises = exercises.filter(ex => ex.completed && ex.dateCompleted);
          if (completedExercises.length > 0) {
            // Get the most recent completion date
            const exerciseDates = completedExercises.map(ex => new Date(ex.dateCompleted));
            const mostRecent = new Date(Math.max(...exerciseDates));
            dates[day.id] = mostRecent.toISOString();
          }
        }
      } catch (error) {
        console.error(`Error loading workout data for day ${day.id}:`, error);
      }
    }
    setWorkoutDates(dates);
  };

  // Function to load custom workout days from storage
  const loadCustomWorkoutDays = async () => {
    try {
      const savedCustomDays = await AsyncStorage.getItem('customWorkoutDays');
      if (savedCustomDays) {
        setCustomWorkoutDays(JSON.parse(savedCustomDays));
      }
    } catch (error) {
      console.error('Error loading custom workout days:', error);
    }
  };

  // Function to save custom workout days to storage
  const saveCustomWorkoutDays = async (customDays) => {
    try {
      await AsyncStorage.setItem('customWorkoutDays', JSON.stringify(customDays));
    } catch (error) {
      console.error('Error saving custom workout days:', error);
    }
  };

  // Function to add a new custom workout day
  const addNewWorkoutDay = () => {
    // Find the highest ID in all workout days and add 1
    const maxId = allWorkoutDays.length > 0 ? Math.max(...allWorkoutDays.map(day => day.id)) : 0;
    
    // Available colors for custom workout days
    const customColors = ['#9B59B6', '#E67E22', '#1ABC9C', '#34495E', '#E91E63', '#FF9800'];
    const colorIndex = customWorkoutDays.length % customColors.length;
    
    const newWorkoutDay = {
      id: maxId + 1,
      name: 'Custom Workout',
      exercises: 0,
      color: customColors[colorIndex],
      isCustom: true
    };
    
    const updatedCustomDays = [...customWorkoutDays, newWorkoutDay];
    setCustomWorkoutDays(updatedCustomDays);
    saveCustomWorkoutDays(updatedCustomDays);
    
    // Navigate to the new workout day
    navigation.navigate('Workouts', { dayId: newWorkoutDay.id, dayName: newWorkoutDay.name });
  };

  // Function to delete a custom workout day
  const deleteCustomWorkoutDay = async (dayId) => {
    try {
      // Remove from custom days array
      const updatedCustomDays = customWorkoutDays.filter(day => day.id !== dayId);
      setCustomWorkoutDays(updatedCustomDays);
      saveCustomWorkoutDays(updatedCustomDays);
      
      // Also delete the workout data from storage
      await AsyncStorage.removeItem(`workout_${dayId}`);
      
      // Refresh the dates to update the display
      loadWorkoutDates();
    } catch (error) {
      console.error('Error deleting custom workout day:', error);
    }
  };

  // Helper function to format date for display (same as WorkoutScreen)
  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const now = new Date();
    
    // Reset time to start of day for accurate day comparison
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const exerciseDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    
    const diffTime = today - exerciseDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  // The JSX return statement - this is what gets rendered on screen
  return (
    // ScrollView allows the content to scroll if it doesn't fit on screen
    <ScrollView style={styles.container}>
      {/* Header section with app title and subtitle */}
      <View style={styles.header}>
        <Text style={styles.title}>Gym Tracker</Text>
        <Text style={styles.subtitle}>Your 4-Day Workout Split</Text>
      </View>

      {/* Container for workout day cards */}
      <View style={styles.workoutGrid}>
        {/* Use map() to create a TouchableOpacity for each workout day */}
        {/* map() iterates through the allWorkoutDays array and creates a component for each item */}
        {allWorkoutDays.map((day) => (
          <View key={day.id} style={[styles.workoutCard, { backgroundColor: day.color }]}>
            <TouchableOpacity
              style={styles.workoutCardContent}
              // onPress navigates to the Workouts screen with the day's data
              onPress={() => navigation.navigate('Workouts', { dayId: day.id, dayName: day.name })}
            >
              <Text style={styles.dayNumber}>Day {day.id}</Text>
              <Text style={styles.dayName}>{day.name}</Text>
              <Text style={styles.exerciseCount}>{day.exercises} exercises</Text>
              {/* Show last completion date if available */}
              {workoutDates[day.id] && (
                <Text style={styles.lastCompletedText}>
                  Last done: {formatDate(workoutDates[day.id])}
                </Text>
              )}
            </TouchableOpacity>
            
            {/* Show delete button only for custom workout days */}
            {day.isCustom && (
              <TouchableOpacity 
                style={styles.deleteDayButton}
                onPress={() => deleteCustomWorkoutDay(day.id)}
              >
                <Text style={styles.deleteDayButtonText}>×</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
        
        {/* Add Day Button */}
        <TouchableOpacity 
          style={styles.addDayButton}
          onPress={addNewWorkoutDay}
        >
          <Text style={styles.addDayButtonText}>+ Add Custom Workout Day</Text>
        </TouchableOpacity>
      </View>

      {/* Timer section */}
      <View style={styles.timerContainer}>
        <TouchableOpacity 
          style={styles.timerBox}
          onPress={() => navigation.navigate('Timer')}
        >
          <Text style={styles.timerTitle}>⏱️ Workout Timer</Text>
          <Text style={styles.timerSubtitle}>CrossFit & HIIT Timer</Text>
        </TouchableOpacity>
      </View>

      {/* Stats section showing quick overview */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>Quick Stats</Text>
        <View style={styles.statsRow}>
          {/* Individual stat items */}
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{allWorkoutDays.length}</Text>
            <Text style={styles.statLabel}>Workout Days</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>23+</Text>
            <Text style={styles.statLabel}>Total Exercises</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

// StyleSheet.create() creates a stylesheet object with all our component styles
// This is more efficient than inline styles and allows for better organization
const styles = StyleSheet.create({
  // Main container style - takes up full screen with light gray background
  container: {
    flex: 1,                    // flex: 1 makes it take up all available space
    backgroundColor: '#f8f9fa', // Light gray background
  },
  
  // Header section styling - dark background with padding
  header: {
    padding: 20,                // 20 pixels of padding on all sides
    paddingTop: 60,             // Extra padding at top to account for status bar
    backgroundColor: '#2c3e50', // Dark blue-gray background
  },
  
  // Main title styling
  title: {
    fontSize: 28,               // Large font size
    fontWeight: 'bold',         // Bold text
    color: 'white',             // White text color
    textAlign: 'center',        // Center the text
  },
  
  // Subtitle styling
  subtitle: {
    fontSize: 16,               // Medium font size
    color: '#bdc3c7',           // Light gray color
    textAlign: 'center',        // Center the text
    marginTop: 5,               // Small margin above the text
  },
  
  // Container for workout cards
  workoutGrid: {
    padding: 20,                // Padding around the grid
    gap: 15,                    // Space between cards
  },
  
  // Individual workout card styling
  workoutCard: {
    padding: 20,                // Internal padding
    borderRadius: 15,           // Rounded corners
    // Shadow properties for iOS
    shadowColor: '#000',        // Shadow color
    shadowOffset: {
      width: 0,                 // No horizontal offset
      height: 2,                // 2 pixels down
    },
    shadowOpacity: 0.1,         // 10% opacity shadow
    shadowRadius: 3.84,         // Blur radius
    // Elevation for Android shadow
    elevation: 5,               // Android shadow depth
  },
  
  // Day number text styling
  dayNumber: {
    fontSize: 18,               // Medium-large font
    fontWeight: 'bold',         // Bold text
    color: 'white',             // White text
    marginBottom: 5,            // Space below
  },
  
  // Day name text styling
  dayName: {
    fontSize: 16,               // Medium font
    color: 'white',             // White text
    marginBottom: 5,            // Space below
  },
  
  // Exercise count text styling
  exerciseCount: {
    fontSize: 14,               // Small font
    color: 'rgba(255,255,255,0.8)', // Semi-transparent white
  },
  
  // Last completed date text styling
  lastCompletedText: {
    fontSize: 12,               // Very small font
    color: 'rgba(255,255,255,0.9)', // Slightly more opaque white
    fontStyle: 'italic',        // Italic text
    marginTop: 3,               // Small space above
  },
  
  // Add day button styling
  addDayButton: {
    margin: 20,
    marginTop: 10,
    padding: 16,
    backgroundColor: '#3498db',
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  addDayButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Workout card content styling
  workoutCardContent: {
    flex: 1,
  },
  
  // Delete day button styling
  deleteDayButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteDayButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  // Timer section styling
  timerContainer: {
    margin: 20,
  },
  timerBox: {
    backgroundColor: '#2c3e50',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  timerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  timerSubtitle: {
    fontSize: 14,
    color: '#bdc3c7',
  },
  
  // Stats container styling
  statsContainer: {
    margin: 20,                 // Margin around the container
    padding: 20,                // Internal padding
    backgroundColor: 'white',   // White background
    borderRadius: 15,           // Rounded corners
    // Shadow properties
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  
  // Stats title styling
  statsTitle: {
    fontSize: 18,               // Medium-large font
    fontWeight: 'bold',         // Bold text
    color: '#2c3e50',           // Dark blue-gray
    marginBottom: 15,           // Space below
    textAlign: 'center',        // Center text
  },
  
  // Row containing stat items
  statsRow: {
    flexDirection: 'row',       // Arrange children horizontally
    justifyContent: 'space-around', // Distribute space evenly
  },
  
  // Individual stat item container
  statItem: {
    alignItems: 'center',       // Center children horizontally
  },
  
  // Stat number styling
  statNumber: {
    fontSize: 24,               // Large font
    fontWeight: 'bold',         // Bold text
    color: '#3498db',           // Blue color
  },
  
  // Stat label styling
  statLabel: {
    fontSize: 14,               // Small font
    color: '#7f8c8d',           // Gray color
    marginTop: 5,               // Space above
  },
});
