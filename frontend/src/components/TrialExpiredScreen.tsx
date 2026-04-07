import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NIDALUM_COLORS } from '../contexts/ThemeContext';
import { useLicense } from '../contexts/LicenseContext';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
} from 'react-native-reanimated';
import { useEffect } from 'react';

const { width, height } = Dimensions.get('window');

export default function TrialExpiredScreen() {
  const { purchaseLifetime, restorePurchase, lifetimePrice, isTrialExpired } = useLicense();
  const [isLoading, setIsLoading] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  // Glow animation
  const glowOpacity = useSharedValue(0.3);
  const lockScale = useSharedValue(1);

  useEffect(() => {
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.6, { duration: 1500 }),
        withTiming(0.3, { duration: 1500 })
      ),
      -1,
      true
    );
    lockScale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 2000 }),
        withTiming(1, { duration: 2000 })
      ),
      -1,
      true
    );
  }, []);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const lockStyle = useAnimatedStyle(() => ({
    transform: [{ scale: lockScale.value }],
  }));

  const handlePurchase = async () => {
    setIsLoading(true);
    try {
      await purchaseLifetime();
      Alert.alert(
        '🎉 Merci !',
        'Accès à vie activé. Profitez de NIDALUM sans limites !',
        [{ text: 'OK', style: 'default' }]
      );
    } catch (error) {
      Alert.alert('Erreur', 'Échec de l\'achat. Veuillez réessayer.');
    }
    setIsLoading(false);
  };

  const handleRestore = async () => {
    setIsRestoring(true);
    const restored = await restorePurchase();
    if (restored) {
      Alert.alert('Succès', 'Votre achat a été restauré !');
    } else {
      Alert.alert('Non trouvé', 'Aucun achat précédent trouvé.');
    }
    setIsRestoring(false);
  };

  if (!isTrialExpired) {
    return null;
  }

  return (
    <Modal visible={true} animationType="fade" statusBarTranslucent>
      <View style={styles.container}>
        {/* Background gradient */}
        <LinearGradient
          colors={[NIDALUM_COLORS.primary + '20', NIDALUM_COLORS.secondary + '10', NIDALUM_COLORS.background]}
          style={styles.gradient}
        />

        {/* Lock Icon with Glow */}
        <View style={styles.lockContainer}>
          <Animated.View style={[styles.lockGlow, glowStyle]} />
          <Animated.View style={[styles.lockCircle, lockStyle]}>
            <Ionicons name="lock-closed" size={64} color={NIDALUM_COLORS.primary} />
          </Animated.View>
        </View>

        {/* Title */}
        <Text style={styles.title}>Votre essai est terminé</Text>
        <Text style={styles.titleEn}>Your trial has ended</Text>

        {/* Description */}
        <Text style={styles.description}>
          Merci d'avoir essayé NIDALUM pendant 30 jours.{"\n"}
          Débloquez toutes les fonctionnalités à vie.
        </Text>

        {/* Features List */}
        <View style={styles.featuresList}>
          <FeatureItem icon="musical-notes" text="Bibliothèque illimitée" />
          <FeatureItem icon="options" text="Égaliseur 64 bandes + effets" />
          <FeatureItem icon="sparkles" text="IA Studio complet" />
          <FeatureItem icon="desktop" text="Sync Desktop" />
          <FeatureItem icon="color-wand" text="Nebula Visualizer" />
          <FeatureItem icon="mic" text="Voice AI Control" />
        </View>

        {/* Purchase Button */}
        <TouchableOpacity
          style={[
            styles.purchaseButton,
            {
              shadowColor: NIDALUM_COLORS.primary,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.6,
              shadowRadius: 20,
              elevation: 15,
            },
          ]}
          onPress={handlePurchase}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={NIDALUM_COLORS.background} />
          ) : (
            <>
              <Ionicons name="diamond" size={22} color={NIDALUM_COLORS.background} />
              <Text style={styles.purchaseButtonText}>
                Acheter Lifetime Unlock – {lifetimePrice}
              </Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.purchaseNote}>Paiement unique • Accès à vie • Sans abonnement</Text>

        {/* Restore Purchase */}
        <TouchableOpacity
          style={styles.restoreButton}
          onPress={handleRestore}
          disabled={isRestoring}
        >
          {isRestoring ? (
            <ActivityIndicator color={NIDALUM_COLORS.textSecondary} size="small" />
          ) : (
            <Text style={styles.restoreText}>Restaurer un achat existant</Text>
          )}
        </TouchableOpacity>

        {/* Logo */}
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>NIDALUM</Text>
          <Text style={styles.tagline}>L'Audio. Réinventé par l'IA.</Text>
        </View>
      </View>
    </Modal>
  );
}

function FeatureItem({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.featureItem}>
      <Ionicons name={icon as any} size={18} color={NIDALUM_COLORS.primary} />
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: NIDALUM_COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.5,
  },
  lockContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  lockGlow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: NIDALUM_COLORS.primary,
  },
  lockCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: NIDALUM_COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: NIDALUM_COLORS.primary,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: NIDALUM_COLORS.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  titleEn: {
    fontSize: 16,
    fontWeight: '500',
    color: NIDALUM_COLORS.textSecondary,
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    color: NIDALUM_COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  featuresList: {
    width: '100%',
    marginBottom: 32,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  featureText: {
    fontSize: 15,
    color: NIDALUM_COLORS.text,
    fontWeight: '500',
  },
  purchaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NIDALUM_COLORS.primary,
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 30,
    width: '100%',
    gap: 12,
  },
  purchaseButtonText: {
    fontSize: 17,
    fontWeight: '800',
    color: NIDALUM_COLORS.background,
  },
  purchaseNote: {
    fontSize: 12,
    color: NIDALUM_COLORS.textSecondary,
    marginTop: 12,
  },
  restoreButton: {
    marginTop: 20,
    padding: 12,
  },
  restoreText: {
    fontSize: 14,
    color: NIDALUM_COLORS.primary,
    fontWeight: '600',
  },
  logoContainer: {
    position: 'absolute',
    bottom: 40,
    alignItems: 'center',
  },
  logo: {
    fontSize: 20,
    fontWeight: '900',
    color: NIDALUM_COLORS.primary,
    letterSpacing: 4,
  },
  tagline: {
    fontSize: 11,
    color: NIDALUM_COLORS.textSecondary,
    marginTop: 4,
  },
});
