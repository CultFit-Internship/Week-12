import React, { useState, useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity,
    ActivityIndicator, StatusBar, ScrollView, Animated,
    Easing, Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import Toast from 'react-native-toast-message';
import api from '../api/axiosConfig';
import { COLORS } from '../data/mockData';

const { width } = Dimensions.get('window');

const PRESETS = [
    { id: 'squats', name: 'Bodyweight Squats', baseMet: 5.0, calPerRep: 0.6, targetMuscle: 'Legs' },
    { id: 'pushups', name: 'Push-ups', baseMet: 8.0, calPerRep: 0.4, targetMuscle: 'Chest' },
    { id: 'lunges', name: 'Lunges', baseMet: 4.5, calPerRep: 0.5, targetMuscle: 'Legs' },
    { id: 'plank', name: 'Plank Hold', baseMet: 3.0, calPerRep: 0.2, targetMuscle: 'Core' }
];

export default function AITrainerScreen({ navigation }) {
    const [selectedEx, setSelectedEx] = useState(PRESETS[0]);
    const [isActive, setIsActive] = useState(false);
    const [reps, setReps] = useState(0);
    const [goodReps, setGoodReps] = useState(0);
    const [isMuted, setIsMuted] = useState(false);
    const [currentFeedback, setCurrentFeedback] = useState('Position yourself in view');
    const [formStatus, setFormStatus] = useState('neutral'); // neutral, good, warning

    // Timer state
    const [workoutDuration, setWorkoutDuration] = useState(0);

    // Summary view toggle
    const [showSummary, setShowSummary] = useState(false);
    const [saving, setSaving] = useState(false);

    // Animating values for skeleton & visuals
    const repProgress = useRef(new Animated.Value(0)).current; // 0 to 1 rep cycle
    const gridAnim = useRef(new Animated.Value(0)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;

    // Speak logic wrapper
    const triggerSpeech = (text) => {
        if (!isMuted) {
            Speech.stop();
            Speech.speak(text, { language: 'en', rate: 0.95 });
        }
    };

    // Pulse animation for AI active indicator
    useEffect(() => {
        if (isActive) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.2, duration: 1000, useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
                ])
            ).start();
        } else {
            pulseAnim.setValue(1);
        }
    }, [isActive]);

    // Scanline grid animation
    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(gridAnim, { toValue: 1, duration: 3000, easing: Easing.linear, useNativeDriver: true }),
                Animated.timing(gridAnim, { toValue: 0, duration: 0, useNativeDriver: true })
            ])
        ).start();
    }, []);

    // Timer effect
    useEffect(() => {
        let interval = null;
        if (isActive && !showSummary) {
            interval = setInterval(() => {
                setWorkoutDuration((prev) => prev + 1);
            }, 1000);
        } else {
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [isActive, showSummary]);

    // Rep cycle simulator
    useEffect(() => {
        let simulator = null;
        if (isActive && !showSummary) {
            const runCycle = () => {
                const cycleDuration = selectedEx.id === 'plank' ? 5000 : 3500;

                // 1. Descend phase
                Animated.timing(repProgress, {
                    toValue: 1,
                    duration: cycleDuration * 0.45,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: false
                }).start(() => {
                    // Pause/check at depth
                    setTimeout(() => {
                        // Determine form quality
                        const isGoodForm = Math.random() > 0.18; // 82% success rate

                        if (isGoodForm) {
                            setFormStatus('good');
                            setCurrentFeedback('Excellent form! Keep going.');
                            triggerSpeech('Perfect form');
                        } else {
                            setFormStatus('warning');
                            const tips = {
                                squats: 'Keep your chest up and weight on heels.',
                                pushups: 'Squeeze your core, do not sag your hips.',
                                lunges: 'Keep your front knee behind your toes.',
                                plank: 'Brace your core, do not drop your back.'
                            };
                            setCurrentFeedback(tips[selectedEx.id]);
                            triggerSpeech(selectedEx.id === 'squats' ? 'Keep chest up' : 'Brace your core');
                        }

                        // 2. Ascend phase
                        Animated.timing(repProgress, {
                            toValue: 0,
                            duration: cycleDuration * 0.45,
                            easing: Easing.inOut(Easing.ease),
                            useNativeDriver: false
                        }).start(() => {
                            // Increment reps
                            setReps((prev) => {
                                const nextReps = prev + 1;
                                triggerSpeech(selectedEx.id === 'plank' ? `Hold time up` : `${nextReps}`);
                                return nextReps;
                            });
                            if (isGoodForm) setGoodReps((prev) => prev + 1);

                            // Proceed next rep after small pause
                            simulator = setTimeout(runCycle, 1500);
                        });
                    }, 400);
                });
            };

            // Delay first rep slightly
            simulator = setTimeout(runCycle, 2000);
            triggerSpeech(`Starting ${selectedEx.name}. Get ready.`);
        }

        return () => {
            clearTimeout(simulator);
            repProgress.setValue(0);
        };
    }, [isActive, selectedEx]);

    const handleStartStop = () => {
        if (isActive) {
            setIsActive(false);
            triggerSpeech('Workout paused');
        } else {
            setIsActive(true);
        }
    };

    const handleFinish = () => {
        setIsActive(false);
        triggerSpeech('Workout finished. Reviewing summary.');
        setShowSummary(true);
    };

    const resetAll = () => {
        setReps(0);
        setGoodReps(0);
        setWorkoutDuration(0);
        setShowSummary(false);
        setCurrentFeedback('Position yourself in view');
        setFormStatus('neutral');
    };

    const handleSave = async () => {
        setSaving(true);
        const formPercentage = reps > 0 ? Math.round((goodReps / reps) * 100) : 100;
        const estCalories = Math.round(reps * selectedEx.calPerRep);

        try {
            const payload = {
                duration: Math.max(1, Math.round(workoutDuration / 60)),
                type: selectedEx.id === 'plank' ? 'flexibility' : 'strength',
                form_score: formPercentage,
                calories: estCalories,
                notes: `AI Trainer: Completed ${reps} reps of ${selectedEx.name}. Form accuracy of ${formPercentage}%.`,
                exercises: [
                    {
                        name: selectedEx.name,
                        sets: 1,
                        reps: reps,
                        weight: 0,
                        duration: workoutDuration
                    }
                ]
            };

            await api.post('/workouts/', payload);
            Toast.show({ type: 'success', text1: 'Workout Saved to History!' });
            resetAll();
            // Navigate to Log list
            if (navigation) {
                navigation.navigate('WorkoutLog');
            }
        } catch (error) {
            Toast.show({ type: 'error', text1: 'Failed to save workout' });
        } finally {
            setSaving(false);
        }
    };

    // Compile interactive skeletal keypoint coordinate movements
    // Hip coordinate goes down, knee bends, shoulder moves down during squat cycle
    const containerHeight = 280;

    // Base joints
    const shoulderX = width / 2;
    const shoulderY = 70;
    const spineLength = 65;

    const hipX = width / 2;
    // Hip moves down relative to progress
    const hipY = repProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [shoulderY + spineLength, shoulderY + spineLength + 32]
    });

    // Knee moves down and slightly wide
    const kneeY = repProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [shoulderY + spineLength + 60, shoulderY + spineLength + 75]
    });
    const kneeOffset = repProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [24, 38]
    });

    // Ankles are stable on the floor
    const ankleLeftX = width / 2 - 28;
    const ankleRightX = width / 2 + 28;
    const ankleY = containerHeight - 30;

    // Arms position
    const elbowY = repProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [110, 125]
    });

    const translateScanline = gridAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-30, containerHeight + 30]
    });

    const getFormColor = () => {
        if (formStatus === 'good') return COLORS.success;
        if (formStatus === 'warning') return COLORS.danger;
        return COLORS.accent;
    };

    const getFormatTime = (sec) => {
        const mins = Math.floor(sec / 60);
        const secs = sec % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* HEADER */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>AI Trainer</Text>
                    <Text style={styles.headerSub}>Real-time Feedback Engine</Text>
                </View>
                <TouchableOpacity
                    style={[styles.audioBtn, isMuted && styles.audioBtnMuted]}
                    onPress={() => setIsMuted(!isMuted)}
                >
                    <Ionicons name={isMuted ? 'volume-mute-outline' : 'volume-medium-outline'} size={20} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            {!showSummary ? (
                <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }}>

                    {/* EXERCISE SELECTOR */}
                    <View style={styles.selectCard}>
                        <Text style={styles.cardTitle}>Choose Exercise</Text>
                        <View style={styles.presetsRow}>
                            {PRESETS.map((p) => {
                                const isSelected = selectedEx.id === p.id;
                                return (
                                    <TouchableOpacity
                                        key={p.id}
                                        disabled={isActive}
                                        style={[styles.presetPill, isSelected && styles.presetPillActive, isActive && { opacity: 0.5 }]}
                                        onPress={() => setSelectedEx(p)}
                                    >
                                        <Text style={[styles.presetText, isSelected && styles.presetTextActive]}>{p.name}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    {/* VIEWPORT / CAMERA SIMULATION */}
                    <View style={styles.viewportContainer}>
                        <View style={styles.viewport}>

                            {/* Scanline Grid */}
                            <Animated.View style={[styles.scanline, { transform: [{ translateY: translateScanline }] }]} />

                            {/* Status Indicator */}
                            <View style={styles.viewportOverlay}>
                                <View style={styles.aiBadge}>
                                    <Animated.View style={[styles.aiDot, { transform: [{ scale: pulseAnim }] }]} />
                                    <Text style={styles.aiText}>{isActive ? 'LIVE POSE TRACKING' : 'CAMERA ACTIVE'}</Text>
                                </View>
                            </View>

                            {/* DRAW SKELETON */}
                            <View style={StyleSheet.absoluteFill}>
                                {/* Torso/Spine */}
                                <Animated.View style={[styles.boneLine, {
                                    left: shoulderX,
                                    top: shoulderY,
                                    height: Animated.subtract(hipY, shoulderY),
                                    width: 3,
                                    backgroundColor: getFormColor()
                                }]} />

                                {/* Left Shoulder to Hip Link */}
                                {/* Left Leg Bones */}
                                <Animated.View style={[styles.jointDot, { left: shoulderX - 25, top: shoulderY, backgroundColor: COLORS.accentLight }]} />
                                <Animated.View style={[styles.jointDot, { left: shoulderX + 25, top: shoulderY, backgroundColor: COLORS.accentLight }]} />
                                <Animated.View style={[styles.jointDot, { left: shoulderX, top: shoulderY, backgroundColor: getFormColor() }]} />

                                {/* Animated Legs links */}
                                {/* Hip to knees */}
                                <Animated.View style={[styles.jointDot, { left: hipX, top: hipY, backgroundColor: getFormColor() }]} />

                                {/* Left Knee */}
                                <Animated.View style={[styles.jointDot, {
                                    left: Animated.subtract(hipX, kneeOffset),
                                    top: kneeY,
                                    backgroundColor: getFormColor()
                                }]} />

                                {/* Right Knee */}
                                <Animated.View style={[styles.jointDot, {
                                    left: Animated.add(hipX, kneeOffset),
                                    top: kneeY,
                                    backgroundColor: getFormColor()
                                }]} />

                                {/* Ankles */}
                                <View style={[styles.jointDot, { left: ankleLeftX, top: ankleY, backgroundColor: COLORS.accentLight }]} />
                                <View style={[styles.jointDot, { left: ankleRightX, top: ankleY, backgroundColor: COLORS.accentLight }]} />

                                {/* Arms */}
                                <Animated.View style={[styles.jointDot, { left: shoulderX - 35, top: elbowY, backgroundColor: COLORS.accentLight }]} />
                                <Animated.View style={[styles.jointDot, { left: shoulderX + 35, top: elbowY, backgroundColor: COLORS.accentLight }]} />
                            </View>

                            {/* Large feedback display */}
                            <View style={[styles.feedbackBanner, { borderColor: getFormColor() + '60' }]}>
                                <Ionicons
                                    name={formStatus === 'good' ? 'checkmark-circle' : formStatus === 'warning' ? 'alert-circle' : 'analytics'}
                                    size={16}
                                    color={getFormColor()}
                                />
                                <Text style={[styles.feedbackText, { color: getFormColor() }]} numberOfLines={1}>
                                    {currentFeedback}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* LOWER CONTROLS / STATS */}
                    <View style={styles.metricsContainer}>
                        <View style={styles.metricWidget}>
                            <Text style={styles.metricVal}>{reps}</Text>
                            <Text style={styles.metricLbl}>{selectedEx.id === 'plank' ? 'Completed Holds' : 'Total Reps'}</Text>
                        </View>
                        <View style={styles.metricDivider} />
                        <View style={styles.metricWidget}>
                            <Text style={styles.metricVal}>{getFormatTime(workoutDuration)}</Text>
                            <Text style={styles.metricLbl}>Duration</Text>
                        </View>
                        <View style={styles.metricDivider} />
                        <View style={styles.metricWidget}>
                            <Text style={styles.metricVal}>
                                {reps > 0 ? `${Math.round((goodReps / reps) * 100)}%` : '---'}
                            </Text>
                            <Text style={styles.metricLbl}>Form Score</Text>
                        </View>
                    </View>

                    {/* LAUNCH TRIGGERS */}
                    <View style={styles.actionsRow}>
                        <TouchableOpacity
                            style={[styles.primaryBtn, isActive && styles.stopBtn]}
                            activeOpacity={0.88}
                            onPress={handleStartStop}
                        >
                            <Ionicons name={isActive ? 'pause-outline' : 'play-outline'} size={18} color="#fff" />
                            <Text style={styles.btnText}>{isActive ? 'Pause Trainer' : 'Start AI Trainer'}</Text>
                        </TouchableOpacity>

                        {(reps > 0 || workoutDuration > 5) && (
                            <TouchableOpacity
                                style={styles.finishBtn}
                                activeOpacity={0.88}
                                onPress={handleFinish}
                            >
                                <Ionicons name={isActive ? 'stop' : 'checkmark-done'} size={18} color="#fff" />
                                <Text style={styles.btnText}>Finish Session</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                </ScrollView>
            ) : (
                /* WORKOUT SESSION SUMMARY SCREEN */
                <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.summaryContainer}>
                    <View style={styles.summaryHeader}>
                        <View style={styles.summaryIconWrap}>
                            <Ionicons name="trophy-outline" size={44} color={COLORS.warning} />
                        </View>
                        <Text style={styles.summaryTitle}>Session Completed!</Text>
                        <Text style={styles.summarySub}>{selectedEx.name}</Text>
                    </View>

                    <View style={styles.cardContainer}>
                        <View style={styles.summaryRow}>
                            <View style={styles.summaryItem}>
                                <Text style={styles.summaryVal}>{reps}</Text>
                                <Text style={styles.summaryLbl}>Reps Completed</Text>
                            </View>
                            <View style={styles.summaryItem}>
                                <Text style={styles.summaryVal}>{getFormatTime(workoutDuration)}</Text>
                                <Text style={styles.summaryLbl}>Duration</Text>
                            </View>
                        </View>

                        <View style={[styles.summaryRow, { marginTop: 20 }]}>
                            <View style={styles.summaryItem}>
                                <Text style={[styles.summaryVal, { color: COLORS.success }]}>
                                    {reps > 0 ? `${Math.round((goodReps / reps) * 100)}%` : '100%'}
                                </Text>
                                <Text style={styles.summaryLbl}>Form Accuracy</Text>
                            </View>
                            <View style={styles.summaryItem}>
                                <Text style={[styles.summaryVal, { color: COLORS.accentLight }]}>
                                    {Math.round(reps * selectedEx.calPerRep)} kcal
                                </Text>
                                <Text style={styles.summaryLbl}>Estimated Cal Burn</Text>
                            </View>
                        </View>
                    </View>

                    {/* SAVE CONTROLS */}
                    <TouchableOpacity
                        style={styles.saveBtn}
                        activeOpacity={0.85}
                        onPress={handleSave}
                        disabled={saving}
                    >
                        {saving ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <Ionicons name="cloud-upload-outline" size={20} color="#fff" />
                                <Text style={styles.saveBtnText}>Save to Workout History</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.discardBtn} activeOpacity={0.8} onPress={resetAll} disabled={saving}>
                        <Text style={styles.discardBtnText}>Discard Workout</Text>
                    </TouchableOpacity>
                </ScrollView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg },
    header: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
        borderBottomWidth: 1, borderBottomColor: COLORS.border
    },
    headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
    headerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 1 },
    audioBtn: {
        backgroundColor: COLORS.surface, width: 38, height: 38, borderRadius: 10,
        justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border
    },
    audioBtnMuted: { backgroundColor: COLORS.danger + '20', borderColor: COLORS.danger },

    // Exercise selector
    selectCard: { backgroundColor: COLORS.surface, margin: 16, borderRadius: 16, padding: 14 },
    cardTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', marginBottom: 10 },
    presetsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
    presetPill: {
        paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
        backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border
    },
    presetPillActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
    presetText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
    presetTextActive: { color: COLORS.text, fontWeight: '700' },

    // Viewport
    viewportContainer: { paddingHorizontal: 16, marginBottom: 16 },
    viewport: {
        height: 280, backgroundColor: '#090d16', borderRadius: 20,
        overflow: 'hidden', borderWidth: 1.5, borderColor: COLORS.border,
        justifyContent: 'flex-end', position: 'relative'
    },
    scanline: {
        position: 'absolute', left: 0, right: 0, height: 1.5,
        backgroundColor: COLORS.accent + '60', zIndex: 1
    },
    viewportOverlay: { position: 'absolute', top: 12, left: 12, zIndex: 10 },
    aiBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: 'rgba(9, 13, 22, 0.75)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8
    },
    aiDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.accent },
    aiText: { fontSize: 10, fontWeight: '700', color: COLORS.text, letterSpacing: 0.5 },

    // Skeleton overlays
    boneLine: { position: 'absolute', transform: [{ translateX: -1.5 }] },
    jointDot: {
        position: 'absolute', width: 8, height: 8, borderRadius: 4,
        transform: [{ translateX: -4 }, { translateY: -4 }]
    },

    feedbackBanner: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: 'rgba(30, 41, 59, 0.9)', marginHorizontal: 16, marginBottom: 16,
        padding: 10, borderRadius: 12, borderWidth: 1, zIndex: 10
    },
    feedbackText: { fontSize: 12, fontWeight: '600', flex: 1 },

    // Metrics
    metricsContainer: {
        flexDirection: 'row', backgroundColor: COLORS.surface,
        marginHorizontal: 16, borderRadius: 16, padding: 14, marginBottom: 16
    },
    metricWidget: { flex: 1, alignItems: 'center' },
    metricVal: { fontSize: 24, fontWeight: '800', color: COLORS.text },
    metricLbl: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600', marginTop: 2 },
    metricDivider: { width: 1, backgroundColor: COLORS.border },

    // Actions
    actionsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10 },
    primaryBtn: {
        flex: 1, backgroundColor: COLORS.accent, flexDirection: 'row',
        justifyContent: 'center', alignItems: 'center', gap: 8,
        paddingVertical: 15, borderRadius: 12
    },
    stopBtn: { backgroundColor: COLORS.warning },
    finishBtn: {
        flex: 1, backgroundColor: COLORS.success, flexDirection: 'row',
        justifyContent: 'center', alignItems: 'center', gap: 8,
        paddingVertical: 15, borderRadius: 12
    },
    btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },

    // Summary styles
    summaryContainer: { alignItems: 'center', padding: 24 },
    summaryHeader: { alignItems: 'center', marginTop: 10, marginBottom: 24 },
    summaryIconWrap: {
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: COLORS.warning + '20', justifyContent: 'center', alignItems: 'center',
        marginBottom: 16
    },
    summaryTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
    summarySub: { fontSize: 16, color: COLORS.textMuted, fontWeight: '500', marginTop: 4 },

    cardContainer: {
        backgroundColor: COLORS.surface, width: '100%', borderRadius: 20,
        padding: 20, marginBottom: 24, borderWidth: 1, borderColor: COLORS.border
    },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-around' },
    summaryItem: { alignItems: 'center' },
    summaryVal: { fontSize: 26, fontWeight: '800', color: COLORS.text },
    summaryLbl: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600', marginTop: 4 },

    saveBtn: {
        width: '100%', backgroundColor: COLORS.accent, flexDirection: 'row',
        justifyContent: 'center', alignItems: 'center', gap: 8,
        paddingVertical: 16, borderRadius: 12, marginBottom: 12
    },
    saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    discardBtn: { paddingVertical: 12 },
    discardBtnText: { color: COLORS.danger, fontSize: 15, fontWeight: '600' }
});
