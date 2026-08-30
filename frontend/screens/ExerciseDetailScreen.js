import React from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Image,
    SafeAreaView,
    StatusBar,
    Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../data/mockData';
import Toast from 'react-native-toast-message';

const { width } = Dimensions.get('window');

const DIFFICULTY_COLORS = {
    Beginner: COLORS.success,
    Intermediate: COLORS.warning,
    Advanced: COLORS.danger,
};

const TYPE_ICONS = {
    Compound: 'git-merge-outline',
    Isolation: 'radio-button-on-outline',
    Isometric: 'pause-outline',
};

export default function ExerciseDetailScreen({ exercise, onBack }) {
    if (!exercise) return null;

    const handleStartWorkout = () => {
        Toast.show({
            type: 'success',
            text1: 'Workout Started! 🏋️',
            text2: `You are now performing: ${exercise.name}`,
            visibilityTime: 4000,
        });
    };

    const diffColor = DIFFICULTY_COLORS[exercise.difficulty] || COLORS.accent;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Custom Header Bar */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.8}>
                    <Ionicons name="chevron-back" size={24} color={COLORS.text} />
                    <Text style={styles.backText}>Exercises</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle} numberOfLines={1}>{exercise.name}</Text>
                <View style={{ width: 44 }} /> {/* Spacer to align title */}
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Banner Image */}
                <View style={styles.imageContainer}>
                    <Image source={{ uri: exercise.imageUri }} style={styles.image} />
                    <View style={styles.imageOverlay} />
                    <Text style={styles.emoji}>{exercise.emoji}</Text>
                </View>

                <View style={styles.contentWrap}>
                    {/* Title and Badges */}
                    <Text style={styles.name}>{exercise.name}</Text>

                    <View style={styles.badgesRow}>
                        <View style={[styles.badge, { backgroundColor: diffColor + '20' }]}>
                            <View style={[styles.badgeDot, { backgroundColor: diffColor }]} />
                            <Text style={[styles.badgeText, { color: diffColor }]}>{exercise.difficulty}</Text>
                        </View>

                        <View style={[styles.badge, { backgroundColor: COLORS.accent + '20' }]}>
                            <Ionicons name={TYPE_ICONS[exercise.type] || 'body-outline'} size={12} color={COLORS.accentLight} />
                            <Text style={[styles.badgeText, { color: COLORS.accentLight }]}>{exercise.type}</Text>
                        </View>

                        <View style={[styles.badge, { backgroundColor: COLORS.surface }]}>
                            <Ionicons name="barbell-outline" size={12} color={COLORS.textMuted} />
                            <Text style={[styles.badgeText, { color: COLORS.textMuted }]}>{exercise.equipment}</Text>
                        </View>
                    </View>

                    {/* Muscle Focus Card */}
                    <View style={styles.focusCard}>
                        <View style={styles.focusCell}>
                            <Text style={styles.focusLabel}>Primary Muscle</Text>
                            <Text style={styles.focusValue}>{exercise.muscleGroup}</Text>
                        </View>
                        {exercise.secondaryMuscles && exercise.secondaryMuscles.length > 0 && (
                            <View style={[styles.focusCell, { borderLeftWidth: 1, borderLeftColor: COLORS.border, paddingLeft: 16 }]}>
                                <Text style={styles.focusLabel}>Secondary Muscles</Text>
                                <Text style={styles.focusValue}>{exercise.secondaryMuscles.join(', ')}</Text>
                            </View>
                        )}
                    </View>

                    {/* Description */}
                    <Text style={styles.sectionLabel}>About the Movement</Text>
                    <Text style={styles.description}>{exercise.description}</Text>

                    {/* Coaching Instructions */}
                    <Text style={[styles.sectionLabel, { marginTop: 24 }]}>How to Perform</Text>
                    {exercise.tips && exercise.tips.map((tip, idx) => (
                        <View key={idx} style={styles.instructionStep}>
                            <View style={styles.stepNumberContainer}>
                                <Text style={styles.stepNumber}>{idx + 1}</Text>
                            </View>
                            <Text style={styles.stepText}>{tip}</Text>
                        </View>
                    ))}
                </View>
            </ScrollView>

            {/* Action Button Container */}
            <View style={styles.footerBtnContainer}>
                <TouchableOpacity style={styles.startBtn} onPress={handleStartWorkout} activeOpacity={0.88}>
                    <Ionicons name="play" size={20} color="#fff" />
                    <Text style={styles.startBtnText}>Start Workout</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        backgroundColor: COLORS.bg,
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        width: 90,
    },
    backText: {
        color: COLORS.text,
        fontSize: 16,
        fontWeight: '500',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.text,
        flex: 1,
        textAlign: 'center',
    },
    scrollContent: {
        paddingBottom: 110,
    },
    imageContainer: {
        width: '100%',
        height: 220,
        position: 'relative',
        backgroundColor: COLORS.surface,
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    imageOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(15, 23, 42, 0.4)', // tint overlay
    },
    emoji: {
        fontSize: 48,
        position: 'absolute',
        bottom: -20,
        right: 24,
        backgroundColor: COLORS.surface,
        padding: 10,
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 3,
        borderColor: COLORS.border,
    },
    contentWrap: {
        paddingHorizontal: 20,
        paddingTop: 30,
    },
    name: {
        fontSize: 26,
        fontWeight: '800',
        color: COLORS.text,
        width: '80%',
        lineHeight: 32,
    },
    badgesRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 16,
        marginBottom: 24,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    badgeDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '700',
    },
    focusCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginBottom: 26,
    },
    focusCell: {
        flex: 1,
        justifyContent: 'center',
    },
    focusLabel: {
        fontSize: 10,
        color: COLORS.textFaint,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    focusValue: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },
    sectionLabel: {
        fontSize: 13,
        fontWeight: '800',
        color: COLORS.accentLight,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 10,
    },
    description: {
        fontSize: 15,
        color: COLORS.textMuted,
        lineHeight: 24,
    },
    instructionStep: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        marginBottom: 14,
        backgroundColor: COLORS.surface + '60',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.02)',
    },
    stepNumberContainer: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: COLORS.accent,
        justifyContent: 'center',
        alignItems: 'center',
    },
    stepNumber: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '700',
    },
    stepText: {
        flex: 1,
        fontSize: 14,
        color: COLORS.text,
        lineHeight: 20,
    },
    footerBtnContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: COLORS.bg,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    startBtn: {
        backgroundColor: COLORS.accent,
        borderRadius: 16,
        paddingVertical: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        shadowColor: COLORS.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 5,
    },
    startBtnText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 16,
    },
});
