import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TRIAL_DAYS = 30;
const LIFETIME_PRICE = '6,99 €';
const STORAGE_KEY_TRIAL_START = 'nidalum_trial_start';
const STORAGE_KEY_LIFETIME = 'nidalum_lifetime_purchased';

interface LicenseContextType {
  // License status
  isLifetimePurchased: boolean;
  isTrialActive: boolean;
  isTrialExpired: boolean;
  trialDaysRemaining: number;
  trialStartDate: Date | null;
  
  // Actions
  purchaseLifetime: () => Promise<void>;
  restorePurchase: () => Promise<boolean>;
  
  // Info
  lifetimePrice: string;
}

const LicenseContext = createContext<LicenseContextType | undefined>(undefined);

export function LicenseProvider({ children }: { children: ReactNode }) {
  const [isLifetimePurchased, setIsLifetimePurchased] = useState(false);
  const [trialStartDate, setTrialStartDate] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeLicense();
  }, []);

  const initializeLicense = async () => {
    try {
      // Check if lifetime is purchased
      const lifetimePurchased = await AsyncStorage.getItem(STORAGE_KEY_LIFETIME);
      if (lifetimePurchased === 'true') {
        setIsLifetimePurchased(true);
        setIsLoading(false);
        return;
      }

      // Check trial start date
      const trialStart = await AsyncStorage.getItem(STORAGE_KEY_TRIAL_START);
      if (trialStart) {
        setTrialStartDate(new Date(trialStart));
      } else {
        // First launch - start trial
        const now = new Date();
        await AsyncStorage.setItem(STORAGE_KEY_TRIAL_START, now.toISOString());
        setTrialStartDate(now);
      }
    } catch (error) {
      console.error('Error initializing license:', error);
    }
    setIsLoading(false);
  };

  const calculateTrialDaysRemaining = (): number => {
    if (!trialStartDate) return TRIAL_DAYS;
    
    const now = new Date();
    const diffTime = now.getTime() - trialStartDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const remaining = TRIAL_DAYS - diffDays;
    
    return Math.max(0, remaining);
  };

  const isTrialActive = !isLifetimePurchased && calculateTrialDaysRemaining() > 0;
  const isTrialExpired = !isLifetimePurchased && calculateTrialDaysRemaining() <= 0;
  const trialDaysRemaining = calculateTrialDaysRemaining();

  const purchaseLifetime = async () => {
    try {
      // In a real app, this would trigger the payment flow
      // For demo, we simulate a successful purchase
      await AsyncStorage.setItem(STORAGE_KEY_LIFETIME, 'true');
      setIsLifetimePurchased(true);
    } catch (error) {
      console.error('Error purchasing lifetime:', error);
      throw error;
    }
  };

  const restorePurchase = async (): Promise<boolean> => {
    try {
      // In a real app, this would verify with the app store
      const lifetimePurchased = await AsyncStorage.getItem(STORAGE_KEY_LIFETIME);
      if (lifetimePurchased === 'true') {
        setIsLifetimePurchased(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error restoring purchase:', error);
      return false;
    }
  };

  if (isLoading) {
    return null; // Or a loading screen
  }

  return (
    <LicenseContext.Provider
      value={{
        isLifetimePurchased,
        isTrialActive,
        isTrialExpired,
        trialDaysRemaining,
        trialStartDate,
        purchaseLifetime,
        restorePurchase,
        lifetimePrice: LIFETIME_PRICE,
      }}
    >
      {children}
    </LicenseContext.Provider>
  );
}

export function useLicense() {
  const context = useContext(LicenseContext);
  if (context === undefined) {
    throw new Error('useLicense must be used within a LicenseProvider');
  }
  return context;
}
