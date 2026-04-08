import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../../src/services/api';
import { useAudio } from '../../src/contexts/AudioContext';
import { DEMO_TRACKS } from '../../src/data/demoTracks';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
} from 'react-native-reanimated';
import { useEffect } from 'react';

const MOOD_OPTIONS = [
  { id: 'happy', label: 'Happy', icon: 'sunny', color: '#FFB800' },
  { id: 'chill', label: 'Chill', icon: 'leaf', color: '#00FFAA' },
  { id: 'energetic', label: 'Energetic', icon: 'flash', color: '#FF4444' },
  { id: 'romantic', label: 'Romantic', icon: 'heart', color: '#FF00FF' },
  { id: 'focus', label: 'Focus', icon: 'bulb', color: '#00AAFF' },
  { id: 'melancholy', label: 'Melancholy', icon: 'rainy', color: '#8B5CF6' },
];

// The 4 real AI roles — no music generation
const AI_CAPABILITIES = [
  {
    id: 'adaptive-dsp',
    title: 'IA Adaptive DSP',
    subtitle: 'Ajustement sonore en temps réel',
    description: "Analyse le morceau en cours et votre casque/enceinte pour ajuster automatiquement l'EQ, les basses et les aigus toutes les 3 secondes.",
    icon: 'pulse',
    color: NIDALUM_COLORS.primary,
    status: 'active',
  },
  {
    id: 'smart-playlists',
    title: 'Playlists Intelligentes',
    subtitle: 'Créées depuis votre bibliothèque',
    description: "L'IA analyse vos morceaux, détecte les moods, tempos et genres pour créer des playlists parfaites à partir de votre propre musique.",
    icon: 'list',
    color: NIDALUM_COLORS.secondary,
    status: 'active',
  },
  {
    id: 'cover-ai',
    title: 'Covers IA',
    subtitle: 'Génération et amélioration',
    description: "Génère ou améliore automatiquement les pochettes d'albums manquantes grâce à l'analyse du genre et de l'ambiance du morceau.",
    icon: 'image',
    color: '#FFB800',
    status: 'active',
  },
  {
    id: 'voice-control',
    title: 'Commande Vocale',
    subtitle: 'Contrôlez NIDALUM par la voix',
    description: '"Augmente les basses", "Playlist chill", "Piste suivante" — parlez, NIDALUM exécute.',
    icon: 'mic',
    color: '#00AAFF',
    status: 'coming',
  },
];

export default function AIStudioScreen() {
  const { colors } = useTheme();
  const { playTrack, dspActive, setDspActive, bassBoost, setBassBoost, trebleBoost, setTrebleBoost, currentTrack } = useAudio();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [promptText, setPromptText] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<any>(null);
  const [adaptiveDspEnabled, setAdaptiveDspEnabled] = useState(dspActive);
  const [expandedFeature, setExpandedFeature] = useState<string | null>(null);

  // Pulsing glow for active DSP
  const dspPulse = useSharedValue(0.3);

  useEffect(() => {
    if (adaptiveDspEnabled) {
      dspPulse.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 1000 }),
          withTiming(0.3, { duration: 1000 })
        ),
        -1,
        true
      );
    } else {
      dspPulse.value = withTiming(0);
    }
  }, [adaptiveDspEnabled]);

  const dspGlowStyle = useAnimatedStyle(() => ({
    opacity: dspPulse.value,
  }));

  const generateSmartPlaylist = async () => {
    if (!promptText.trim() && !selectedMood) {
      Alert.alert('Décrivez votre envie', 'Choisissez un mood ou décrivez ce que vous voulez écouter');
      return;
    }

    setLoading(true);
    try {
      const result = await api.getAIRecommendations({
        user_id: 'default_user',
        mood: selectedMood || undefined,
        activity: promptText || undefined,
        num_tracks: 10,
      });
      setRecommendations(result);
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Erreur', 'Impossible de générer la playlist');
    }
    setLoading(false);
  };

  const savePlaylist = async () => {
    setLoading(true);
    try {
      const result = await api.createSmartPlaylist({
        user_id: 'default_user',
        mood: selectedMood || undefined,
        activity: promptText || undefined,
        num_tracks: 20,
      });
      Alert.alert('Playlist créée !', `"${result.playlist.name}" ajoutée à votre bibliothèque`);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de sauvegarder la playlist');
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      <LinearGradient
        colors={[NIDALUM_COLORS.secondary + '25', colors.primary + '10', 'transparent']}
        style={styles.gradient}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.headerIcon, { backgroundColor: NIDALUM_COLORS.secondary + '20' }]}>
            <Ionicons name="sparkles" size={32} color={NIDALUM_COLORS.secondary} />
          </View>
          <Text style={[styles.brandName, { color: colors.primary }]}>NIDALUM</Text>
          <Text style={[styles.title, { color: colors.text }]}>IA Studio</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            L'IA ne génère pas de musique.{'\n'}Elle optimise votre expérience audio.
          </Text>
        </View>

        {/* AI Capabilities — The 4 Roles */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            CE QUE FAIT L'IA
          </Text>

          {AI_CAPABILITIES.map((cap) => {
            const isExpanded = expandedFeature === cap.id;
            const isAdaptiveDsp = cap.id === 'adaptive-dsp';

            return (
              <TouchableOpacity
                key={cap.id}
                style={[styles.capCard, { backgroundColor: NIDALUM_COLORS.surface }]}
                onPress={() => setExpandedFeature(isExpanded ? null : cap.id)}
                activeOpacity={0.7}
              >
                {/* Glow for active DSP */}
                {isAdaptiveDsp && adaptiveDspEnabled && (
                  <Animated.View
                    style={[
                      styles.capCardGlow,
                      { backgroundColor: cap.color },
                      dspGlowStyle,
                    ]}
                  />
                )}

                <View style={styles.capCardHeader}>
                  <View style={[styles.capIcon, { backgroundColor: cap.color + '20' }]}>
                    <Ionicons name={cap.icon as any} size={24} color={cap.color} />
                  </View>
                  <View style={styles.capInfo}>
                    <View style={styles.capTitleRow}>
                      <Text style={[styles.capTitle, { color: colors.text }]}>{cap.title}</Text>
                      {cap.status === 'coming' && (
                        <View style={[styles.comingSoonBadge, { backgroundColor: cap.color + '20' }]}>
                          <Text style={[styles.comingSoonText, { color: cap.color }]}>BIENTÔT</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.capSubtitle, { color: colors.textSecondary }]}>
                      {cap.subtitle}
                    </Text>
                  </View>

                  {/* Toggle for Adaptive DSP */}
                  {isAdaptiveDsp ? (
                    <Switch
                      value={adaptiveDspEnabled}
                      onValueChange={(val) => {
                        setAdaptiveDspEnabled(val);
                        setDspActive(val);
                      }}
                      trackColor={{ false: NIDALUM_COLORS.border, true: cap.color }}
                      thumbColor="#FFF"
                    />
                  ) : (
                    <Ionicons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={20}
                      color={colors.textSecondary}
                    />
                  )}
                </View>

                {/* Expanded description */}
                {isExpanded && (
                  <View style={[styles.capExpanded, { borderTopColor: NIDALUM_COLORS.border }]}>
                    <Text style={[styles.capDescription, { color: colors.textSecondary }]}>
                      {cap.description}
                    </Text>
                    {/* Action buttons for each capability */}
                    {cap.id === 'smart-playlists' && (
                      <TouchableOpacity
                        style={[styles.capActionBtn, { backgroundColor: cap.color }]}
                        onPress={() => {
                          setSelectedMood('chill');
                          generateSmartPlaylist();
                        }}
                      >
                        <Ionicons name="sparkles" size={16} color={NIDALUM_COLORS.background} />
                        <Text style={styles.capActionText}>Generer une playlist maintenant</Text>
                      </TouchableOpacity>
                    )}
                    {cap.id === 'cover-ai' && (
                      <TouchableOpacity
                        style={[styles.capActionBtn, { backgroundColor: cap.color }]}
                        onPress={() => {
                          Alert.alert('Covers IA', 'Allez sur le Player et appuyez sur la pochette pour generer un cover IA.');
                        }}
                      >
                        <Ionicons name="image" size={16} color={NIDALUM_COLORS.background} />
                        <Text style={styles.capActionText}>Voir dans le Player</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Smart Playlist Generator */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            CRÉER UNE PLAYLIST INTELLIGENTE
          </Text>

          {/* Mood Grid */}
          <View style={styles.moodGrid}>
            {MOOD_OPTIONS.map((mood) => (
              <TouchableOpacity
                key={mood.id}
                style={[
                  styles.moodCard,
                  {
                    backgroundColor: selectedMood === mood.id ? mood.color : NIDALUM_COLORS.surface,
                    borderColor: mood.color,
                    borderWidth: selectedMood === mood.id ? 0 : 1,
                  },
                ]}
                onPress={() => setSelectedMood(selectedMood === mood.id ? null : mood.id)}
              >
                <Ionicons
                  name={mood.icon as any}
                  size={20}
                  color={selectedMood === mood.id ? NIDALUM_COLORS.background : mood.color}
                />
                <Text
                  style={[
                    styles.moodLabel,
                    { color: selectedMood === mood.id ? NIDALUM_COLORS.background : colors.text },
                  ]}
                >
                  {mood.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Prompt Input */}
          <View style={[styles.promptContainer, { backgroundColor: NIDALUM_COLORS.surface, borderColor: NIDALUM_COLORS.secondary + '30' }]}>
            <TextInput
              style={[styles.promptInput, { color: colors.text }]}
              placeholder='"Musique chill avec voix féminines pour étudier"'
              placeholderTextColor={colors.textSecondary}
              value={promptText}
              onChangeText={setPromptText}
              multiline
            />
            <TouchableOpacity
              style={[
                styles.generateButton,
                { backgroundColor: NIDALUM_COLORS.secondary },
              ]}
              onPress={generateSmartPlaylist}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={NIDALUM_COLORS.background} />
              ) : (
                <>
                  <Ionicons name="sparkles" size={18} color={NIDALUM_COLORS.background} />
                  <Text style={styles.generateButtonText}>Générer la Playlist</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Recommendations Results */}
        {recommendations && recommendations.recommendations && (
          <View style={styles.section}>
            <View style={styles.resultsHeader}>
              <Text style={[styles.sectionTitle, { color: NIDALUM_COLORS.secondary }]}>
                RÉSULTAT IA
              </Text>
              <TouchableOpacity
                style={[styles.savePlaylistButton, { backgroundColor: colors.primary }]}
                onPress={savePlaylist}
              >
                <Ionicons name="add" size={16} color={NIDALUM_COLORS.background} />
                <Text style={styles.savePlaylistText}>Sauvegarder</Text>
              </TouchableOpacity>
            </View>

            {recommendations.playlist_name && (
              <Text style={[styles.playlistName, { color: colors.text }]}>
                "{recommendations.playlist_name}"
              </Text>
            )}

            {recommendations.description && (
              <Text style={[styles.playlistDesc, { color: colors.textSecondary }]}>
                {recommendations.description}
              </Text>
            )}

            <View style={[styles.resultsContainer, { backgroundColor: NIDALUM_COLORS.surface }]}>
              {/* Play All button */}
              <TouchableOpacity
                style={[styles.playAllButton, { backgroundColor: colors.primary }]}
                onPress={() => {
                  // Match AI recommendations to actual library tracks
                  const matchedTracks = recommendations.recommendations
                    .map((rec: any) => {
                      const match = DEMO_TRACKS.find(
                        (dt) => dt.title.toLowerCase() === rec.title.toLowerCase()
                      );
                      return match || null;
                    })
                    .filter(Boolean);
                  if (matchedTracks.length > 0) {
                    playTrack(matchedTracks[0], matchedTracks);
                  } else {
                    // Fallback: play first N demo tracks
                    const fallback = DEMO_TRACKS.slice(0, Math.min(recommendations.recommendations.length, DEMO_TRACKS.length));
                    if (fallback.length > 0) playTrack(fallback[0], fallback);
                  }
                }}
              >
                <Ionicons name="play" size={18} color={NIDALUM_COLORS.background} />
                <Text style={styles.playAllText}>Lire tout</Text>
              </TouchableOpacity>

              {recommendations.recommendations.map((rec: any, index: number) => {
                // Find the exact matching demo track
                const matchedTrack = DEMO_TRACKS.find(
                  (dt) => dt.title.toLowerCase() === rec.title.toLowerCase()
                ) || DEMO_TRACKS[index % DEMO_TRACKS.length];

                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.resultItem}
                    onPress={() => {
                      const allMatched = recommendations.recommendations
                        .map((r: any) => DEMO_TRACKS.find((dt) => dt.title.toLowerCase() === r.title.toLowerCase()))
                        .filter(Boolean);
                      const queue = allMatched.length > 0 ? allMatched : DEMO_TRACKS.slice(0, recommendations.recommendations.length);
                      playTrack(matchedTrack, queue);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.resultNumber, { backgroundColor: NIDALUM_COLORS.secondary }]}>
                      <Text style={styles.resultNumberText}>{index + 1}</Text>
                    </View>
                    <View style={styles.resultInfo}>
                      <Text style={[styles.resultTitle, { color: colors.text }]}>{matchedTrack.title}</Text>
                      <Text style={[styles.resultArtist, { color: colors.textSecondary }]}>
                        {matchedTrack.artist} {'\u2022'} {matchedTrack.genre}
                      </Text>
                      {rec.reason && (
                        <Text style={[styles.resultReason, { color: NIDALUM_COLORS.secondary }]}>
                          {rec.reason}
                        </Text>
                      )}
                    </View>
                    <View style={[styles.playBtn, { backgroundColor: colors.primary + '20' }]}>
                      <Ionicons name="play" size={16} color={colors.primary} />
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 350,
  },
  header: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 24,
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brandName: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 4,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 18,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 14,
  },
  // AI Capability Cards
  capCard: {
    borderRadius: 16,
    marginBottom: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  capCardGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  capCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  capIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  capInfo: {
    flex: 1,
    marginLeft: 14,
  },
  capTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  capTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  comingSoonBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  comingSoonText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  capSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  capExpanded: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    marginHorizontal: 16,
  },
  capDescription: {
    fontSize: 13,
    lineHeight: 19,
  },
  capActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 12,
    gap: 8,
  },
  capActionText: {
    color: NIDALUM_COLORS.background,
    fontSize: 13,
    fontWeight: '700',
  },
  // Mood Grid
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  moodCard: {
    width: '31%',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    gap: 6,
  },
  moodLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  // Prompt
  promptContainer: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  promptInput: {
    fontSize: 14,
    minHeight: 50,
    textAlignVertical: 'top',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 12,
    gap: 8,
  },
  generateButtonText: {
    color: NIDALUM_COLORS.background,
    fontSize: 15,
    fontWeight: '800',
  },
  // Results
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  savePlaylistButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  savePlaylistText: {
    color: NIDALUM_COLORS.background,
    fontSize: 11,
    fontWeight: '700',
  },
  playlistName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  playlistDesc: {
    fontSize: 13,
    marginBottom: 14,
  },
  resultsContainer: {
    borderRadius: 14,
    padding: 12,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  resultNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultNumberText: {
    color: NIDALUM_COLORS.background,
    fontSize: 11,
    fontWeight: '700',
  },
  resultInfo: {
    flex: 1,
    marginLeft: 12,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  resultArtist: {
    fontSize: 12,
    marginTop: 2,
  },
  resultReason: {
    fontSize: 11,
    marginTop: 4,
    fontStyle: 'italic',
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  playAllText: {
    color: NIDALUM_COLORS.background,
    fontSize: 14,
    fontWeight: '800',
  },
});
