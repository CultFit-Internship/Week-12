import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, EXERCISES, MUSCLE_GROUPS } from '../data/mockData';
import ExerciseDetailScreen from './ExerciseDetailScreen';

const DIFFICULTY_COLORS = {
  Beginner: COLORS.success,
  Intermediate: COLORS.warning,
  Advanced: COLORS.danger,
};

const DIFFICULTY_LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

const TYPE_ICONS = {
  Compound: 'git-merge-outline',
  Isolation: 'radio-button-on-outline',
  Isometric: 'pause-outline',
};

// ─── DIFFICULTY BADGE ────────────────────────────────────────────────────────
const DiffBadge = ({ difficulty }) => (
  <View style={[styles.badge, { backgroundColor: DIFFICULTY_COLORS[difficulty] + '15' }]}>
    <Text style={[styles.badgeText, { color: DIFFICULTY_COLORS[difficulty] }]}>
      {difficulty}
    </Text>
  </View>
);

// ─── EXERCISE CARD ────────────────────────────────────────────────────────────
const ExerciseCard = ({ exercise, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={() => onPress(exercise)} activeOpacity={0.82}>
    <Image source={{ uri: exercise.imageUri }} style={styles.cardImage} />
    <View style={styles.cardContent}>
      <View style={styles.cardTop}>
        <Text style={styles.cardEmoji}>{exercise.emoji}</Text>
        <DiffBadge difficulty={exercise.difficulty} />
      </View>
      <Text style={styles.cardName} numberOfLines={1}>{exercise.name}</Text>
      <Text style={styles.cardMuscle}>{exercise.muscleGroup}</Text>
      <View style={styles.cardFooter}>
        <View style={styles.cardTypeRow}>
          <Ionicons name={TYPE_ICONS[exercise.type] || 'body-outline'} size={11} color={COLORS.textMuted} />
          <Text style={styles.cardType}>{exercise.type}</Text>
        </View>
        <Text style={styles.cardEquip}>{exercise.equipment}</Text>
      </View>
    </View>
  </TouchableOpacity>
);

// ─── MAIN SCREEN ─────────────────────────────────────────────────────────────
export default function ExerciseLibraryScreen() {
  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedExercise, setSelectedExercise] = useState(null);

  const filtered = useMemo(() => {
    return EXERCISES.filter(e => {
      const matchesGroup = selectedGroup === 'All' || e.muscleGroup === selectedGroup;
      const matchesDifficulty = selectedDifficulty === 'All' || e.difficulty === selectedDifficulty;
      const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.muscleGroup.toLowerCase().includes(search.toLowerCase()) ||
        e.equipment.toLowerCase().includes(search.toLowerCase());
      return matchesGroup && matchesDifficulty && matchesSearch;
    });
  }, [search, selectedGroup, selectedDifficulty]);

  // Handle detailed page layout switch
  if (selectedExercise) {
    return (
      <ExerciseDetailScreen
        exercise={selectedExercise}
        onBack={() => setSelectedExercise(null)}
      />
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.screenHeader}>
        <View>
          <Text style={styles.screenTitle}>Exercise Library</Text>
          <Text style={styles.screenSubtitle}>Explore form guides and start sets</Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.screenCount}>{filtered.length} moves</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search moves, muscles, gear..."
          placeholderTextColor={COLORS.textFaint}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Sections */}
      <View style={styles.filtersContainer}>
        {/* Muscle Groups */}
        <View style={styles.filterRowWrap}>
          <Text style={styles.filterRowLabel}>Muscle:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {MUSCLE_GROUPS.map(g => (
              <TouchableOpacity
                key={g}
                style={[styles.filterPill, selectedGroup === g && styles.filterPillActive]}
                onPress={() => setSelectedGroup(g)}
                activeOpacity={0.8}
              >
                <Text style={[styles.filterText, selectedGroup === g && styles.filterTextActive]}>
                  {g}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Difficulty */}
        <View style={[styles.filterRowWrap, { marginTop: 8 }]}>
          <Text style={styles.filterRowLabel}>Level:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {DIFFICULTY_LEVELS.map(d => (
              <TouchableOpacity
                key={d}
                style={[styles.filterPill, selectedDifficulty === d && styles.filterPillActive]}
                onPress={() => setSelectedDifficulty(d)}
                activeOpacity={0.8}
              >
                <Text style={[styles.filterText, selectedDifficulty === d && styles.filterTextActive]}>
                  {d}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Grid */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.grid}>
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={48} color={COLORS.textFaint} />
            <Text style={styles.emptyText}>No exercises found</Text>
            <Text style={styles.emptySubText}>Try adjusting your search criteria</Text>
          </View>
        ) : (
          <View style={styles.cardGrid}>
            {filtered.map(ex => (
              <ExerciseCard key={ex.id} exercise={ex} onPress={setSelectedExercise} />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },

  screenHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 14,
  },
  screenTitle: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  screenSubtitle: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  countBadge: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  screenCount: { fontSize: 13, color: COLORS.accentLight, fontWeight: '700' },

  // Search
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.surface, borderRadius: 14, marginHorizontal: 16,
    paddingHorizontal: 14, paddingVertical: 12,
    borderWidth: 1, borderColor: COLORS.border,
    marginBottom: 8,
  },
  searchInput: { flex: 1, color: COLORS.text, fontSize: 15 },

  // Filter container
  filtersContainer: {
    paddingVertical: 10,
  },
  filterRowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
  },
  filterRowLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textFaint,
    width: 50,
    textTransform: 'uppercase',
  },
  filterScroll: { paddingRight: 16, gap: 8 },
  filterPill: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10,
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
  },
  filterPillActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  filterText: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  filterTextActive: { color: '#fff', fontWeight: '700' },

  // Grid
  grid: { padding: 14, paddingBottom: 32 },
  cardGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  emptyState: { flex: 1, alignItems: 'center', paddingTop: 80, gap: 8 },
  emptyText: { fontSize: 16, fontWeight: '700', color: COLORS.textMuted },
  emptySubText: { fontSize: 13, color: COLORS.textFaint },

  // Card
  card: {
    width: '48%', backgroundColor: COLORS.surface, borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.03)',
  },
  cardImage: { width: '100%', height: 110, resizeMode: 'cover' },
  cardContent: { padding: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  cardEmoji: { fontSize: 18 },
  cardName: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
  cardMuscle: { fontSize: 12, color: COLORS.accentLight, fontWeight: '600', marginBottom: 8 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTypeRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  cardType: { fontSize: 11, color: COLORS.textMuted },
  cardEquip: { fontSize: 10, color: COLORS.textFaint },

  // Badge
  badge: {
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6,
  },
  badgeText: { fontSize: 10, fontWeight: '700' },
});
