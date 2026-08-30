import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../data/mockData';
import Toast from 'react-native-toast-message';

export default function RegisterScreen({ onSwitchToLogin }) {
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Account
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Step 2: Physics
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  // Step 3: Preferences
  const [expLevel, setExpLevel] = useState('Intermediate');
  const [goal, setGoal] = useState('Build Muscle');

  // Animation for progress bar
  const progressAnim = useRef(new Animated.Value(1)).current; // 1 represents step 1

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: step,
      duration: 350,
      useNativeDriver: false,
    }).start();
  }, [step]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [1, 3],
    outputRange: ['33.3%', '100%'],
  });

  const handleNextStep = () => {
    if (step === 1) {
      if (!username.trim() || !email.trim() || !password) {
        Toast.show({ type: 'error', text1: 'All fields are required' });
        return;
      }
      if (password.length < 8) {
        Toast.show({ type: 'error', text1: 'Password must be at least 8 characters' });
        return;
      }
      if (!email.includes('@')) {
        Toast.show({ type: 'error', text1: 'Please enter a valid email address' });
        return;
      }
      setStep(2);
    } else if (step === 2) {
      const hVal = parseFloat(height);
      const wVal = parseFloat(weight);
      if (!height || !weight || isNaN(hVal) || isNaN(wVal)) {
        Toast.show({ type: 'error', text1: 'Please enter height and weight' });
        return;
      }
      if (hVal < 100 || hVal > 250) {
        Toast.show({ type: 'error', text1: 'Please enter a real height (100 - 250 cm)' });
        return;
      }
      if (wVal < 30 || wVal > 250) {
        Toast.show({ type: 'error', text1: 'Please enter a real weight (30 - 250 kg)' });
        return;
      }
      setStep(3);
    }
  };

  const handlePrevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleRegister = async () => {
    setSubmitting(true);
    const success = await register(
      username.trim(),
      email.trim(),
      password,
      height,
      weight,
      goal,
      expLevel
    );
    setSubmitting(false);
    if (success) {
      onSwitchToLogin();
    }
  };

  // Rendering step configurations
  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.sectionTitle}>Create Credentials</Text>
      <Text style={styles.sectionSubtitle}>Let's secure your workout space.</Text>

      <View style={styles.inputWrap}>
        <Ionicons name="person-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor={COLORS.textFaint}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputWrap}>
        <Ionicons name="mail-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={COLORS.textFaint}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
      </View>

      <View style={styles.inputWrap}>
        <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Password (min 8 characters)"
          placeholderTextColor={COLORS.textFaint}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={handleNextStep}>
        <Text style={styles.btnText}>Continue</Text>
        <Ionicons name="arrow-forward-outline" size={18} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.sectionTitle}>Physical Attributes</Text>
      <Text style={styles.sectionSubtitle}>We use this for precise calorie estimation.</Text>

      <View style={styles.inputLabelRow}>
        <Text style={styles.label}>Height (cm)</Text>
      </View>
      <View style={styles.inputWrap}>
        <Ionicons name="resize-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Height (e.g. 175)"
          placeholderTextColor={COLORS.textFaint}
          value={height}
          onChangeText={setHeight}
          keyboardType="numeric"
        />
      </View>

      <View style={styles.inputLabelRow}>
        <Text style={styles.label}>Weight (kg)</Text>
      </View>
      <View style={styles.inputWrap}>
        <Ionicons name="stats-chart-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Weight (e.g. 72)"
          placeholderTextColor={COLORS.textFaint}
          value={weight}
          onChangeText={setWeight}
          keyboardType="numeric"
        />
      </View>

      <View style={styles.navigationRow}>
        <TouchableOpacity style={styles.secondaryBtn} onPress={handlePrevStep}>
          <Ionicons name="arrow-back-outline" size={18} color={COLORS.text} />
          <Text style={[styles.btnText, { color: COLORS.text }]}>Back</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.primaryBtn, { flex: 1 }]} onPress={handleNextStep}>
          <Text style={styles.btnText}>Continue</Text>
          <Ionicons name="arrow-forward-outline" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep3 = () => {
    const DIFFICULTY_OPTIONS = ['Beginner', 'Intermediate', 'Advanced'];
    const GOAL_OPTIONS = [
      'Build Muscle',
      'Lose Weight',
      'Gain Strength',
      'Cardio Fitness',
      'Yoga & Flexibility',
    ];

    return (
      <View style={styles.stepContainer}>
        <Text style={styles.sectionTitle}>Fitness Profile</Text>
        <Text style={styles.sectionSubtitle}>Tailor the exercise selection to you.</Text>

        <Text style={styles.label}>Experience Level</Text>
        <View style={styles.chipRow}>
          {DIFFICULTY_OPTIONS.map(opt => {
            const isSelected = expLevel === opt;
            return (
              <TouchableOpacity
                key={opt}
                style={[styles.chip, isSelected && styles.chipActive]}
                onPress={() => setExpLevel(opt)}
                activeOpacity={0.8}
              >
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.label, { marginTop: 20 }]}>Primary Fitness Goal</Text>
        <View style={styles.goalGrid}>
          {GOAL_OPTIONS.map(opt => {
            const isSelected = goal === opt;
            return (
              <TouchableOpacity
                key={opt}
                style={[styles.goalChip, isSelected && styles.goalChipActive]}
                onPress={() => setGoal(opt)}
                activeOpacity={0.8}
              >
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.navigationRow}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={handlePrevStep}>
            <Ionicons name="arrow-back-outline" size={18} color={COLORS.text} />
            <Text style={[styles.btnText, { color: COLORS.text }]}>Back</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.primaryBtn, { flex: 1 }]} onPress={handleRegister} disabled={submitting}>
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.btnText}>Register</Text>
                <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Animated Progress Bar */}
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>Step {step} of 3</Text>
          <View style={styles.progressBg}>
            <Animated.View style={[styles.progressIndicator, { width: progressWidth }]} />
          </View>
        </View>

        {/* Wizard Form Screens */}
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}

        <TouchableOpacity style={styles.switchLink} onPress={onSwitchToLogin}>
          <Text style={styles.switchLinkText}>Already have an account? Log in</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 60,
  },
  progressContainer: {
    marginBottom: 40,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.accentLight,
    textTransform: 'uppercase',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  progressBg: {
    height: 6,
    backgroundColor: COLORS.surface,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressIndicator: {
    height: '100%',
    backgroundColor: COLORS.accent,
    borderRadius: 3,
  },
  stepContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 6,
  },
  sectionSubtitle: {
    fontSize: 15,
    color: COLORS.textMuted,
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 14 : 4,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
    minHeight: 44,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  chip: {
    flex: 1,
    minWidth: 90,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  chipTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  goalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 30,
  },
  goalChip: {
    width: '48%',
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  goalChipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  primaryBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  secondaryBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 22,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  navigationRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  switchLink: {
    marginTop: 35,
    alignItems: 'center',
  },
  switchLinkText: {
    color: COLORS.accentLight,
    fontWeight: '600',
    fontSize: 14,
  },
});