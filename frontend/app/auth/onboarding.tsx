import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
} from 'react-native-reanimated';
import { useEffect } from 'react';

const { width } = Dimensions.get('window');

export default function OnboardingScreen() {
  const router = useRouter();
  const { loginWithGoogle } = useAuth();

  const glow = useSharedValue(0.3);
  const logoScale = useSharedValue(0.95);

  useEffect(() => {
    glow.value = withRepeat(
      withSequence(withTiming(0.8, { duration: 1200 }), withTiming(0.3, { duration: 1200 })),
      -1, true
    );
    logoScale.value = withRepeat(
      withSequence(withTiming(1.03, { duration: 2500 }), withTiming(0.95, { duration: 2500 })),
      -1, true
    );
  }, []);

  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));
  const logoStyle = useAnimatedStyle(() => ({ transform: [{ scale: logoScale.value }] }));

  const handleGoogle = async () => {
    try {
      await loginWithGoogle({ email: 'demo@google.com', name: 'Utilisateur Google', google_id: 'google_demo' });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[NIDALUM_COLORS.primary + '30', NIDALUM_COLORS.secondary + '15', 'transparent']}
        style={styles.gradient}
      />

      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          {/* Logo */}
          <View style={styles.logoSection}>
            <Animated.View style={[styles.logoGlow, { backgroundColor: NIDALUM_COLORS.primary }, glowStyle]} />
            <Animated.View style={[styles.logoWrap, logoStyle]}>
              <View style={[styles.logoCircle, { backgroundColor: NIDALUM_COLORS.surface }]}>
                <Ionicons name="musical-notes" size={56} color={NIDALUM_COLORS.primary} />
              </View>
            </Animated.View>
          </View>

          {/* Brand */}
          <Text style={styles.brand}>NIDALUM</Text>
          <Text style={styles.tagline}>L'Audio. Reinvente par l'IA.</Text>
          <Text style={styles.subtitle}>
            Equalizer intelligent, playlists IA{"\n"}et commande vocale.
          </Text>

          {/* Features */}
          <View style={styles.features}>
            {[
              { icon: 'pulse', text: 'IA Adaptive DSP', color: NIDALUM_COLORS.primary },
              { icon: 'list', text: 'Playlists Intelligentes', color: NIDALUM_COLORS.secondary },
              { icon: 'mic', text: 'Commande Vocale', color: '#00AAFF' },
            ].map((f, i) => (
              <View key={i} style={styles.featureRow}>
                <View style={[styles.featureIcon, { backgroundColor: f.color + '20' }]}>
                  <Ionicons name={f.icon as any} size={16} color={f.color} />
                </View>
                <Text style={styles.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Buttons */}
        <View style={styles.buttons}>
          {/* Google */}
          <TouchableOpacity style={styles.googleBtn} onPress={handleGoogle} activeOpacity={0.8}>
            <Ionicons name="logo-google" size={20} color="#FFF" />
            <Text style={styles.googleBtnText}>Continuer avec Google</Text>
          </TouchableOpacity>

          {/* Email */}
          <TouchableOpacity
            style={[styles.emailBtn, { backgroundColor: NIDALUM_COLORS.primary }]}
            onPress={() => router.push('/auth/register')}
            activeOpacity={0.8}
          >
            <Ionicons name="mail" size={20} color={NIDALUM_COLORS.background} />
            <Text style={styles.emailBtnText}>Inscription avec email</Text>
          </TouchableOpacity>

          {/* Login link */}
          <TouchableOpacity onPress={() => router.push('/auth/login')} style={styles.loginLink}>
            <Text style={styles.loginLinkText}>
              Deja un compte ? <Text style={{ color: NIDALUM_COLORS.primary, fontWeight: '800' }}>Se connecter</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: NIDALUM_COLORS.background },
  gradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 400 },
  safe: { flex: 1, justifyContent: 'space-between' },
  content: { alignItems: 'center', paddingTop: 60 },

  logoSection: { alignItems: 'center', justifyContent: 'center', marginBottom: 24, position: 'relative' },
  logoGlow: { position: 'absolute', width: 140, height: 140, borderRadius: 70 },
  logoWrap: {},
  logoCircle: {
    width: 100, height: 100, borderRadius: 32,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: NIDALUM_COLORS.primary + '40',
  },

  brand: { fontSize: 36, fontWeight: '900', letterSpacing: 6, color: NIDALUM_COLORS.primary, marginBottom: 8 },
  tagline: { fontSize: 14, fontWeight: '700', color: NIDALUM_COLORS.secondary, letterSpacing: 2, marginBottom: 16 },
  subtitle: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 20 },

  features: { marginTop: 32, gap: 12, paddingHorizontal: 40 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  featureText: { fontSize: 14, fontWeight: '600', color: '#CCC' },

  buttons: { paddingHorizontal: 24, paddingBottom: 32, gap: 12 },
  googleBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#333', paddingVertical: 16, borderRadius: 28, gap: 12,
  },
  googleBtnText: { fontSize: 16, fontWeight: '700', color: '#FFF' },
  emailBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, borderRadius: 28, gap: 12,
  },
  emailBtnText: { fontSize: 16, fontWeight: '800', color: NIDALUM_COLORS.background },
  loginLink: { alignItems: 'center', paddingTop: 8 },
  loginLinkText: { fontSize: 14, color: '#888' },
});
