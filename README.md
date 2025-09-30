# 🏋️ Gym Tracker App

A comprehensive React Native Expo app for tracking workouts and CrossFit training with HIIT timers.

## 📱 Features

### 🏠 Home Dashboard
- **4-Day Workout Split** - Chest & Triceps, Back & Biceps, Shoulders & Arms, Legs & Core
- **Custom Workout Days** - Add unlimited custom workout days
- **Completion Tracking** - Shows last completed date for each workout
- **Delete Custom Days** - Remove custom workout days with confirmation
- **Workout Timer Access** - Direct link to CrossFit timer
- **Quick Stats** - Overview of total workout days and exercises

### 💪 Workout Tracking
- **Exercise Management** - Edit name, weight, unit (kg/lbs), sets, and reps
- **Progress Tracking** - Mark exercises complete with date tracking
- **Custom Exercises** - Add unlimited custom exercises to any workout
- **Smart Date Display** - Shows "Today", "Yesterday", or specific dates
- **Workout Completion** - Complete workout button when all exercises done
- **Data Persistence** - All progress saved locally

### ⏱️ CrossFit Timer
- **Work/Rest Intervals** - Customizable work and rest periods
- **Round Tracking** - Set number of rounds (1-99)
- **Visual Feedback** - Green background for work, red for rest
- **Quick Presets** - Tabata, HIIT, and AMRAP presets
- **Responsive Design** - Adapts to portrait and landscape orientations
- **Control Buttons** - Start/Pause and Reset buttons

## 🚀 Quick Start

### Prerequisites
- Node.js (version 16 or higher)
- Expo CLI (`npm install -g @expo/cli`)
- Expo Go app on your phone

### Installation
```bash
# Clone the repository
git clone https://github.com/RichardRaymond90Spain/gymApp.git
cd gymApp

# Install dependencies
npm install

# Start the development server
npm start
```

### Running the App
- **Android**: Scan QR code with Expo Go app
- **iOS**: Scan QR code with Expo Go app (not tested)
- **Web**: Press `w` in terminal (limited functionality)

## 📱 Platform Compatibility

- ✅ **Android** - Fully tested and working
- ❌ **Web** - Not working (React Native limitations)
- ❓ **iOS** - Not tested (should work with Expo)

## 🛠️ Technical Stack

- **React Native** - Cross-platform mobile development
- **Expo** - Development platform and tools
- **React Navigation** - Screen navigation
- **AsyncStorage** - Local data persistence

## 📁 Project Structure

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
├── README.md             # This file
└── TUTORIAL.md           # Comprehensive tutorial
```

## 🎯 Default Workout Plan

- **Day 1**: Chest & Triceps (6 exercises)
- **Day 2**: Back & Biceps (5 exercises)
- **Day 3**: Shoulders & Arms (6 exercises)
- **Day 4**: Legs & Core (6 exercises)

## ⏱️ Timer Presets

- **Tabata**: 20s Work / 10s Rest × 8 Rounds
- **HIIT**: 45s Work / 15s Rest × 10 Rounds
- **AMRAP**: 60s Work / 30s Rest × 5 Rounds

## 🔧 Development

### Key Features Implemented
- Custom workout day creation and deletion
- Exercise editing with weight, sets, reps, and units
- Date tracking for exercise completion
- CrossFit timer with work/rest intervals
- Responsive design for portrait and landscape
- Local data persistence with AsyncStorage

### Code Highlights
- Advanced state management with React hooks
- Timer logic with interval management
- Smart date formatting and display
- Orientation detection and responsive layouts
- Data cleanup and error handling

## 📚 Learning Resources

- [TUTORIAL.md](./TUTORIAL.md) - Comprehensive tutorial explaining all code
- [React Native Documentation](https://reactnative.dev/)
- [Expo Documentation](https://docs.expo.dev/)
- [React Navigation Guide](https://reactnavigation.org/)

## 🐛 Troubleshooting

### Common Issues
1. **"Missing script: start"** - Make sure you're in the `gym-app` directory
2. **Timer not working** - Check if device allows background processing
3. **Data not saving** - Check AsyncStorage permissions
4. **Navigation errors** - Ensure all screens are registered in App.js

## 🚀 Future Enhancements

- Workout history and progress charts
- Exercise library with pre-built exercises
- Cloud sync for data backup
- Push notifications for workout reminders
- Social features and workout sharing
- Nutrition tracking integration

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

If you have any questions or issues, please open an issue on GitHub.

---

**Happy lifting! 💪🏋️‍♂️**
