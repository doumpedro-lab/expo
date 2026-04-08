import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, THEME_COLORS, NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { useAudio } from '../../src/contexts/AudioContext';
import { useLicense } from '../../src/contexts/LicenseContext';
import { useAuth } from '../../src/contexts/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
} from 'react-native-reanimated';

export default function SettingsScreen() {
  const { colors, theme, setTheme, accentColor, setAccentColor } = useTheme();
  const { settings, updateSettings } = useAudio();
  const { 
    isLifetimePurchased, 
    isTrialActive, 
    trialDaysRemaining, 
    purchaseLifetime,
    lifetimePrice 
  } = useLicense();
  const { user, logout } = useAuth();
  const [isPurchasing, setIsPurchasing] = useState(false);

  // Glow pulse — same rhythm as IA Studio DSP card
  const btnGlow = useSharedValue(0.3);
  const priceScale = useSharedValue(1);

  useEffect(() => {
    if (!isLifetimePurchased) {
      btnGlow.value = withRepeat(
        withSequence(withTiming(0.8, { duration: 1000 }), withTiming(0.3, { duration: 1000 })),
        -1, true
      );
      priceScale.value = withRepeat(
        withSequence(withTiming(1.04, { duration: 2200 }), withTiming(1, { duration: 2200 })),
        -1, true
      );
    }
  }, [isLifetimePurchased]);

  const glowStyle = useAnimatedStyle(() => ({ opacity: btnGlow.value }));
  const priceAnim = useAnimatedStyle(() => ({ transform: [{ scale: priceScale.value }] }));

  const handlePurchase = async () => {
    setIsPurchasing(true);
    try {
      await purchaseLifetime();
      Alert.alert('Merci !', 'Accès à vie activé. Profitez de NIDALUM sans limites !');
    } catch {
      Alert.alert('Erreur', "Échec de l'achat. Veuillez réessayer.");
    }
    setIsPurchasing(false);
  };

  // Benefits list for purchase card
  const BENEFITS = [
    { icon: 'card', text: 'Paiement unique — Sans abonnement', color: colors.primary },
    { icon: 'sparkles', text: 'Toutes les fonctionnalités IA incluses', color: NIDALUM_COLORS.secondary },
    { icon: 'refresh', text: 'Mises à jour gratuites à vie', color: '#00AAFF' },
  ];

  // Settings groups — same card style as IA Studio capabilities
  const APPEARANCE_ROWS = [
    {
      icon: 'moon', title: 'Theme', subtitle: theme === 'dark' ? 'Dark (AMOLED)' : 'Light',
      color: NIDALUM_COLORS.secondary,
      right: (
        <Switch value={theme === 'dark'} onValueChange={(v) => setTheme(v ? 'dark' : 'light')}
          trackColor={{ false: NIDALUM_COLORS.border, true: colors.primary }} thumbColor="#FFF" />
      ),
    },
    {
      icon: 'sparkles', title: 'Animation', subtitle: 'Particules Nebula',
      color: '#FFB800',
      right: (
        <Switch value={settings.backgroundAnimation}
          onValueChange={(v) => updateSettings({ backgroundAnimation: v })}
          trackColor={{ false: NIDALUM_COLORS.border, true: colors.primary }} thumbColor="#FFF" />
      ),
    },
  ];

  const AUDIO_ROWS = [
    {
      icon: 'options', title: 'Equalizer', subtitle: 'EQ 10 bandes + DSP',
      color: colors.primary, onPress: () => router.push('/equalizer'),
    },
    {
      icon: 'swap-horizontal', title: 'Crossfade', subtitle: `${settings.crossfadeDuration}s entre les pistes`,
      color: NIDALUM_COLORS.secondary,
      right: (
        <Switch value={settings.crossfadeDuration > 0}
          onValueChange={(v) => updateSettings({ crossfadeDuration: v ? 3 : 0 })}
          trackColor={{ false: NIDALUM_COLORS.border, true: colors.primary }} thumbColor="#FFF" />
      ),
    },
    {
      icon: 'infinite', title: 'Gapless', subtitle: 'Lecture sans interruption',
      color: '#00AAFF',
      right: (
        <Switch value={settings.gaplessPlayback}
          onValueChange={(v) => updateSettings({ gaplessPlayback: v })}
          trackColor={{ false: NIDALUM_COLORS.border, true: colors.primary }} thumbColor="#FFF" />
      ),
    },
  ];

  const ABOUT_ROWS = [
    { icon: 'information-circle', title: 'Version', subtitle: isLifetimePurchased ? '1.0.0 – Lifetime' : '1.0.0 – Essai', color: colors.primary },
    { icon: 'heart', title: 'Noter NIDALUM', color: '#FF4466', onPress: () => Alert.alert('Merci !', 'Votre avis compte beaucoup.') },
    { icon: 'help-circle', title: 'Aide & Support', color: '#8B5CF6', onPress: () => Alert.alert('Support', 'support@nidalum.app') },
    { icon: 'log-out', title: 'Deconnexion', subtitle: user?.email || '', color: '#FF4444', onPress: () => {
      Alert.alert('Deconnexion', 'Voulez-vous vous deconnecter ?', [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Oui', onPress: logout, style: 'destructive' },
      ]);
    }},
  ];

  const renderRow = (row: any, idx: number) => (
    <TouchableOpacity
      key={idx}
      style={[styles.capCard, { backgroundColor: NIDALUM_COLORS.surface }]}
      onPress={row.onPress}
      disabled={!row.onPress}
      activeOpacity={0.7}
    >
      <View style={styles.capRow}>
        <View style={[styles.capIcon, { backgroundColor: (row.color || colors.primary) + '20' }]}>
          <Ionicons name={row.icon as any} size={22} color={row.color || colors.primary} />
        </View>
        <View style={styles.capInfo}>
          <Text style={[styles.capTitle, { color: colors.text }]}>{row.title}</Text>
          {row.subtitle && (
            <Text style={[styles.capSub, { color: colors.textSecondary }]}>{row.subtitle}</Text>
          )}
        </View>
        {row.right || (row.onPress && <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />)}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      <LinearGradient
        colors={[colors.primary + '25', NIDALUM_COLORS.secondary + '08', 'transparent']}
        style={styles.gradient}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header — same pattern as IA Studio */}
        <View style={styles.header}>
          <View style={[styles.headerIcon, { backgroundColor: colors.primary + '20' }]}>
            <Ionicons name="settings" size={28} color={colors.primary} />
          </View>
          <Text style={[styles.brandName, { color: colors.primary }]}>NIDALUM</Text>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Réglages</Text>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
            Personnalisez votre expérience
          </Text>
        </View>

        {/* LICENCE — Premium Purchase Card (same style as DSP card with glow) */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>LICENCE</Text>

          {isLifetimePurchased ? (
            <View style={[styles.capCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
              <View style={styles.capRow}>
                <View style={[styles.capIcon, { backgroundColor: '#FFD70020' }]}>
                  <Ionicons name="diamond" size={24} color="#FFD700" />
                </View>
                <View style={styles.capInfo}>
                  <Text style={[styles.capTitle, { color: '#FFD700' }]}>NIDALUM LIFETIME</Text>
                  <Text style={[styles.capSub, { color: colors.textSecondary }]}>Accès à vie activé</Text>
                </View>
                <Ionicons name="checkmark-circle" size={24} color="#FFD700" />
              </View>
            </View>
          ) : (
            <View style={[styles.purchaseCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
              {/* Trial status row — capCard style */}
              <View style={styles.capRow}>
                <View style={[styles.capIcon, { backgroundColor: colors.primary + '20' }]}>
                  <Ionicons name="time" size={24} color={colors.primary} />
                </View>
                <View style={styles.capInfo}>
                  <Text style={[styles.capTitle, { color: colors.text }]}>Essai Gratuit</Text>
                  <Text style={[styles.capSub, { color: colors.textSecondary }]}>
                    {trialDaysRemaining} jours restants sur 30
                  </Text>
                </View>
              </View>

              {/* Separator */}
              <View style={[styles.separator, { backgroundColor: NIDALUM_COLORS.border }]} />

              {/* Price */}
              <View style={styles.priceBlock}>
                <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>ACHAT UNIQUE</Text>
                <Animated.View style={priceAnim}>
                  <Text style={[styles.priceAmount, { color: colors.primary }]}>6,99 €</Text>
                </Animated.View>
                <Text style={[styles.priceLifetime, { color: NIDALUM_COLORS.secondary }]}>ACCÈS À VIE</Text>
              </View>

              {/* Purchase button with animated glow */}
              <View style={styles.btnWrap}>
                <Animated.View style={[styles.btnGlow, { backgroundColor: colors.primary }, glowStyle]} />
                <TouchableOpacity
                  style={[styles.purchaseBtn, { backgroundColor: colors.primary }]}
                  onPress={handlePurchase}
                  disabled={isPurchasing}
                >
                  {isPurchasing ? (
                    <ActivityIndicator color={NIDALUM_COLORS.background} />
                  ) : (
                    <>
                      <Ionicons name="diamond" size={20} color={NIDALUM_COLORS.background} />
                      <Text style={styles.purchaseBtnText}>DÉBLOQUER NIDALUM</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>

              {/* Benefits — same card-row style */}
              <View style={styles.benefitsList}>
                {BENEFITS.map((b, i) => (
                  <View key={i} style={styles.benefitRow}>
                    <View style={[styles.benefitIcon, { backgroundColor: b.color + '20' }]}>
                      <Ionicons name={b.icon as any} size={16} color={b.color} />
                    </View>
                    <Text style={[styles.benefitText, { color: colors.textSecondary }]}>{b.text}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Accent Color */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>COULEUR D'ACCENT</Text>
          <View style={[styles.capCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
            <View style={styles.colorRow}>
              {THEME_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.colorDot, { backgroundColor: c, borderWidth: accentColor === c ? 3 : 0, borderColor: '#FFF' }]}
                  onPress={() => setAccentColor(c)}
                >
                  {accentColor === c && <Ionicons name="checkmark" size={14} color="#FFF" />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* APPARENCE */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>APPARENCE</Text>
          {APPEARANCE_ROWS.map(renderRow)}
        </View>

        {/* AUDIO */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>AUDIO</Text>
          {AUDIO_ROWS.map(renderRow)}
        </View>

        {/* À PROPOS */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>À PROPOS</Text>
          {ABOUT_ROWS.map(renderRow)}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerBrand, { color: colors.primary }]}>NIDALUM</Text>
          <Text style={[styles.footerTag, { color: colors.textSecondary }]}>
            L'Audio. Réinventé par l'IA.
          </Text>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 350 },

  /* Header — same IA Studio pattern */
  header: { alignItems: 'center', paddingTop: 16, paddingBottom: 24 },
  headerIcon: {
    width: 56, height: 56, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  brandName: { fontSize: 14, fontWeight: '900', letterSpacing: 4, marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  headerSub: { fontSize: 13, marginTop: 6, textAlign: 'center' },

  /* Section */
  section: { paddingHorizontal: 20, marginBottom: 20 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: 10 },

  /* capCard — exact same as IA Studio */
  capCard: { borderRadius: 16, marginBottom: 10, overflow: 'hidden' },
  capRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  capIcon: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  capInfo: { flex: 1, marginLeft: 14 },
  capTitle: { fontSize: 15, fontWeight: '800' },
  capSub: { fontSize: 12, marginTop: 2 },

  /* Purchase Card */
  purchaseCard: { borderRadius: 16, padding: 16, overflow: 'hidden', position: 'relative' },
  separator: { height: 1, marginVertical: 14, marginHorizontal: 4 },
  priceBlock: { alignItems: 'center', paddingVertical: 8 },
  priceLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 2, marginBottom: 6 },
  priceAmount: { fontSize: 52, fontWeight: '900', letterSpacing: 1 },
  priceLifetime: { fontSize: 13, fontWeight: '800', letterSpacing: 3, marginTop: 4 },
  btnWrap: { marginTop: 18, position: 'relative' },
  btnGlow: {
    position: 'absolute', top: -4, left: -4, right: -4, bottom: -4,
    borderRadius: 32,
  },
  purchaseBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 18, borderRadius: 28, gap: 12,
  },
  purchaseBtnText: {
    fontSize: 16, fontWeight: '900', letterSpacing: 1.5,
    color: NIDALUM_COLORS.background,
  },
  benefitsList: { marginTop: 16, gap: 10 },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  benefitIcon: {
    width: 28, height: 28, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  benefitText: { fontSize: 12, fontWeight: '600' },

  /* Color picker */
  colorRow: { flexDirection: 'row', justifyContent: 'center', padding: 16, gap: 12 },
  colorDot: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },

  /* Footer */
  footer: { alignItems: 'center', paddingTop: 16 },
  footerBrand: { fontSize: 22, fontWeight: '900', letterSpacing: 4 },
  footerTag: { fontSize: 12, marginTop: 4 },
});
