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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../../src/services/api';

const MOOD_OPTIONS = [
  { id: 'happy', label: 'Happy', icon: 'sunny', color: '#FFB800' },
  { id: 'chill', label: 'Chill', icon: 'leaf', color: '#00FFAA' },
  { id: 'energetic', label: 'Energetic', icon: 'flash', color: '#FF4444' },
  { id: 'romantic', label: 'Romantic', icon: 'heart', color: '#FF00FF' },
  { id: 'focus', label: 'Focus', icon: 'bulb', color: '#00AAFF' },
  { id: 'melancholy', label: 'Melancholy', icon: 'rainy', color: '#8B5CF6' },
];

const AI_FEATURES = [
  {
    id: 'smart-playlist',
    title: 'Smart Playlist Generator',
    description: 'AI creates playlists from natural language prompts',
    icon: 'list',
    color: NIDALUM_COLORS.secondary,
  },
  {
    id: 'mood-match',
    title: 'Real-time Mood Match',
    description: 'Automatically adjust EQ based on song analysis',
    icon: 'analytics',
    color: NIDALUM_COLORS.primary,
  },
  {
    id: 'auto-tag',
    title: 'Auto-Tagging',
    description: 'Fill missing metadata with AI detection',
    icon: 'pricetag',
    color: '#FFB800',
  },
  {
    id: 'clean-audio',
    title: 'AI Ultra-Clean',
    description: 'Remove artifacts from old MP3 files',
    icon: 'sparkles',
    color: '#00AAFF',
  },
];

export default function AIStudioScreen() {
  const { colors } = useTheme();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [promptText, setPromptText] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<any>(null);

  const generateFromPrompt = async () => {
    if (!promptText.trim()) {
      Alert.alert('Enter a prompt', 'Describe the kind of music you want');
      return;
    }
    
    setLoading(true);
    try {
      const result = await api.getAIRecommendations({
        user_id: 'default_user',
        mood: selectedMood || undefined,
        activity: promptText,
        num_tracks: 10,
      });
      setRecommendations(result);
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Failed to generate recommendations');
    }
    setLoading(false);
  };

  const createSmartPlaylist = async () => {
    setLoading(true);
    try {
      const result = await api.createSmartPlaylist({
        user_id: 'default_user',
        mood: selectedMood || undefined,
        activity: promptText || undefined,
        num_tracks: 20,
      });
      Alert.alert('Success!', `Created playlist: "${result.playlist.name}"`);
    } catch (error) {
      Alert.alert('Error', 'Failed to create smart playlist');
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      {/* Gradient Background */}
      <LinearGradient
        colors={[NIDALUM_COLORS.secondary + '30', colors.primary + '10', 'transparent']}
        style={styles.gradient}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.headerIcon, { backgroundColor: NIDALUM_COLORS.secondary + '20' }]}>
            <Ionicons name="sparkles" size={32} color={NIDALUM_COLORS.secondary} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>IA Studio</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Powered by Neural Audio Analysis
          </Text>
        </View>

        {/* Semantic Search */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>SEMANTIC SEARCH</Text>
          <View style={[styles.promptContainer, { backgroundColor: NIDALUM_COLORS.surface, borderColor: NIDALUM_COLORS.secondary + '30' }]}>
            <TextInput
              style={[styles.promptInput, { color: colors.text }]}
              placeholder='Ex: "Chill music with female vocals for studying"'
              placeholderTextColor={colors.textSecondary}
              value={promptText}
              onChangeText={setPromptText}
              multiline
            />
            <TouchableOpacity
              style={[
                styles.generateButton,
                { 
                  backgroundColor: NIDALUM_COLORS.secondary,
                  shadowColor: NIDALUM_COLORS.secondary,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.5,
                  shadowRadius: 12,
                  elevation: 10,
                },
              ]}
              onPress={generateFromPrompt}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={NIDALUM_COLORS.background} />
              ) : (
                <>
                  <Ionicons name="sparkles" size={18} color={NIDALUM_COLORS.background} />
                  <Text style={styles.generateButtonText}>Generate</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Mood Selection */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>MOOD FILTER</Text>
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
                    shadowColor: selectedMood === mood.id ? mood.color : 'transparent',
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: selectedMood === mood.id ? 0.5 : 0,
                    shadowRadius: 10,
                    elevation: selectedMood === mood.id ? 8 : 0,
                  },
                ]}
                onPress={() => setSelectedMood(selectedMood === mood.id ? null : mood.id)}
              >
                <Ionicons
                  name={mood.icon as any}
                  size={22}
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
        </View>

        {/* AI Features */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>AI FEATURES</Text>
          <View style={styles.featuresContainer}>
            {AI_FEATURES.map((feature) => (
              <TouchableOpacity
                key={feature.id}
                style={[styles.featureCard, { backgroundColor: NIDALUM_COLORS.surface }]}
              >
                <View style={[styles.featureIcon, { backgroundColor: feature.color + '20' }]}>
                  <Ionicons name={feature.icon as any} size={22} color={feature.color} />
                </View>
                <View style={styles.featureInfo}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>{feature.title}</Text>
                  <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>
                    {feature.description}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recommendations Results */}
        {recommendations && recommendations.recommendations && (
          <View style={styles.section}>
            <View style={styles.resultsHeader}>
              <Text style={[styles.sectionTitle, { color: NIDALUM_COLORS.secondary }]}>
                AI RECOMMENDATIONS
              </Text>
              <TouchableOpacity
                style={[styles.savePlaylistButton, { backgroundColor: colors.primary }]}
                onPress={createSmartPlaylist}
              >
                <Ionicons name="add" size={16} color={NIDALUM_COLORS.background} />
                <Text style={styles.savePlaylistText}>Save Playlist</Text>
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
              {recommendations.recommendations.map((rec: any, index: number) => (
                <View key={index} style={styles.resultItem}>
                  <View style={[styles.resultNumber, { backgroundColor: NIDALUM_COLORS.secondary }]}>
                    <Text style={styles.resultNumberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.resultInfo}>
                    <Text style={[styles.resultTitle, { color: colors.text }]}>{rec.title}</Text>
                    <Text style={[styles.resultArtist, { color: colors.textSecondary }]}>
                      {rec.artist} • {rec.genre}
                    </Text>
                    {rec.reason && (
                      <Text style={[styles.resultReason, { color: NIDALUM_COLORS.secondary }]}>
                        {rec.reason}
                      </Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={{ height: 150 }} />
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
    paddingTop: 20,
    paddingBottom: 30,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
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
  promptContainer: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  promptInput: {
    fontSize: 15,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 12,
    gap: 8,
  },
  generateButtonText: {
    color: NIDALUM_COLORS.background,
    fontSize: 15,
    fontWeight: '700',
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  moodCard: {
    width: '31%',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    gap: 8,
  },
  moodLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  featuresContainer: {
    gap: 10,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureInfo: {
    flex: 1,
    marginLeft: 12,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  featureDesc: {
    fontSize: 12,
    marginTop: 2,
  },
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
});
