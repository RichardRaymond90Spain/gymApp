// Import React - the core library for building user interfaces
import React from 'react';

// Import navigation components from React Navigation
// NavigationContainer: The main container that manages navigation state
import { NavigationContainer } from '@react-navigation/native';
// createStackNavigator: Creates a stack-based navigation (like a deck of cards)
import { createStackNavigator } from '@react-navigation/stack';

// Import StatusBar from Expo to control the device's status bar appearance
import { StatusBar } from 'expo-status-bar';

// Import our custom screen components
import HomeScreen from './screens/HomeScreen';
import WorkoutScreen from './screens/WorkoutScreen';
import TimerScreen from './screens/TimerScreen';

// Create a Stack Navigator - this handles the navigation between screens
// Think of it like a stack of cards where you can push new screens on top
const Stack = createStackNavigator();

// Main App component - this is the root of our entire application
export default function App() {
  return (
    // NavigationContainer wraps our entire app and provides navigation context
    // This is required for any app using React Navigation
    <NavigationContainer>
      {/* StatusBar controls the appearance of the device's status bar */}
      {/* style="light" makes the status bar text white (good for dark backgrounds) */}
      <StatusBar style="light" />
      
      {/* Stack.Navigator defines how screens are organized and navigated */}
      <Stack.Navigator
        initialRouteName="Home"  // The first screen to show when app starts
        screenOptions={{
          headerShown: false,    // Hide the default header (we'll use custom headers)
        }}
      >
        {/* Define our three main screens */}
        {/* Home screen - the main dashboard */}
        <Stack.Screen name="Home" component={HomeScreen} />
        
        {/* Workouts screen - shows individual workout days */}
        <Stack.Screen name="Workouts" component={WorkoutScreen} />
        
        {/* Timer screen - CrossFit and HIIT workout timer */}
        <Stack.Screen name="Timer" component={TimerScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
