// Import React and hooks for state management and lifecycle
// useState: Hook for managing component state
// useEffect: Hook for handling side effects (like loading data when component mounts)
import React, { useState, useEffect } from 'react';

// Import React Native components for building the UI
import { 
  View,           // Container component
  Text,           // Text display component
  StyleSheet,     // For styling
  ScrollView,     // Scrollable container
  TouchableOpacity, // Touchable button component
  TextInput,      // Input field for text
  Alert,          // For showing alerts/dialogs
  Modal           // For modal popups
} from 'react-native';

// Import AsyncStorage for persistent data storage
// This allows us to save data that persists between app sessions
import AsyncStorage from '@react-native-async-storage/async-storage';

// WorkoutScreen component - displays individual workout day exercises
// { route, navigation } are props from React Navigation
// route contains parameters passed from the previous screen
// navigation allows us to navigate back or to other screens
export default function WorkoutScreen({ route, navigation }) {
  // Extract dayId and dayName from route parameters
  // These were passed when navigating from the HomeScreen
  const { dayId, dayName } = route.params;
  
  // State variables using useState hook
  const [exercises, setExercises] = useState([]);           // Array of exercises for this workout day
  const [editingExercise, setEditingExercise] = useState(null); // Currently selected exercise for editing
  const [modalVisible, setModalVisible] = useState(false); // Controls whether edit modal is visible

  // Static workout data - this contains all the exercises for each workout day
  // This is the "default" data that gets loaded if no saved data exists
  const workoutData = {
    1: { // Chest & Triceps workout day
      name: 'Chest & Triceps',
      exercises: [
        // Each exercise object contains:
        // id: unique identifier, name: exercise name, sets: number of sets
        // reps: rep range, weight: user's weight (starts empty), unit: weight unit (kg/lbs)
        // completed: completion status, dateCompleted: when it was last completed
        { id: 1, name: 'Barbell or Dumbbell Bench Press', sets: 4, reps: '6-10', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 2, name: 'Incline Dumbbell Press', sets: 4, reps: '8-12', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 3, name: 'Chest Fly (machine or cables)', sets: 3, reps: '12-15', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 4, name: 'Weighted Dips (chest lean)', sets: 3, reps: '8-12', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 5, name: 'Rope Push-downs', sets: 3, reps: '10-12', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 6, name: 'Overhead Dumbbell/Barbell Extension', sets: 3, reps: '10-12', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
      ]
    },
    2: { // Back & Biceps
      name: 'Back & Biceps',
      exercises: [
        { id: 1, name: 'Pull-ups or Lat Pulldown', sets: 4, reps: '6-10', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 2, name: 'Barbell or Dumbbell Rows', sets: 4, reps: '8-12', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 3, name: 'Chest-supported Row or Machine Row', sets: 3, reps: '10-12', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 4, name: 'Dumbbell Hammer Curl', sets: 3, reps: '10-12', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 5, name: 'Barbell or EZ-Bar Curl', sets: 3, reps: '8-12', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
      ]
    },
    3: { // Shoulders & Arms
      name: 'Shoulders & Arms',
      exercises: [
        { id: 1, name: 'Seated Dumbbell Shoulder Press', sets: 4, reps: '8-10', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 2, name: 'Dumbbell Lateral Raise', sets: 4, reps: '12-15', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 3, name: 'Face Pulls (rear delts)', sets: 3, reps: '12-15', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 4, name: 'Close-grip Bench Press', sets: 3, reps: '8-10', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 5, name: 'Incline Dumbbell Curl', sets: 3, reps: '10-12', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 6, name: 'Rope Push-downs', sets: 3, reps: '10-12', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
      ]
    },
    4: { // Legs & Core
      name: 'Legs & Core',
      exercises: [
        { id: 1, name: 'Leg Press (controlled, not too deep)', sets: 4, reps: '10-12', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 2, name: 'Bulgarian Split Squat or Step-ups', sets: 3, reps: '10 each leg', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 3, name: 'Lying or Seated Hamstring Curl', sets: 3, reps: '12-15', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 4, name: 'Calf Raises', sets: 4, reps: '12-15', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 5, name: 'Hanging Leg Raises', sets: 3, reps: '12-15', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
        { id: 6, name: 'Cable Woodchop or Plank Hold', sets: 3, reps: '30-45s each', weight: '', unit: 'lbs', completed: false, dateCompleted: null },
      ]
    }
  };

  // useEffect hook runs when the component mounts or when dayId changes
  // This ensures we load the correct workout data when switching between workout days
  useEffect(() => {
    loadWorkoutData();
  }, [dayId]); // The dependency array [dayId] means this effect runs when dayId changes

  // Function to load workout data from AsyncStorage or use default data
  const loadWorkoutData = async () => {
    try {
      // Try to get saved data from AsyncStorage using a unique key for each workout day
      const savedData = await AsyncStorage.getItem(`workout_${dayId}`);
      if (savedData) {
        // If saved data exists, parse it from JSON and set it as the exercises
        setExercises(JSON.parse(savedData));
      } else {
        // If no saved data, check if this is a custom workout day (ID > 4)
        if (dayId > 4) {
          // For custom workout days, start with empty exercises array
          setExercises([]);
        } else {
          // For default workout days, use the predefined workout data
          setExercises(workoutData[dayId].exercises);
        }
      }
    } catch (error) {
      // If there's an error loading data, log it and use default data
      console.error('Error loading workout data:', error);
      if (dayId > 4) {
        setExercises([]);
      } else {
        setExercises(workoutData[dayId].exercises);
      }
    }
  };

  // Function to save workout data to AsyncStorage
  const saveWorkoutData = async (updatedExercises) => {
    try {
      // Convert the exercises array to JSON string and save it with a unique key
      await AsyncStorage.setItem(`workout_${dayId}`, JSON.stringify(updatedExercises));
    } catch (error) {
      // If saving fails, log the error
      console.error('Error saving workout data:', error);
    }
  };

  // Function to update a specific field of an exercise
  const updateExercise = (exerciseId, field, value) => {
    // Use map() to create a new array with the updated exercise
    const updatedExercises = exercises.map(exercise => 
      exercise.id === exerciseId 
        ? { ...exercise, [field]: value }  // Spread operator copies all properties, then updates the specific field
        : exercise  // Keep other exercises unchanged
    );
    // Update the state with the new array
    setExercises(updatedExercises);
    // Save the updated data to storage
    saveWorkoutData(updatedExercises);
  };

  // Function to toggle the completion status of an exercise
  const toggleExerciseComplete = (exerciseId) => {
    // Use map() to create a new array with the toggled completion status
    const updatedExercises = exercises.map(exercise => {
      if (exercise.id === exerciseId) {
        const isCompleting = !exercise.completed;
        return {
          ...exercise,
          completed: isCompleting,
          // If completing the exercise, save the current date; if uncompleting, clear the date
          dateCompleted: isCompleting ? new Date().toISOString() : null
        };
      }
      return exercise;  // Keep other exercises unchanged
    });
    // Update the state and save to storage
    setExercises(updatedExercises);
    saveWorkoutData(updatedExercises);
  };

  // Function to open the edit modal for a specific exercise
  const openEditModal = (exercise) => {
    setEditingExercise(exercise);  // Set the exercise to be edited
    setModalVisible(true);         // Show the modal
  };

  // Function to close the edit modal
  const closeEditModal = () => {
    setModalVisible(false);        // Hide the modal
    setEditingExercise(null);      // Clear the editing exercise
  };

  // Function to save changes made in the edit modal
  const saveExerciseEdit = () => {
    if (editingExercise) {
      // Update all editable fields: name, weight, unit, sets, and reps
      updateExercise(editingExercise.id, 'name', editingExercise.name);
      updateExercise(editingExercise.id, 'weight', editingExercise.weight);
      updateExercise(editingExercise.id, 'unit', editingExercise.unit);
      updateExercise(editingExercise.id, 'sets', editingExercise.sets);
      updateExercise(editingExercise.id, 'reps', editingExercise.reps);
      closeEditModal();  // Close the modal after saving
    }
  };

  // Function to add a new custom exercise
  const addNewExercise = () => {
    // Find the highest ID in current exercises and add 1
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
      isCustom: true  // Mark as custom exercise
    };
    
    // Add the new exercise to the list
    const updatedExercises = [...exercises, newExercise];
    setExercises(updatedExercises);
    saveWorkoutData(updatedExercises);
    
    // Open the edit modal for the new exercise
    setEditingExercise(newExercise);
    setModalVisible(true);
  };

  // Function to delete a custom exercise
  const deleteCustomExercise = (exerciseId) => {
    const updatedExercises = exercises.filter(exercise => exercise.id !== exerciseId);
    setExercises(updatedExercises);
    saveWorkoutData(updatedExercises);
  };

  // Helper function to format date for display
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

  // Calculate progress statistics
  const completedCount = exercises.filter(ex => ex.completed).length;  // Count completed exercises
  const totalCount = exercises.length;  // Total number of exercises
  
  // Check if all exercises are completed (workout day is complete)
  const isWorkoutComplete = completedCount === totalCount && totalCount > 0;
  
  // Get the most recent completion date for the workout day
  const getLastWorkoutDate = () => {
    const completedExercises = exercises.filter(ex => ex.completed && ex.dateCompleted);
    if (completedExercises.length === 0) return null;
    
    const dates = completedExercises.map(ex => new Date(ex.dateCompleted));
    const mostRecent = new Date(Math.max(...dates));
    return formatDate(mostRecent.toISOString());
  };

  // The JSX return statement - this is what gets rendered on screen
  return (
    <View style={styles.container}>
      {/* Header section with back button, title, and progress */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{dayName}</Text>
        <Text style={styles.progress}>{completedCount}/{totalCount} completed</Text>
        {/* Show workout completion status */}
        {isWorkoutComplete && (
          <Text style={styles.workoutCompleteText}>
            🎉 Workout Complete! Last done: {getLastWorkoutDate()}
          </Text>
        )}
        {!isWorkoutComplete && getLastWorkoutDate() && (
          <Text style={styles.lastWorkoutText}>
            Last workout: {getLastWorkoutDate()}
          </Text>
        )}
      </View>

      {/* Scrollable container for the list of exercises */}
      <ScrollView style={styles.exercisesContainer}>
        {/* Map through each exercise and create a card for it */}
        {exercises.map((exercise) => (
          <View key={exercise.id} style={[styles.exerciseCard, exercise.completed && styles.completedCard]}>
            {/* Touchable area for the main exercise info - tapping toggles completion */}
            <TouchableOpacity 
              style={styles.exerciseHeader}
              onPress={() => toggleExerciseComplete(exercise.id)}
            >
              <View style={styles.exerciseInfo}>
                {/* Exercise name with conditional styling for completed exercises */}
                <Text style={[styles.exerciseName, exercise.completed && styles.completedText]}>
                  {exercise.name}
                </Text>
                {/* Exercise details showing sets, reps, and weight with unit */}
                <Text style={styles.exerciseDetails}>
                  {exercise.sets} sets × {exercise.reps}
                  {exercise.weight && ` @ ${exercise.weight} ${exercise.unit}`}
                </Text>
                {/* Show completion date if exercise is completed */}
                {exercise.completed && exercise.dateCompleted && (
                  <Text style={styles.completionDate}>
                    Last completed: {formatDate(exercise.dateCompleted)}
                  </Text>
                )}
              </View>
              {/* Checkbox showing completion status */}
              <View style={[styles.checkbox, exercise.completed && styles.checkedBox]}>
                {exercise.completed && <Text style={styles.checkmark}>✓</Text>}
              </View>
            </TouchableOpacity>
            
            {/* Edit and Delete buttons */}
            <View style={styles.exerciseActions}>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => openEditModal(exercise)}
              >
                <Text style={styles.editButtonText}>Edit Exercise</Text>
              </TouchableOpacity>
              
              {/* Show delete button only for custom exercises */}
              {exercise.isCustom && (
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => deleteCustomExercise(exercise.id)}
                >
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
        
        {/* Add Exercise Button */}
        <TouchableOpacity 
          style={styles.addExerciseButton}
          onPress={addNewExercise}
        >
          <Text style={styles.addExerciseButtonText}>+ Add Custom Exercise</Text>
        </TouchableOpacity>
        
        {/* Always add bottom spacing for better accessibility */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Complete Workout Button - only shows when all exercises are completed */}
      {isWorkoutComplete && (
        <View style={styles.completeWorkoutContainer}>
          <TouchableOpacity 
            style={styles.completeWorkoutButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.completeWorkoutButtonText}>
              🎉 Complete Workout - Back to Home
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Edit Modal - popup for editing exercise details */}
      <Modal
        animationType="slide"    // Slide animation when modal appears
        transparent={true}       // Modal has transparent background
        visible={modalVisible}   // Controls whether modal is shown
        onRequestClose={closeEditModal}  // Function to call when user tries to close modal
      >
        {/* Semi-transparent overlay that covers the entire screen */}
        <View style={styles.modalOverlay}>
          {/* The actual modal content */}
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Exercise</Text>
            
            {/* Exercise name input field */}
            <Text style={styles.inputLabel}>Exercise Name:</Text>
            <TextInput
              style={styles.textInput}
              value={editingExercise?.name || ''}  // Show current name or empty string
              onChangeText={(text) => setEditingExercise({...editingExercise, name: text})}  // Update name as user types
              placeholder="Exercise name"
            />
            
            {/* Sets input field */}
            <Text style={styles.inputLabel}>Sets:</Text>
            <TextInput
              style={styles.textInput}
              value={editingExercise?.sets?.toString() || ''}  // Convert number to string for display
              onChangeText={(text) => setEditingExercise({...editingExercise, sets: parseInt(text) || 0})}  // Convert back to number
              placeholder="Number of sets"
              keyboardType="numeric"  // Show numeric keyboard on mobile
            />
            
            {/* Reps input field */}
            <Text style={styles.inputLabel}>Reps:</Text>
            <TextInput
              style={styles.textInput}
              value={editingExercise?.reps || ''}  // Show current reps
              onChangeText={(text) => setEditingExercise({...editingExercise, reps: text})}  // Update reps as user types
              placeholder="e.g., 8-12, 10, 15"
            />
            
            {/* Weight and unit input fields in a row */}
            <View style={styles.weightUnitRow}>
              <View style={styles.weightInputContainer}>
                <Text style={styles.inputLabel}>Weight:</Text>
                <TextInput
                  style={styles.weightInput}
                  value={editingExercise?.weight || ''}  // Show current weight or empty string
                  onChangeText={(text) => setEditingExercise({...editingExercise, weight: text})}  // Update weight as user types
                  placeholder="135"
                  keyboardType="numeric"  // Show numeric keyboard on mobile
                />
              </View>
              
              <View style={styles.unitInputContainer}>
                <Text style={styles.inputLabel}>Unit:</Text>
                <View style={styles.unitButtonContainer}>
                  <TouchableOpacity 
                    style={[
                      styles.unitButton, 
                      editingExercise?.unit === 'lbs' && styles.unitButtonSelected
                    ]}
                    onPress={() => setEditingExercise({...editingExercise, unit: 'lbs'})}
                  >
                    <Text style={[
                      styles.unitButtonText,
                      editingExercise?.unit === 'lbs' && styles.unitButtonTextSelected
                    ]}>lbs</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[
                      styles.unitButton, 
                      editingExercise?.unit === 'kg' && styles.unitButtonSelected
                    ]}
                    onPress={() => setEditingExercise({...editingExercise, unit: 'kg'})}
                  >
                    <Text style={[
                      styles.unitButtonText,
                      editingExercise?.unit === 'kg' && styles.unitButtonTextSelected
                    ]}>kg</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            
            {/* Modal action buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={closeEditModal}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={saveExerciseEdit}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#2c3e50',
    padding: 20,
    paddingTop: 60,
  },
  backButton: {
    marginBottom: 10,
  },
  backButtonText: {
    color: '#3498db',
    fontSize: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  progress: {
    color: '#bdc3c7',
    fontSize: 16,
  },
  workoutCompleteText: {
    color: '#27ae60',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 5,
  },
  lastWorkoutText: {
    color: '#f39c12',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 5,
  },
  exercisesContainer: {
    flex: 1,
    padding: 20,
  },
  exerciseCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  completedCard: {
    backgroundColor: '#d5f4e6',
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 5,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#27ae60',
  },
  exerciseDetails: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  completionDate: {
    fontSize: 12,
    color: '#27ae60',
    fontStyle: 'italic',
    marginTop: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#bdc3c7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkedBox: {
    backgroundColor: '#27ae60',
    borderColor: '#27ae60',
  },
  checkmark: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  editButton: {
    marginTop: 10,
    padding: 8,
    backgroundColor: '#3498db',
    borderRadius: 5,
    alignItems: 'center',
  },
  editButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  
  // Exercise actions container
  exerciseActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  
  // Delete button styling
  deleteButton: {
    flex: 1,
    padding: 8,
    backgroundColor: '#e74c3c',
    borderRadius: 5,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  
  // Add exercise button styling
  addExerciseButton: {
    margin: 20,
    marginBottom: 10,  // Reduced bottom margin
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
  addExerciseButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Bottom spacer for better accessibility
  bottomSpacer: {
    height: 80,  // Consistent bottom spacing for better button accessibility
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 5,
    marginTop: 10,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 10,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#95a5a6',
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#27ae60',
    borderRadius: 8,
    marginLeft: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // New styles for enhanced modal
  weightUnitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  weightInputContainer: {
    flex: 1,
  },
  unitInputContainer: {
    flex: 1,
  },
  weightInput: {
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  unitButtonContainer: {
    flexDirection: 'row',
    gap: 5,
  },
  unitButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: 'white',
  },
  unitButtonSelected: {
    backgroundColor: '#3498db',
    borderColor: '#3498db',
  },
  unitButtonText: {
    fontSize: 16,
    color: '#2c3e50',
    fontWeight: '600',
  },
  unitButtonTextSelected: {
    color: 'white',
  },
  
  // Complete workout button styles
  completeWorkoutContainer: {
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  completeWorkoutButton: {
    backgroundColor: '#27ae60',
    padding: 16,
    borderRadius: 12,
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
  completeWorkoutButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
