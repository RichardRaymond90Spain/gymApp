# 🏋️ Gym Tracker App - Complete Tutorial

## 📚 Table of Contents
1. [Project Overview](#project-overview)
2. [What We Built](#what-we-built)
3. [Technical Stack](#technical-stack)
4. [File Structure](#file-structure)
5. [Code Walkthrough](#code-walkthrough)
6. [Key Concepts Explained](#key-concepts-explained)
7. [How to Run the App](#how-to-run-the-app)
8. [Platform Compatibility](#platform-compatibility)
9. [Learning Objectives](#learning-objectives)

---

## 🎯 Project Overview

We built a **React Native Expo** gym tracking app that helps you manage your workout routine. The app includes:

- **Workout Tracking** - 4-day split with customizable exercises
- **CrossFit Timer** - HIIT and Tabata workout timer
- **Progress Tracking** - Save completion dates and compare sessions
- **Custom Workouts** - Add your own workout days and exercises
- **Data Persistence** - All data saved locally on your device

**Platform Status:**
- ✅ **Android** - Fully tested and working
- ❌ **Web** - Not working (React Native limitations)
- ❓ **iOS** - Not tested (should work with Expo)

---

## 🏗️ What We Built

### **Core Features:**

#### **1. Home Dashboard**
- ✅ **Workout Day Cards** - Visual overview of your 4-day split
- ✅ **Completion Tracking** - Shows last completed date for each day
- ✅ **Custom Workout Days** - Add unlimited custom workout days
- ✅ **Delete Custom Days** - Remove custom workout days with confirmation
- ✅ **Workout Timer Access** - Direct link to CrossFit timer
- ✅ **Quick Stats** - Overview of total workout days and exercises

#### **2. Workout Tracking**
- ✅ **4 Default Workout Days** - Chest & Triceps, Back & Biceps, Shoulders & Arms, Legs & Core
- ✅ **Exercise Management** - Edit name, weight, unit (kg/lbs), sets, and reps
- ✅ **Progress Tracking** - Mark exercises complete with date tracking
- ✅ **Custom Exercises** - Add unlimited custom exercises to any workout
- ✅ **Delete Custom Exercises** - Remove custom exercises
- ✅ **Completion Dates** - Shows "Today", "Yesterday", or specific dates
- ✅ **Workout Completion** - Complete workout button when all exercises done

#### **3. CrossFit Timer**
- ✅ **Work/Rest Intervals** - Customizable work and rest periods
- ✅ **Round Tracking** - Set number of rounds (1-99)
- ✅ **Visual Feedback** - Green background for work, red for rest
- ✅ **Control Buttons** - Start/Pause and Reset buttons
- ✅ **Quick Presets** - Tabata, HIIT, and AMRAP presets
- ✅ **Responsive Design** - Adapts to portrait and landscape orientations
- ✅ **Custom Settings** - Adjust work time, rest time, and rounds

### **Default Workout Plan:**
- **Day 1**: Chest & Triceps (6 exercises)
- **Day 2**: Back & Biceps (5 exercises)  
- **Day 3**: Shoulders & Arms (6 exercises)
- **Day 4**: Legs & Core (6 exercises)

---

## 🛠️ Technical Stack

### **Core Technologies:**
- **React Native** - Cross-platform mobile development
- **Expo** - Development platform and tools
- **React Navigation** - Screen navigation
- **AsyncStorage** - Local data persistence

### **Key Libraries:**
```json
{
  "@react-navigation/native": "^6.x",
  "@react-navigation/stack": "^6.x",
  "react-native-screens": "^3.x",
  "react-native-safe-area-context": "^4.x",
  "@react-native-async-storage/async-storage": "^1.x"
}
```

---

## 📁 File Structure

```
gym-app/
├── App.js                 # Main app component with navigation
├── screens/
│   ├── HomeScreen.js      # Dashboard with workout cards and timer access
│   ├── WorkoutScreen.js   # Individual workout day with exercises
│   └── TimerScreen.js     # CrossFit/HIIT workout timer
├── assets/                # App icons and images
├── package.json           # Dependencies and scripts
├── app.json              # Expo configuration
└── TUTORIAL.md           # This comprehensive tutorial
```

---

## 🔍 Code Walkthrough

### **1. App.js - Navigation Setup**

```javascript
// Main App component - the root of our entire application
export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Workouts" component={WorkoutScreen} />
        <Stack.Screen name="Timer" component={TimerScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

**What this does:**
- Sets up navigation between 3 screens (Home, Workouts, Timer)
- Defines the initial screen (Home)
- Hides default headers (we use custom ones)
- Wraps everything in NavigationContainer

### **2. HomeScreen.js - Enhanced Dashboard**

```javascript
export default function HomeScreen({ navigation }) {
  const [workoutDates, setWorkoutDates] = useState({});
  const [customWorkoutDays, setCustomWorkoutDays] = useState([]);

  const defaultWorkoutDays = [
    { id: 1, name: 'Chest & Triceps', exercises: 6, color: '#FF6B6B' },
    { id: 2, name: 'Back & Biceps', exercises: 5, color: '#4ECDC4' },
    // ... more workout days
  ];

  const allWorkoutDays = [...defaultWorkoutDays, ...customWorkoutDays];

  // Load completion dates for all workout days
  const loadWorkoutDates = async () => {
    const dates = {};
    for (const day of allWorkoutDays) {
      try {
        const savedData = await AsyncStorage.getItem(`workout_${day.id}`);
        if (savedData) {
          const exercises = JSON.parse(savedData);
          const completedExercises = exercises.filter(ex => ex.completed && ex.dateCompleted);
          if (completedExercises.length > 0) {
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

  // Add new custom workout day
  const addNewWorkoutDay = () => {
    const maxId = allWorkoutDays.length > 0 ? Math.max(...allWorkoutDays.map(day => day.id)) : 0;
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
    
    navigation.navigate('Workouts', { dayId: newWorkoutDay.id, dayName: newWorkoutDay.name });
  };

  // Delete custom workout day
  const deleteCustomWorkoutDay = async (dayId) => {
    try {
      const updatedCustomDays = customWorkoutDays.filter(day => day.id !== dayId);
      setCustomWorkoutDays(updatedCustomDays);
      saveCustomWorkoutDays(updatedCustomDays);
      
      await AsyncStorage.removeItem(`workout_${dayId}`);
      loadWorkoutDates();
    } catch (error) {
      console.error('Error deleting custom workout day:', error);
    }
  };
}
```

**Key Features:**
- **Completion Date Tracking** - Shows when each workout was last completed
- **Custom Workout Days** - Add unlimited custom workout days with rotating colors
- **Delete Functionality** - Remove custom workout days and their data
- **Timer Access** - Direct navigation to CrossFit timer
- **Data Persistence** - All custom days saved to AsyncStorage

### **3. WorkoutScreen.js - Advanced Exercise Management**

```javascript
export default function WorkoutScreen({ route, navigation }) {
  const { dayId, dayName } = route.params;
  const [exercises, setExercises] = useState([]);
  const [editingExercise, setEditingExercise] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Toggle exercise completion with date tracking
  const toggleExerciseComplete = (exerciseId) => {
    const updatedExercises = exercises.map(exercise => {
      if (exercise.id === exerciseId) {
        const isCompleting = !exercise.completed;
        return {
          ...exercise,
          completed: isCompleting,
          dateCompleted: isCompleting ? new Date().toISOString() : null
        };
      }
      return exercise;
    });
    setExercises(updatedExercises);
    saveWorkoutData(updatedExercises);
  };

  // Add new custom exercise
  const addNewExercise = () => {
    const maxId = exercises.length > 0 ? Math.max(...exercises.map(ex => ex.id)) : 0;
    const newExercise = {
      id: maxId + 1,
      name: 'New Exercise',
      sets: 3,
      reps: '8-12',
      weight: '',
      unit: 'lbs',
      completed: false,
      dateCompleted: null,
      isCustom: true
    };
    
    const updatedExercises = [...exercises, newExercise];
    setExercises(updatedExercises);
    saveWorkoutData(updatedExercises);
    
    setEditingExercise(newExercise);
    setModalVisible(true);
  };

  // Delete custom exercise
  const deleteCustomExercise = (exerciseId) => {
    const updatedExercises = exercises.filter(exercise => exercise.id !== exerciseId);
    setExercises(updatedExercises);
    saveWorkoutData(updatedExercises);
  };

  // Smart date formatting
  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const now = new Date();
    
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
}
```

**Key Features:**
- **Date Tracking** - Records exact completion date for each exercise
- **Smart Date Display** - Shows "Today", "Yesterday", or specific dates
- **Custom Exercises** - Add unlimited custom exercises to any workout
- **Exercise Editing** - Edit name, weight, unit (kg/lbs), sets, and reps
- **Delete Custom Exercises** - Remove custom exercises with confirmation
- **Workout Completion** - Complete workout button when all exercises done
- **Bottom Spacing** - Proper spacing to prevent button overlap

### **4. TimerScreen.js - CrossFit Timer**

```javascript
export default function TimerScreen({ navigation }) {
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [workTime, setWorkTime] = useState(30);
  const [restTime, setRestTime] = useState(10);
  const [rounds, setRounds] = useState(8);
  const [currentRound, setCurrentRound] = useState(1);
  const [isWorkPhase, setIsWorkPhase] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [orientation, setOrientation] = useState('portrait');

  // Orientation detection
  useEffect(() => {
    const updateOrientation = () => {
      const { width, height } = Dimensions.get('window');
      setOrientation(width > height ? 'landscape' : 'portrait');
    };

    updateOrientation();
    const subscription = Dimensions.addEventListener('change', updateOrientation);
    return () => subscription?.remove();
  }, []);

  // Main timer logic
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            // Phase transition
            if (isWorkPhase) {
              setIsWorkPhase(false);
              return restTime;
            } else {
              if (currentRound < rounds) {
                setCurrentRound(prevRound => prevRound + 1);
                setIsWorkPhase(true);
                return workTime;
              } else {
                setIsCompleted(true);
                setIsRunning(false);
                return 0;
              }
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, timeLeft, isWorkPhase, currentRound, rounds, workTime, restTime]);

  // Apply preset configurations
  const applyPreset = (presetWork, presetRest, presetRounds) => {
    setWorkTime(presetWork);
    setRestTime(presetRest);
    setRounds(presetRounds);
    setIsRunning(false);
    setCurrentRound(1);
    setIsWorkPhase(true);
    setTimeLeft(presetWork);
    setIsCompleted(false);
  };
}
```

**Key Features:**
- **Work/Rest Intervals** - Customizable work and rest periods
- **Round Tracking** - Set number of rounds (1-99)
- **Visual Feedback** - Green background for work, red for rest
- **Control Buttons** - Start/Pause and Reset buttons side-by-side
- **Quick Presets** - Tabata (20s/10s), HIIT (45s/15s), AMRAP (60s/30s)
- **Responsive Design** - Adapts to portrait and landscape orientations
- **Custom Settings** - Adjust work time, rest time, and rounds
- **Completion Alert** - Shows alert when workout is complete

---

## 🧠 Key Concepts Explained

### **1. Advanced State Management**

#### **Complex State Updates:**
```javascript
const toggleExerciseComplete = (exerciseId) => {
  const updatedExercises = exercises.map(exercise => {
    if (exercise.id === exerciseId) {
      const isCompleting = !exercise.completed;
      return {
        ...exercise,
        completed: isCompleting,
        dateCompleted: isCompleting ? new Date().toISOString() : null
      };
    }
    return exercise;
  });
  setExercises(updatedExercises);
  saveWorkoutData(updatedExercises);
};
```
- Uses `map()` to create new array with updated exercise
- Conditionally sets `dateCompleted` based on completion status
- Immediately saves to AsyncStorage for persistence

#### **Array Filtering:**
```javascript
const deleteCustomExercise = (exerciseId) => {
  const updatedExercises = exercises.filter(exercise => exercise.id !== exerciseId);
  setExercises(updatedExercises);
  saveWorkoutData(updatedExercises);
};
```
- Uses `filter()` to remove specific exercise
- Creates new array without the deleted exercise
- Maintains immutability for React state updates

### **2. Date Handling**

#### **Smart Date Formatting:**
```javascript
const formatDate = (dateString) => {
  if (!dateString) return null;
  const date = new Date(dateString);
  const now = new Date();
  
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const exerciseDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  
  const diffTime = today - exerciseDate;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  else if (diffDays === 1) return 'Yesterday';
  else if (diffDays < 7) return `${diffDays} days ago`;
  else return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
```
- Compares dates without time components
- Returns user-friendly relative dates
- Handles edge cases for different time periods

### **3. Timer Logic**

#### **Interval Management:**
```javascript
useEffect(() => {
  if (isRunning && timeLeft > 0) {
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
  }
  return () => clearInterval(intervalRef.current);
}, [isRunning, timeLeft]);
```
- Uses `useRef` to store interval reference
- Cleans up interval on component unmount
- Prevents memory leaks and multiple intervals

#### **Phase Transitions:**
```javascript
if (timeLeft <= 1) {
  if (isWorkPhase) {
    setIsWorkPhase(false);
    return restTime;
  } else {
    if (currentRound < rounds) {
      setCurrentRound(prevRound => prevRound + 1);
      setIsWorkPhase(true);
      return workTime;
    } else {
      setIsCompleted(true);
      setIsRunning(false);
      return 0;
    }
  }
}
```
- Handles work-to-rest transitions
- Manages round progression
- Detects workout completion

### **4. Responsive Design**

#### **Orientation Detection:**
```javascript
useEffect(() => {
  const updateOrientation = () => {
    const { width, height } = Dimensions.get('window');
    setOrientation(width > height ? 'landscape' : 'portrait');
  };

  updateOrientation();
  const subscription = Dimensions.addEventListener('change', updateOrientation);
  return () => subscription?.remove();
}, []);
```
- Detects screen orientation changes
- Updates state when device rotates
- Cleans up event listener on unmount

#### **Conditional Styling:**
```javascript
<View style={[
  orientation === 'landscape' ? styles.timerDisplayLandscape : styles.timerDisplay, 
  isWorkPhase ? styles.workBackground : styles.restBackground
]}>
```
- Combines multiple conditional styles
- Adapts layout based on orientation
- Changes colors based on timer phase

### **5. Data Persistence**

#### **Custom Data Management:**
```javascript
const saveCustomWorkoutDays = async (customDays) => {
  try {
    await AsyncStorage.setItem('customWorkoutDays', JSON.stringify(customDays));
  } catch (error) {
    console.error('Error saving custom workout days:', error);
  }
};
```
- Saves custom workout days separately
- Handles errors gracefully
- Uses JSON serialization for complex data

#### **Data Cleanup:**
```javascript
const deleteCustomWorkoutDay = async (dayId) => {
  const updatedCustomDays = customWorkoutDays.filter(day => day.id !== dayId);
  setCustomWorkoutDays(updatedCustomDays);
  saveCustomWorkoutDays(updatedCustomDays);
  
  await AsyncStorage.removeItem(`workout_${dayId}`);
  loadWorkoutDates();
};
```
- Removes custom workout day from state
- Deletes associated workout data
- Refreshes completion dates

---

## 🚀 How to Run the App

### **Prerequisites:**
1. **Node.js** installed (version 16 or higher)
2. **Expo CLI** installed (`npm install -g @expo/cli`)
3. **Expo Go app** on your phone (for testing)

### **Setup Steps:**

1. **Navigate to project directory:**
   ```bash
   cd gym-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm start
   ```

4. **Run on device:**
   - **Android Phone**: Scan QR code with Expo Go app
   - **Web Browser**: Press `w` in terminal (limited functionality)
   - **Android Emulator**: Press `a` in terminal
   - **iOS Simulator**: Press `i` in terminal (Mac only)

### **Testing the App:**

1. **Home Screen**: View workout cards and completion dates
2. **Add Custom Workout**: Tap "Add Custom Workout Day"
3. **Workout Screen**: Edit exercises and mark complete
4. **Add Custom Exercise**: Tap "Add Custom Exercise"
5. **Timer Screen**: Test CrossFit timer with presets
6. **Orientation**: Rotate phone to test responsive design

---

## 📱 Platform Compatibility

### **Tested Platforms:**
- ✅ **Android** - Fully functional on all devices
- ❌ **Web** - Not working (React Native limitations)
- ❓ **iOS** - Not tested (should work with Expo)

### **Known Issues:**
- **Web Platform**: React Native components don't work in web browsers
- **iOS**: Not tested but should work with Expo Go app
- **AsyncStorage**: Works on all mobile platforms

### **Recommended Testing:**
1. **Primary**: Android device with Expo Go
2. **Secondary**: iOS device with Expo Go (if available)
3. **Avoid**: Web browser testing

---

## 📖 Learning Objectives

After completing this tutorial, you should understand:

### **Advanced React Native Concepts:**
- ✅ Complex state management with multiple useState hooks
- ✅ Advanced useEffect patterns with cleanup
- ✅ Custom hooks and refs for timer functionality
- ✅ Conditional rendering and styling
- ✅ Event handling and user interactions
- ✅ Error handling and data validation

### **Navigation & Routing:**
- ✅ Multi-screen navigation setup
- ✅ Parameter passing between screens
- ✅ Navigation state management
- ✅ Screen lifecycle management

### **Data Management:**
- ✅ AsyncStorage for complex data structures
- ✅ JSON serialization/deserialization
- ✅ Data cleanup and deletion
- ✅ Error handling for storage operations
- ✅ State synchronization across screens

### **Timer & Real-time Features:**
- ✅ setInterval and clearInterval management
- ✅ Timer state transitions
- ✅ Background/foreground handling
- ✅ Memory leak prevention

### **Responsive Design:**
- ✅ Orientation detection
- ✅ Conditional styling
- ✅ Layout adaptation
- ✅ Cross-platform considerations

### **UI/UX Advanced Features:**
- ✅ Modal dialogs with form handling
- ✅ Custom buttons and interactions
- ✅ Visual feedback and animations
- ✅ Accessibility considerations
- ✅ Touch handling and gestures

### **Development Workflow:**
- ✅ Expo development environment
- ✅ Hot reloading and debugging
- ✅ Cross-platform development
- ✅ Code organization and structure
- ✅ Commenting and documentation

---

## 🎉 Next Steps & Future Enhancements

### **Potential Features:**
1. **Workout History** - Track progress over time with charts
2. **Exercise Library** - Pre-built exercise database
3. **Workout Sharing** - Share workouts with friends
4. **Cloud Sync** - Backup data to cloud storage
5. **Notifications** - Remind users to workout
6. **Social Features** - Connect with other users
7. **Nutrition Tracking** - Add meal and calorie tracking
8. **Wearable Integration** - Connect with fitness trackers

### **Technical Improvements:**
1. **Performance Optimization** - Optimize for large datasets
2. **Offline Support** - Better offline functionality
3. **Data Validation** - Input validation and error handling
4. **Testing** - Unit and integration tests
5. **Code Splitting** - Optimize bundle size
6. **TypeScript** - Add type safety

### **Learning Resources:**
- [React Native Documentation](https://reactnative.dev/)
- [Expo Documentation](https://docs.expo.dev/)
- [React Navigation Guide](https://reactnavigation.org/)
- [AsyncStorage Documentation](https://react-native-async-storage.github.io/async-storage/)
- [React Hooks Guide](https://reactjs.org/docs/hooks-intro.html)

---

## 💡 Key Takeaways

1. **React Native** enables cross-platform mobile development with JavaScript
2. **Expo** simplifies the development process and testing
3. **State Management** is crucial for complex app functionality
4. **Data Persistence** enables offline functionality and user experience
5. **Timer Logic** requires careful interval management and cleanup
6. **Responsive Design** improves user experience across devices
7. **Custom Features** make apps unique and valuable
8. **Error Handling** ensures robust and reliable applications

This project demonstrates advanced mobile app development concepts and provides a solid foundation for building professional fitness applications!

---

## 🔧 Troubleshooting

### **Common Issues:**

1. **"Missing script: start"**
   - Make sure you're in the `gym-app` directory
   - Run `npm install` first

2. **Timer not working**
   - Check if device allows background processing
   - Ensure app has focus for timer to run

3. **Data not saving**
   - Check AsyncStorage permissions
   - Verify device storage space

4. **Navigation errors**
   - Ensure all screens are registered in App.js
   - Check route parameter names

5. **Orientation not changing**
   - Test on physical device (emulators may not work)
   - Check device orientation lock settings

---

*Happy coding and happy lifting! 🏋️‍♂️💪*