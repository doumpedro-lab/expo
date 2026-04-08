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
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import LifetimeBadge from '../../src/components/LifetimeBadge';
import TrialBadge from '../../src/components/TrialBadge';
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
  const [isPurchasing, setIsPurchasing] = useState(false);

  // Neon glow animation for purchase button
  const btnGlow = useSharedValue(0.4);
  const priceScale = useSharedValue(1);

  useEffect(() => {
    if (!isLifetimePurchased) {
      btnGlow.value = withRepeat(
        withSequence(
          withTiming(0.9, { duration: 1200 }),
          withTiming(0.4, { duration: 1200 })
        ),
        -1,
        true
      );
      priceScale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 2000 }),
          withTiming(1, { duration: 2000 })
        ),
        -1,
        true
      );
    }
  }, [isLifetimePurchased]);

  const btnGlowStyle = useAnimatedStyle(() => ({
    opacity: btnGlow.value,
  }));

  const priceAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: priceScale.value }],
  }));

  const handlePurchase = async () => {
    setIsPurchasing(true);
    try {
      await purchaseLifetime();
      Alert.alert(
        '🎉 Merci !',
        'Accès à vie activé. Profitez de NIDALUM sans limites !',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Erreur', 'Échec de l\'achat. Veuillez réessayer.');
    }
    setIsPurchasing(false);
  };

  const SettingRow = ({
    icon,
    title,
    subtitle,
    onPress,
    rightComponent,
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightComponent?: React.ReactNode;
  }) => (
    <TouchableOpacity
      style={[styles.settingRow, { borderBottomColor: NIDALUM_COLORS.border }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
        <Ionicons name={icon as any} size={20} color={colors.primary} />
      </View>
      <View style={styles.settingInfo}>
        <Text style={[styles.settingTitle, { color: colors.text }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {rightComponent || (
        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
      )}
    </TouchableOpacity>
  );

  const ColorOption = ({ color, selected }: { color: string; selected: boolean }) => (
    <TouchableOpacity
      style={[
        styles.colorOption,
        { 
          backgroundColor: color,
          borderWidth: selected ? 3 : 0,
          borderColor: '#FFF',
        },
      ]}
      onPress={() => setAccentColor(color)}
    >
      {selected && <Ionicons name="checkmark" size={14} color="#FFF" />}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      <LinearGradient
        colors={[colors.primary + '20', 'transparent']}
        style={styles.headerGradient}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
          <View style={styles.badgeContainer}>
            {isLifetimePurchased ? <LifetimeBadge /> : <TrialBadge />}
          </View>
        </View>

        {/* License Section - Premium Purchase Card */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>LICENCE</Text>
          
          <View style={[styles.licenseCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
            {isLifetimePurchased ? (
              // Lifetime Purchased View
              <View style={styles.licenseContent}>
                <View style={styles.licenseIconContainer}>
                  <Ionicons name="diamond" size={32} color="#FFD700" />
                </View>
                <View style={styles.licenseInfo}>
                  <Text style={[styles.licenseTitle, { color: '#FFD700' }]}>
                    NIDALUM LIFETIME
                  </Text>
                  <Text style={[styles.licenseSubtitle, { color: colors.textSecondary }]}>
                    Merci pour votre soutien !
                  </Text>
                  <Text style={[styles.licenseSubtitle, { color: colors.textSecondary }]}>
                    Thank you for your support!
                  </Text>
                </View>
                <Ionicons name="checkmark-circle" size={28} color="#FFD700" />
              </View>
            ) : (
              // Trial View - Enhanced Purchase Card
              <>
                {/* Trial Status */}
                <View style={styles.licenseContent}>
                  <View style={[styles.licenseIconContainer, { backgroundColor: colors.primary + '20' }]}>
                    <Ionicons name="time" size={32} color={colors.primary} />
                  </View>
                  <View style={styles.licenseInfo}>
                    <Text style={[styles.licenseTitle, { color: colors.text }]}>
                      Essai Gratuit
                    </Text>
                    <Text style={[styles.licenseSubtitle, { color: colors.textSecondary }]}>
                      {trialDaysRemaining} jours restants sur 30
                    </Text>
                  </View>
                </View>

                {/* Separator */}
                <View style={[styles.licenseSeparator, { backgroundColor: NIDALUM_COLORS.border }]} />

                {/* Big Price Display */}
                <View style={styles.priceSection}>
                  <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>
                    ACHAT UNIQUE
                  </Text>
                  <Animated.View style={priceAnimStyle}>
                    <Text style={[styles.priceAmount, { color: colors.primary }]}>
                      6,99 €
                    </Text>
                  </Animated.View>
                  <Text style={[styles.priceLifetime, { color: NIDALUM_COLORS.secondary }]}>
                    ACCÈS À VIE
                  </Text>
                </View>
                
                {/* Big Neon Purchase Button with glow */}
                <View style={styles.purchaseButtonWrapper}>
                  <Animated.View
                    style={[
                      styles.purchaseButtonGlow,
                      { backgroundColor: colors.primary },
                      btnGlowStyle,
                    ]}
                  />
                  <TouchableOpacity
                    style={[
                      styles.purchaseButton,
                      { backgroundColor: colors.primary },
                    ]}
                    onPress={handlePurchase}
                    disabled={isPurchasing}
                  >
                    {isPurchasing ? (
                      <ActivityIndicator color={NIDALUM_COLORS.background} size="small" />
                    ) : (
                      <>
                        <Ionicons name="diamond" size={22} color={NIDALUM_COLORS.background} />
                        <Text style={styles.purchaseButtonText}>
                          DÉBLOQUER NIDALUM
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>

                {/* Purchase Benefits */}
                <View style={styles.purchaseBenefits}>
                  <View style={styles.benefitRow}>
                    <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
                    <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
                      Paiement unique — Sans abonnement
                    </Text>
                  </View>
                  <View style={styles.benefitRow}>
                    <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
                    <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
                      Toutes les fonctionnalités IA incluses
                    </Text>
                  </View>
                  <View style={styles.benefitRow}>
                    <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
                    <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
                      Mises à jour gratuites à vie
                    </Text>
                  </View>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>APPEARANCE</Text>
          
          <View style={[styles.settingCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
            <SettingRow
              icon="moon"
              title="Theme"
              subtitle={theme === 'dark' ? 'Dark (AMOLED)' : 'Light'}
              rightComponent={
                <Switch
                  value={theme === 'dark'}
                  onValueChange={(value) => setTheme(value ? 'dark' : 'light')}
                  trackColor={{ false: NIDALUM_COLORS.border, true: colors.primary }}
                  thumbColor="#FFF"
                />
              }
            />
            
            <View style={styles.colorRow}>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: colors.text }]}>Accent Color</Text>
              </View>
              <View style={styles.colorOptions}>
                {THEME_COLORS.map((color) => (
                  <ColorOption
                    key={color}
                    color={color}
                    selected={accentColor === color}
                  />
                ))}
              </View>
            </View>

            <SettingRow
              icon="sparkles"
              title="Background Animation"
              subtitle="Nebula particle effects"
              rightComponent={
                <Switch
                  value={settings.backgroundAnimation}
                  onValueChange={(value) =>
                    updateSettings({ backgroundAnimation: value })
                  }
                  trackColor={{ false: NIDALUM_COLORS.border, true: colors.primary }}
                  thumbColor="#FFF"
                />
              }
            />
          </View>
        </View>

        {/* Audio Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>AUDIO</Text>
          
          <View style={[styles.settingCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
            <SettingRow
              icon="options"
              title="Equalizer"
              subtitle="64-band EQ + DSP effects"
              onPress={() => router.push('/equalizer')}
            />
            
            <SettingRow
              icon="swap-horizontal"
              title="Crossfade"
              subtitle={`${settings.crossfadeDuration}s between tracks`}
              rightComponent={
                <Switch
                  value={settings.crossfadeDuration > 0}
                  onValueChange={(value) =>
                    updateSettings({ crossfadeDuration: value ? 3 : 0 })
                  }
                  trackColor={{ false: NIDALUM_COLORS.border, true: colors.primary }}
                  thumbColor="#FFF"
                />
              }
            />
            
            <SettingRow
              icon="infinite"
              title="Gapless Playback"
              subtitle="64-bit processing"
              rightComponent={
                <Switch
                  value={settings.gaplessPlayback}
                  onValueChange={(value) =>
                    updateSettings({ gaplessPlayback: value })
                  }
                  trackColor={{ false: NIDALUM_COLORS.border, true: colors.primary }}
                  thumbColor="#FFF"
                />
              }
            />
          </View>
        </View>

        {/* Library Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>LIBRARY</Text>
          
          <View style={[styles.settingCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
            <SettingRow
              icon="cloud"
              title="Cloud Sync"
              subtitle="Desktop & mobile sync"
              onPress={() => Alert.alert('Coming Soon', 'Cloud sync will be available soon!')}
            />
            
            <SettingRow
              icon="refresh"
              title="Rescan Library"
              subtitle="Update music library"
              onPress={() => Alert.alert('Scan Started', 'Scanning for new music...')}
            />
          </View>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>ABOUT</Text>
          
          <View style={[styles.settingCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
            <SettingRow
              icon="information-circle"
              title="Version"
              subtitle={isLifetimePurchased ? "1.0.0 – Lifetime Edition" : "1.0.0 – Trial"}
              rightComponent={<View />}
            />
            
            <SettingRow
              icon="heart"
              title="Rate NIDALUM"
              onPress={() => Alert.alert('Merci !', 'We appreciate your support!')}
            />
            
            <SettingRow
              icon="help-circle"
              title="Help & Support"
              onPress={() => Alert.alert('Support', 'Contact: support@nidalum.app')}
            />
          </View>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={[styles.appName, { color: colors.primary }]}>NIDALUM</Text>
          <Text style={[styles.appTagline, { color: colors.textSecondary }]}>
            L'Audio. Réinventé par l'IA.
          </Text>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 200,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 20,
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginLeft: 12,
    flex: 1,
  },
  badgeContainer: {
    marginLeft: 'auto',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  licenseCard: {
    borderRadius: 16,
    padding: 16,
  },
  licenseContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  licenseIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
  },
  licenseInfo: {
    flex: 1,
    marginLeft: 14,
  },
  licenseTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  licenseSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  purchaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 28,
    gap: 12,
  },
  purchaseButtonText: {
    fontSize: 16,
    fontWeight: '900',
    color: NIDALUM_COLORS.background,
    letterSpacing: 1.5,
  },
  purchaseButtonWrapper: {
    marginTop: 20,
    marginHorizontal: 4,
    position: 'relative',
  },
  purchaseButtonGlow: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 32,
  },
  licenseSeparator: {
    height: 1,
    marginVertical: 16,
    marginHorizontal: 4,
  },
  priceSection: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  priceLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 6,
  },
  priceAmount: {
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: 1,
  },
  priceLifetime: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 3,
    marginTop: 4,
  },
  purchaseBenefits: {
    marginTop: 16,
    gap: 8,
    paddingHorizontal: 4,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  benefitText: {
    fontSize: 12,
    fontWeight: '500',
  },
  purchaseNote: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10,
  },
  settingCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  settingSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: NIDALUM_COLORS.border,
  },
  colorOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  colorOption: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appInfo: {
    alignItems: 'center',
    paddingTop: 20,
  },
  appName: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 4,
  },
  appTagline: {
    fontSize: 12,
    marginTop: 4,
  },
});
