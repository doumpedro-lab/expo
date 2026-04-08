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

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caracteres');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
    } catch (e: any) {
      Alert.alert('Erreur', e.message || 'Inscription echouee');
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[NIDALUM_COLORS.secondary + '20', 'transparent']} style={styles.gradient} />
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} decelerationRate="normal">
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>

            <View style={styles.header}>
              <View style={[styles.headerIcon, { backgroundColor: NIDALUM_COLORS.secondary + '20' }]}>
                <Ionicons name="person-add" size={28} color={NIDALUM_COLORS.secondary} />
              </View>
              <Text style={styles.brand}>NIDALUM</Text>
              <Text style={styles.title}>Inscription</Text>
              <Text style={styles.subtitle}>Creez votre compte gratuit</Text>
            </View>

            <View style={styles.form}>
              <View style={[styles.inputWrap, { backgroundColor: NIDALUM_COLORS.surface }]}>
                <Ionicons name="person" size={20} color={NIDALUM_COLORS.secondary} />
                <TextInput style={styles.input} placeholder="Nom" placeholderTextColor="#666" value={name} onChangeText={setName} />
              </View>

              <View style={[styles.inputWrap, { backgroundColor: NIDALUM_COLORS.surface }]}>
                <Ionicons name="mail" size={20} color={NIDALUM_COLORS.secondary} />
                <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#666" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
              </View>

              <View style={[styles.inputWrap, { backgroundColor: NIDALUM_COLORS.surface }]}>
                <Ionicons name="lock-closed" size={20} color={NIDALUM_COLORS.secondary} />
                <TextInput style={styles.input} placeholder="Mot de passe (min. 6 car.)" placeholderTextColor="#666" value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
                <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                  <Ionicons name={showPass ? 'eye-off' : 'eye'} size={20} color="#666" />
                </TouchableOpacity>
              </View>

              <View style={[styles.inputWrap, { backgroundColor: NIDALUM_COLORS.surface }]}>
                <Ionicons name="lock-closed" size={20} color={NIDALUM_COLORS.secondary} />
                <TextInput style={styles.input} placeholder="Confirmer le mot de passe" placeholderTextColor="#666" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showPass} />
              </View>

              <TouchableOpacity
                style={[styles.submitBtn, { backgroundColor: NIDALUM_COLORS.secondary }]}
                onPress={handleRegister}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={NIDALUM_COLORS.background} />
                ) : (
                  <Text style={styles.submitBtnText}>Creer mon compte</Text>
                )}
              </TouchableOpacity>

              {/* Trial info */}
              <View style={[styles.trialCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
                <Ionicons name="gift" size={20} color={NIDALUM_COLORS.primary} />
                <Text style={styles.trialText}>30 jours d'essai gratuit inclus</Text>
              </View>

              <TouchableOpacity onPress={() => router.replace('/auth/login')} style={styles.switchLink}>
                <Text style={styles.switchText}>
                  Deja un compte ? <Text style={{ color: NIDALUM_COLORS.secondary, fontWeight: '800' }}>Se connecter</Text>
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
  submitBtn: { paddingVertical: 16, borderRadius: 28, alignItems: 'center', marginTop: 8 },
  submitBtnText: { fontSize: 16, fontWeight: '800', color: NIDALUM_COLORS.background },
  trialCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 16, borderRadius: 16,
  },
  trialText: { fontSize: 13, color: '#CCC', fontWeight: '600' },
  switchLink: { alignItems: 'center', paddingTop: 8 },
  switchText: { fontSize: 14, color: '#888' },
});
