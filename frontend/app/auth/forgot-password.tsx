import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer votre email');
      return;
    }
    setLoading(true);
    try {
      await forgotPassword(email.trim());
      setSent(true);
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[NIDALUM_COLORS.secondary + '20', 'transparent']} style={styles.gradient} />
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>

            <View style={styles.header}>
              <View style={[styles.headerIcon, { backgroundColor: '#FFB80020' }]}>
                <Ionicons name="key" size={28} color="#FFB800" />
              </View>
              <Text style={styles.brand}>NIDALUM</Text>
              <Text style={styles.title}>Mot de passe oublie</Text>
              <Text style={styles.subtitle}>Entrez votre email pour reinitialiser</Text>
            </View>

            {sent ? (
              <View style={[styles.sentCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
                <Ionicons name="checkmark-circle" size={48} color={NIDALUM_COLORS.primary} />
                <Text style={styles.sentTitle}>Email envoye !</Text>
                <Text style={styles.sentText}>Si cet email est associe a un compte, vous recevrez un lien de reinitialisation.</Text>
                <TouchableOpacity
                  style={[styles.submitBtn, { backgroundColor: NIDALUM_COLORS.primary }]}
                  onPress={() => router.replace('/auth/login')}
                >
                  <Text style={styles.submitBtnText}>Retour a la connexion</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.form}>
                <View style={[styles.inputWrap, { backgroundColor: NIDALUM_COLORS.surface }]}>
                  <Ionicons name="mail" size={20} color="#FFB800" />
                  <TextInput
                    style={styles.input}
                    placeholder="Votre adresse email"
                    placeholderTextColor="#666"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <TouchableOpacity
                  style={[styles.submitBtn, { backgroundColor: '#FFB800' }]}
                  onPress={handleSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color={NIDALUM_COLORS.background} />
                  ) : (
                    <Text style={styles.submitBtnText}>Envoyer le lien</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.replace('/auth/login')} style={styles.switchLink}>
                  <Text style={styles.switchText}>
                    <Text style={{ color: NIDALUM_COLORS.primary }}>Retour a la connexion</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: NIDALUM_COLORS.background },
  gradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 300 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingBottom: 40 },
  backBtn: { width: 44, height: 44, justifyContent: 'center', marginTop: 8 },
  header: { alignItems: 'center', paddingTop: 20, paddingBottom: 32 },
  headerIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  brand: { fontSize: 14, fontWeight: '900', letterSpacing: 4, color: NIDALUM_COLORS.primary, marginBottom: 4 },
  title: { fontSize: 28, fontWeight: '800', color: '#FFF' },
  subtitle: { fontSize: 13, color: '#888', marginTop: 6 },
  form: { gap: 14 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, gap: 12,
  },
  input: { flex: 1, fontSize: 15, color: '#FFF' },
  submitBtn: { paddingVertical: 16, borderRadius: 28, alignItems: 'center', marginTop: 8 },
  submitBtnText: { fontSize: 16, fontWeight: '800', color: NIDALUM_COLORS.background },
  switchLink: { alignItems: 'center', paddingTop: 16 },
  switchText: { fontSize: 14, color: '#888' },
  sentCard: { alignItems: 'center', padding: 32, borderRadius: 20, gap: 12 },
  sentTitle: { fontSize: 20, fontWeight: '800', color: '#FFF' },
  sentText: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 20 },
});
