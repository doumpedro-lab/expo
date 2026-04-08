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

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (e: any) {
      Alert.alert('Erreur', e.message || 'Connexion echouee');
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[NIDALUM_COLORS.primary + '20', 'transparent']} style={styles.gradient} />
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} decelerationRate="normal">
            {/* Back */}
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>

            {/* Header */}
            <View style={styles.header}>
              <View style={[styles.headerIcon, { backgroundColor: NIDALUM_COLORS.primary + '20' }]}>
                <Ionicons name="log-in" size={28} color={NIDALUM_COLORS.primary} />
              </View>
              <Text style={styles.brand}>NIDALUM</Text>
              <Text style={styles.title}>Connexion</Text>
              <Text style={styles.subtitle}>Retrouvez votre bibliotheque</Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
              <View style={[styles.inputWrap, { backgroundColor: NIDALUM_COLORS.surface }]}>
                <Ionicons name="mail" size={20} color={NIDALUM_COLORS.primary} />
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  placeholderTextColor="#666"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={[styles.inputWrap, { backgroundColor: NIDALUM_COLORS.surface }]}>
                <Ionicons name="lock-closed" size={20} color={NIDALUM_COLORS.primary} />
                <TextInput
                  style={styles.input}
                  placeholder="Mot de passe"
                  placeholderTextColor="#666"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPass}
                />
                <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                  <Ionicons name={showPass ? 'eye-off' : 'eye'} size={20} color="#666" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={() => router.push('/auth/forgot-password')} style={styles.forgotLink}>
                <Text style={styles.forgotText}>Mot de passe oublie ?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.submitBtn, { backgroundColor: NIDALUM_COLORS.primary }]}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={NIDALUM_COLORS.background} />
                ) : (
                  <Text style={styles.submitBtnText}>Se connecter</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => router.replace('/auth/register')} style={styles.switchLink}>
                <Text style={styles.switchText}>
                  Pas de compte ? <Text style={{ color: NIDALUM_COLORS.primary, fontWeight: '800' }}>S'inscrire</Text>
                </Text>
              </TouchableOpacity>
            </View>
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
  forgotLink: { alignSelf: 'flex-end' },
  forgotText: { fontSize: 13, color: NIDALUM_COLORS.secondary, fontWeight: '600' },
  submitBtn: {
    paddingVertical: 16, borderRadius: 28, alignItems: 'center', marginTop: 8,
  },
  submitBtnText: { fontSize: 16, fontWeight: '800', color: NIDALUM_COLORS.background },
  switchLink: { alignItems: 'center', paddingTop: 16 },
  switchText: { fontSize: 14, color: '#888' },
});
