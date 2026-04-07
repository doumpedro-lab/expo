import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NIDALUM_COLORS } from '../contexts/ThemeContext';
import { useLicense } from '../contexts/LicenseContext';

export default function TrialBadge() {
  const { isLifetimePurchased, isTrialActive, trialDaysRemaining } = useLicense();

  // Don't show badge if lifetime purchased
  if (isLifetimePurchased) {
    return null;
  }

  // Show trial badge if trial is active
  if (isTrialActive) {
    const isLowDays = trialDaysRemaining <= 7;
    
    return (
      <View style={[
        styles.container,
        { 
          backgroundColor: isLowDays ? NIDALUM_COLORS.secondary + '20' : NIDALUM_COLORS.primary + '20',
          borderColor: isLowDays ? NIDALUM_COLORS.secondary : NIDALUM_COLORS.primary,
        }
      ]}>
        <Ionicons 
          name="time-outline" 
          size={14} 
          color={isLowDays ? NIDALUM_COLORS.secondary : NIDALUM_COLORS.primary} 
        />
        <Text style={[
          styles.text,
          { color: isLowDays ? NIDALUM_COLORS.secondary : NIDALUM_COLORS.primary }
        ]}>
          {trialDaysRemaining} {trialDaysRemaining === 1 ? 'jour' : 'jours'} restants
        </Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
  },
});
