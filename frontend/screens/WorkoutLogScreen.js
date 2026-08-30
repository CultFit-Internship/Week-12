import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, StatusBar, ActivityIndicator,
  Modal, TextInput, KeyboardAvoidingView, Platform,
  Dimensions, FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BarChart } from 'react-native-chart-kit';
import { COLORS, EXERCISES } from '../data/mockData';
import api from '../api/axiosConfig';
import Toast from 'react-native-toast-message';

const { width } = Dimensions.get('window');

const FILTERS = ['All', 'cardio', 'strength', 'flexibility', 'hiit', 'mixed', 'rest'];
const WORKOUT_TYPES = ['cardio', 'strength', 'flexibility', 'hiit', 'mixed', 'rest'];

// ─── EXERCISE ROW (inside an expanded workout) ────────────────────────────────
const ExerciseRow = ({ ex }) => (
  <View style={styles.setRow}>
    <View style={styles.setNumBadge}>
      <Ionicons name="barbell-outline" size={12} color={COLORS.accentLight} />
    </View>
    <Text style={styles.setDetail}>{ex.name}</Text>
    <Text style={styles.setVol}>
      {ex.sets ? `${ex.sets} x ${ex.reps || '-'}` : ex.duration ? `${ex.duration}s` : ''}
    </Text>
  </View>
);

// ─── WORKOUT CARD ─────────────────────────────────────────────────────────────
const WorkoutCard = ({ workout }) => {
  const [expanded, setExpanded] = useState(false);
  const exerciseCount = workout.exercises?.length || 0;

  return (
    <View style={styles.workoutCard}>
      <TouchableOpacity
        style={styles.cardHeader}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.85}
      >
        <View style={styles.cardLeft}>
          <View style={[styles.statusDot, { backgroundColor: COLORS.accent }]} />
          <View>
            <Text style={styles.cardName}>
              {workout.type?.charAt(0).toUpperCase() + workout.type?.slice(1)}
            </Text>
            <Text style={styles.cardDate}>{workout.date.split('T')[0]}</Text>
          </View>
        </View>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.textMuted} />
      </TouchableOpacity>

      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Ionicons name="time-outline" size={14} color={COLORS.textMuted} />
          <Text style={styles.summaryText}>{workout.duration} min</Text>
        </View>
        <View style={styles.summaryItem}>
          <Ionicons name="list-outline" size={14} color={COLORS.textMuted} />
          <Text style={styles.summaryText}>{exerciseCount} exercises</Text>
        </View>
        {workout.form_score !== undefined && workout.form_score !== null && (
          <View style={styles.summaryItem}>
            <Ionicons name="checkmark-circle-outline" size={14} color={COLORS.success} />
            <Text style={styles.summaryText}>Form: {workout.form_score}%</Text>
          </View>
        )}
        {workout.calories !== undefined && workout.calories !== null && (
          <View style={styles.summaryItem}>
            <Ionicons name="flame-outline" size={14} color={COLORS.warning} />
            <Text style={styles.summaryText}>{workout.calories} kcal</Text>
          </View>
        )}
      </View>

      {expanded && exerciseCount > 0 && (
        <View style={styles.exList}>
          <View style={styles.divider} />
          <View style={styles.setsContainer}>
            {workout.exercises.map((ex, i) => <ExerciseRow key={ex.id || i} ex={ex} />)}
          </View>
          {workout.notes ? (
            <View style={styles.notesBox}>
              <Text style={styles.notesLabel}>Notes</Text>
              <Text style={styles.notesText}>{workout.notes}</Text>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
};

// ─── ADD SESSION MODAL ─────────────────────────────────────────────────────────
const AddSessionModal = ({ visible, onClose, onSaved }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [duration, setDuration] = useState('');
  const [workoutType, setWorkoutType] = useState('strength');
  const [notes, setNotes] = useState('');
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setDate(new Date().toISOString().split('T')[0]);
    setDuration('');
    setWorkoutType('strength');
    setNotes('');
    setExerciseName('');
    setSets('');
    setReps('');
  };

  const handleSubmit = async () => {
    if (!date.trim()) {
      Toast.show({ type: 'error', text1: 'Date is required' });
      return;
    }
    if (!duration || isNaN(duration) || Number(duration) <= 0) {
      Toast.show({ type: 'error', text1: 'Duration must be a positive number' });
      return;
    }
    if (!WORKOUT_TYPES.includes(workoutType)) {
      Toast.show({ type: 'error', text1: 'Invalid workout type' });
      return;
    }

    const exercises = [];
    if (exerciseName.trim()) {
      if (!sets || isNaN(sets) || Number(sets) <= 0) {
        Toast.show({ type: 'error', text1: 'Sets must be a positive number' });
        return;
      }
      if (!reps || isNaN(reps) || Number(reps) <= 0) {
        Toast.show({ type: 'error', text1: 'Reps must be a positive number' });
        return;
      }
      exercises.push({ name: exerciseName.trim(), sets: Number(sets), reps: Number(reps) });
    }

    setSubmitting(true);
    try {
      await api.post('/workouts/', {
        duration: Number(duration),
        type: workoutType,
        notes: notes.trim(),
        exercises,
      });
      Toast.show({ type: 'success', text1: 'Workout logged!' });
      resetForm();
      onSaved();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to save workout';
      Toast.show({ type: 'error', text1: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <View style={styles.modalContent}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log Workout</Text>
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={24} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Date (YYYY-MM-DD)</Text>
            <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="2026-08-23" placeholderTextColor={COLORS.textFaint} />

            <Text style={styles.inputLabel}>Duration (minutes)</Text>
            <TextInput style={styles.input} value={duration} onChangeText={setDuration} keyboardType="numeric" placeholder="45" placeholderTextColor={COLORS.textFaint} />

            <Text style={styles.inputLabel}>Workout Type</Text>
            <View style={styles.typeRow}>
              {WORKOUT_TYPES.map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.typePill, workoutType === t && styles.typePillActive]}
                  onPress={() => setWorkoutType(t)}
                >
                  <Text style={[styles.typeText, workoutType === t && styles.typeTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Notes (optional)</Text>
            <TextInput style={styles.input} value={notes} onChangeText={setNotes} placeholder="Morning session" placeholderTextColor={COLORS.textFaint} />

            <Text style={[styles.inputLabel, { marginTop: 16 }]}>Exercise (optional)</Text>
            <TextInput style={styles.input} value={exerciseName} onChangeText={setExerciseName} placeholder="e.g. Bench Squats" placeholderTextColor={COLORS.textFaint} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput style={[styles.input, { flex: 1 }]} value={sets} onChangeText={setSets} keyboardType="numeric" placeholder="Sets" placeholderTextColor={COLORS.textFaint} />
              <TextInput style={[styles.input, { flex: 1 }]} value={reps} onChangeText={setReps} keyboardType="numeric" placeholder="Reps" placeholderTextColor={COLORS.textFaint} />
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit} disabled={submitting}>
              {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Workout</Text>}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// ─── MAIN WORKOUT LOG SCREEN ──────────────────────────────────────────────────
export default function WorkoutLogScreen() {
  const [filter, setFilter] = useState('All');
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);

  // Custom Calendar Nav
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null); // specific day in current month

  const fetchWorkouts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/workouts/');
      const data = Array.isArray(res.data) ? res.data : [];
      setWorkouts(data);
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Could not load workouts' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkouts();
  }, [fetchWorkouts]);

  // STREAK CALCULATION
  const calculateStreak = () => {
    if (workouts.length === 0) return 0;
    const dates = [...new Set(workouts.map(w => w.date.split('T')[0]))]
      .sort((a, b) => new Date(b) - new Date(a));

    if (dates.length === 0) return 0;

    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (dates[0] !== todayStr && dates[0] !== yesterdayStr) {
      return 0; // Streak broken
    }

    let streak = 1;
    let currentRef = new Date(dates[0]);

    for (let i = 1; i < dates.length; i++) {
      const nextDate = new Date(dates[i]);
      const diffTime = Math.abs(currentRef - nextDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        streak++;
        currentRef = nextDate;
      } else if (diffDays > 1) {
        break; // Gap found
      }
    }
    return streak;
  };

  // MUSCLE GROUP REPS DISTRIBUTION
  const getMuscleGroupReps = () => {
    const muscleMap = {};
    workouts.forEach(w => {
      if (w.exercises) {
        w.exercises.forEach(ex => {
          const matched = EXERCISES.find(e => e.name.toLowerCase() === ex.name.toLowerCase());
          const group = matched ? matched.muscleGroup : 'Other';
          const r = ex.reps || 0;
          const s = ex.sets || 1;
          muscleMap[group] = (muscleMap[group] || 0) + (r * s);
        });
      }
    });
    return Object.entries(muscleMap)
      .map(([name, reps]) => ({ name, reps }))
      .sort((a, b) => b.reps - a.reps)
      .slice(0, 4);
  };

  // WEEKLY CHART GENERATION (LAST 7 DAYS REPS)
  const getChartData = () => {
    const labels = [];
    const repData = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
      labels.push(dayLabel);

      let dayTotalReps = 0;
      workouts.forEach(w => {
        if (w.date.split('T')[0] === dateStr) {
          if (w.exercises) {
            w.exercises.forEach(ex => {
              dayTotalReps += (ex.sets || 1) * (ex.reps || 0);
            });
          }
        }
      });
      repData.push(dayTotalReps);
    }

    return {
      labels,
      datasets: [{ data: repData }]
    };
  };

  // CUSTOM CALENDAR CREATION
  const renderCalendar = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay();

    const calendarCells = [];
    // Blank offsets for first row
    for (let i = 0; i < firstDayIndex; i++) {
      calendarCells.push({ key: `blank-${i}`, dayNum: null });
    }
    // Days numbers
    for (let i = 1; i <= daysInMonth; i++) {
      calendarCells.push({ key: `day-${i}`, dayNum: i });
    }

    const nextMonth = () => {
      setCalendarDate(new Date(year, month + 1, 1));
      setSelectedDay(null);
    };

    const prevMonth = () => {
      setCalendarDate(new Date(year, month - 1, 1));
      setSelectedDay(null);
    };

    const isWorkoutDay = (dayNum) => {
      if (!dayNum) return false;
      const formattedDate = `${year}-${(month + 1).toString().padStart(2, '0')}-${dayNum.toString().padStart(2, '0')}`;
      return workouts.some(w => w.date.split('T')[0] === formattedDate);
    };

    return (
      <View style={styles.calendarCard}>
        {/* Calendar Nav */}
        <View style={styles.calNav}>
          <TouchableOpacity onPress={prevMonth} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="chevron-back" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.calTitle}>{monthNames[month]} {year}</Text>
          <TouchableOpacity onPress={nextMonth} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="chevron-forward" size={20} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Days of week header */}
        <View style={styles.weekHeaders}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, idx) => (
            <Text key={idx} style={styles.weekTxt}>{w}</Text>
          ))}
        </View>

        {/* Calendar Grid */}
        <View style={styles.gridContainer}>
          {calendarCells.map((cell) => {
            const hasWorkout = isWorkoutDay(cell.dayNum);
            const isSelected = selectedDay === cell.dayNum;
            return (
              <TouchableOpacity
                key={cell.key}
                disabled={!cell.dayNum}
                style={[
                  styles.cell,
                  hasWorkout && styles.cellWorkout,
                  isSelected && styles.cellSelected
                ]}
                onPress={() => {
                  setSelectedDay(selectedDay === cell.dayNum ? null : cell.dayNum);
                }}
              >
                {cell.dayNum ? (
                  <Text style={[
                    styles.cellNumText,
                    hasWorkout && { color: COLORS.text, fontWeight: '700' },
                    isSelected && { color: '#fff' }
                  ]}>
                    {cell.dayNum}
                  </Text>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // FILTER WORKOUTS ACCORDING TO FILTERS AND CALENDAR SELECTION
  const getFilteredWorkouts = () => {
    let list = workouts;

    // Sort descending by date
    list = [...list].sort((a, b) => new Date(b.date) - new Date(a.date));

    // Calendar selection filter
    if (selectedDay) {
      const year = calendarDate.getFullYear();
      const month = calendarDate.getMonth();
      const formattedDate = `${year}-${(month + 1).toString().padStart(2, '0')}-${selectedDay.toString().padStart(2, '0')}`;
      list = list.filter(w => w.date.split('T')[0] === formattedDate);
    }

    // Pill type filter
    if (filter !== 'All') {
      list = list.filter(w => w.type === filter);
    }

    return list;
  };

  const filteredWorkouts = getFilteredWorkouts();
  const streak = calculateStreak();
  const muscleGroups = getMuscleGroupReps();
  const chartData = getChartData();

  // Max reps for chart safety
  const totalWeeklyReps = chartData.datasets[0].data.reduce((a, b) => a + b, 0);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* SCREEN HEADER */}
      <View style={styles.screenHeader}>
        <View>
          <Text style={styles.screenTitle}>Workout History</Text>
          <Text style={styles.screenSubtitle}>Track progress & view metrics</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} activeOpacity={0.85} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={COLORS.accent} />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

          {/* STATS OVERVIEW CARDS */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.metricsRow}>
            {/* Streak Card */}
            <View style={styles.metricCard}>
              <View style={[styles.mIconWrap, { backgroundColor: COLORS.warning + '20' }]}>
                <Ionicons name="flame" size={18} color={COLORS.warning} />
              </View>
              <View style={styles.mStats}>
                <Text style={styles.mValue}>{streak} days</Text>
                <Text style={styles.mLabel}>Current Streak</Text>
              </View>
            </View>

            {/* Total Sessions Card */}
            <View style={styles.metricCard}>
              <View style={[styles.mIconWrap, { backgroundColor: COLORS.accent + '20' }]}>
                <Ionicons name="barbell-outline" size={18} color={COLORS.accentLight} />
              </View>
              <View style={styles.mStats}>
                <Text style={styles.mValue}>{workouts.length}</Text>
                <Text style={styles.mLabel}>Total Sessions</Text>
              </View>
            </View>

            {/* Total Duration */}
            <View style={styles.metricCard}>
              <View style={[styles.mIconWrap, { backgroundColor: COLORS.success + '20' }]}>
                <Ionicons name="time-outline" size={18} color={COLORS.success} />
              </View>
              <View style={styles.mStats}>
                <Text style={styles.mValue}>
                  {workouts.reduce((n, w) => n + (w.duration || 0), 0)} min
                </Text>
                <Text style={styles.mLabel}>Active Training</Text>
              </View>
            </View>
          </ScrollView>

          {/* CALENDAR */}
          {renderCalendar()}

          {/* WEEK ANALYTICS & BAR CHART */}
          <View style={styles.sectionContainer}>
            <Text style={styles.secTitle}>Weekly Reps</Text>
            <View style={styles.chartContainer}>
              {totalWeeklyReps > 0 ? (
                <BarChart
                  data={chartData}
                  width={width - 48}
                  height={180}
                  yAxisLabel=""
                  yAxisSuffix=""
                  chartConfig={{
                    backgroundColor: COLORS.surface,
                    backgroundGradientFrom: COLORS.surface,
                    backgroundGradientTo: COLORS.surface,
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(148, 163, 184, ${opacity})`,
                    style: { borderRadius: 16 },
                    barPercentage: 0.55,
                    propsForBackgroundLines: { strokeDasharray: '', stroke: COLORS.border }
                  }}
                  style={{ borderRadius: 16, marginVertical: 8 }}
                />
              ) : (
                <View style={styles.emptyChart}>
                  <Ionicons name="stats-chart" size={32} color={COLORS.textMuted} />
                  <Text style={styles.emptyChartText}>No reps logged in the last 7 days</Text>
                </View>
              )}
            </View>
          </View>

          {/* MUSCLE REPS CARDS */}
          {muscleGroups.length > 0 && (
            <View style={styles.sectionContainer}>
              <Text style={styles.secTitle}>Volume by Muscle Group</Text>
              <View style={styles.muscleContainer}>
                {muscleGroups.map(([mName, mReps]) => (
                  <View key={mName} style={styles.muscleRow}>
                    <View style={styles.muscleInfo}>
                      <Ionicons name="fitness-outline" size={16} color={COLORS.accentLight} />
                      <Text style={styles.muscleName}>{mName}</Text>
                    </View>
                    <Text style={styles.muscleReps}>{mReps} reps</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* WORKOUT LOG LIST */}
          <View style={[styles.sectionContainer, { marginTop: 16 }]}>
            <View style={styles.secHeaderRow}>
              <Text style={styles.secTitle}>
                {selectedDay ? `Workouts logged on Day ${selectedDay}` : 'Logged Sessions'}
              </Text>
              {selectedDay && (
                <TouchableOpacity onPress={() => setSelectedDay(null)}>
                  <Text style={styles.clearBtnText}>Clear Date</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Filter pills toolbar */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
              {FILTERS.map(f => (
                <TouchableOpacity
                  key={f}
                  style={[styles.filterPill, filter === f && styles.filterPillActive]}
                  onPress={() => setFilter(f)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={{ paddingHorizontal: 16 }}>
              {filteredWorkouts.length === 0 ? (
                <Text style={styles.emptyList}>
                  No workouts found matching filters.
                </Text>
              ) : (
                filteredWorkouts.map(w => <WorkoutCard key={w.id} workout={w} />)
              )}
            </View>
          </View>

        </ScrollView>
      )}

      <AddSessionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSaved={fetchWorkouts}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  screenHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
  },
  screenTitle: { fontSize: 26, fontWeight: '800', color: COLORS.text },
  screenSubtitle: { fontSize: 13, color: COLORS.textMuted, marginTop: 1 },
  addBtn: {
    backgroundColor: COLORS.accent, width: 38, height: 38,
    borderRadius: 12, justifyContent: 'center', alignItems: 'center',
  },

  // Stats widgets
  metricsRow: { paddingHorizontal: 16, gap: 12, marginVertical: 12 },
  metricCard: {
    backgroundColor: COLORS.surface, flexDirection: 'row', alignItems: 'center',
    padding: 12, borderRadius: 14, gap: 10, width: 140, borderWidth: 1, borderColor: COLORS.border
  },
  mIconWrap: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  mStats: {},
  mValue: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  mLabel: { fontSize: 10, color: COLORS.textMuted, marginTop: 1 },

  // Custom Calendar
  calendarCard: {
    backgroundColor: COLORS.surface, marginHorizontal: 16, borderRadius: 18,
    padding: 16, borderStyle: 'solid', borderWidth: 1, borderColor: COLORS.border, marginBottom: 16
  },
  calNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  calTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  weekHeaders: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  weekTxt: { width: (width - 64) / 7, textAlign: 'center', color: COLORS.textMuted, fontSize: 11, fontWeight: '700' },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 0 },
  cell: {
    width: (width - 64) / 7, height: 36, justifyContent: 'center', alignItems: 'center',
    borderRadius: 18, marginVertical: 3
  },
  cellWorkout: { backgroundColor: COLORS.accent + '25', borderWidth: 1, borderColor: COLORS.accent + '50' },
  cellSelected: { backgroundColor: COLORS.accent, borderWidth: 1.5, borderColor: COLORS.accentLight },
  cellNumText: { color: COLORS.textMuted, fontSize: 12, fontWeight: '500' },

  // Section Headers
  sectionContainer: { marginHorizontal: 16, marginBottom: 12 },
  secTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 10 },
  secHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  clearBtnText: { color: COLORS.accentLight, fontSize: 12, fontWeight: '600' },

  // Weekly Charts
  chartContainer: { backgroundColor: COLORS.surface, borderRadius: 18, padding: 8, borderWidth: 1, borderColor: COLORS.border },
  emptyChart: { height: 180, justifyContent: 'center', alignItems: 'center', gap: 10 },
  emptyChartText: { color: COLORS.textMuted, fontSize: 12, fontWeight: '600' },

  // Muscle Volume
  muscleContainer: { backgroundColor: COLORS.surface, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: COLORS.border, gap: 10 },
  muscleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  muscleInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  muscleName: { fontSize: 13, color: COLORS.text, fontWeight: '600' },
  muscleReps: { fontSize: 12, color: COLORS.accentLight, fontWeight: '700' },

  // Filters
  filterRow: { gap: 8, paddingHorizontal: 0, paddingBottom: 10, marginTop: 4 },
  filterPill: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border
  },
  filterPillActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  filterText: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  filterTextActive: { color: '#fff' },

  // Workout card lists
  workoutCard: {
    backgroundColor: COLORS.surface, borderRadius: 16,
    marginBottom: 10, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  cardName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  cardDate: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingBottom: 12, flexWrap: 'wrap' },
  summaryItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  summaryText: { fontSize: 11, color: COLORS.textMuted },
  exList: { paddingHorizontal: 14, paddingBottom: 12 },
  divider: { height: 1, backgroundColor: COLORS.border, marginBottom: 10 },
  setsContainer: { backgroundColor: COLORS.card, borderRadius: 10, padding: 8 },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 3 },
  setNumBadge: { width: 18, height: 18, borderRadius: 5, backgroundColor: COLORS.accent + '25', justifyContent: 'center', alignItems: 'center' },
  setDetail: { flex: 1, fontSize: 12, color: COLORS.text },
  setVol: { fontSize: 11, color: COLORS.textMuted },
  notesBox: { marginTop: 10, backgroundColor: COLORS.card, borderRadius: 10, padding: 8 },
  notesLabel: { fontSize: 10, fontWeight: '700', color: COLORS.accentLight, textTransform: 'uppercase', marginBottom: 2 },
  notesText: { fontSize: 12, color: COLORS.textMuted },
  emptyList: { paddingVertical: 24, textAlign: 'center', color: COLORS.textMuted, fontSize: 12 },

  // Modal styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: COLORS.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, maxHeight: '85%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  inputLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600', marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: COLORS.surface, color: COLORS.text,
    padding: 10, borderRadius: 10, fontSize: 14,
  },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typePill: {
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14,
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
  },
  typePillActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  typeText: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  typeTextActive: { color: '#fff' },
  saveBtn: {
    backgroundColor: COLORS.accent, padding: 14, borderRadius: 10,
    alignItems: 'center', marginTop: 20, marginBottom: 10,
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});