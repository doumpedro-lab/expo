import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../../src/services/api';

const MOODS = [
  { id: 'happy', label: 'Happy', icon: 'sunny', color: '#F59E0B' },
  { id: 'chill', label: 'Chill', icon: 'leaf', color: '#10B981' },
  { id: 'energetic', label: 'Energetic', icon: 'flash', color: '#EF4444' },
  { id: 'romantic', label: 'Romantic', icon: 'heart', color: '#EC4899' },
  { id: 'focus', label: 'Focus', icon: 'bulb', color: '#8B5CF6' },
  { id: 'melancholy', label: 'Melancholy', icon: 'rainy', color: '#6366F1' },
];

const ACTIVITIES = [
  { id: 'workout', label: 'Workout', icon: 'barbell' },
  { id: 'studying', label: 'Studying', icon: 'book' },
  { id: 'driving', label: 'Driving', icon: 'car' },
  { id: 'relaxing', label: 'Relaxing', icon: 'bed' },
  { id: 'party', label: 'Party', icon: 'beer' },
  { id: 'meditation', label: 'Meditation', icon: 'flower' },
];

export default function DiscoverScreen() {
  const { colors } = useTheme();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<any>(null);

  const generateRecommendations = async () => {
    setLoading(true);
    try {
      const result = await api.getAIRecommendations({
        user_id: 'default_user',
        mood: selectedMood || undefined,
        activity: selectedActivity || undefined,
        num_tracks: 10,
      });
      setRecommendations(result);
    } catch (error) {
      console.error('Error getting recommendations:', error);
      Alert.alert('Error', 'Failed to generate recommendations. Please try again.');
    }
    setLoading(false);
  };

  const createSmartPlaylist = async () => {
    setLoading(true);
    try {
      const result = await api.createSmartPlaylist({
        user_id: 'default_user',
        mood: selectedMood || undefined,
        activity: selectedActivity || undefined,
        num_tracks: 10,
      });
      Alert.alert('Success', `Created playlist: ${result.playlist.name}`);
    } catch (error) {
      console.error('Error creating playlist:', error);
      Alert.alert('Error', 'Failed to create smart playlist');
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.primary + '30', colors.secondary || '#EC4899' + '20', 'transparent']}
        style={styles.headerGradient}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons name="sparkles" size={32} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>Discover</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            AI-powered music recommendations
          </Text>
        </View>

        {/* Mood Selection */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>How are you feeling?</Text>
          <View style={styles.moodGrid}>
            {MOODS.map((mood) => (
              <TouchableOpacity
                key={mood.id}
                style={[
                  styles.moodCard,
                  {
                    backgroundColor:
                      selectedMood === mood.id ? mood.color : colors.surface,
                    borderColor: mood.color,
                    borderWidth: selectedMood === mood.id ? 0 : 1,
                  },
                ]}
                onPress={() => setSelectedMood(selectedMood === mood.id ? null : mood.id)}
              >
                <Ionicons
                  name={mood.icon as any}
                  size={24}
                  color={selectedMood === mood.id ? '#FFF' : mood.color}
                />
                <Text
                  style={[
                    styles.moodLabel,
                    { color: selectedMood === mood.id ? '#FFF' : colors.text },
                  ]}
                >
                  {mood.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Activity Selection */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>What are you doing?</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.activityRow}>
              {ACTIVITIES.map((activity) => (
                <TouchableOpacity
                  key={activity.id}
                  style={[
                    styles.activityChip,
                    {
                      backgroundColor:
                        selectedActivity === activity.id ? colors.primary : colors.surface,
                    },
                  ]}
                  onPress={() =>
                    setSelectedActivity(selectedActivity === activity.id ? null : activity.id)
                  }
                >
                  <Ionicons
                    name={activity.icon as any}
                    size={18}
                    color={selectedActivity === activity.id ? '#FFF' : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.activityLabel,
                      {
                        color: selectedActivity === activity.id ? '#FFF' : colors.text,
                      },
                    ]}
                  >
                    {activity.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Generate Button */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[
              styles.generateButton,
              { backgroundColor: colors.primary },
              loading && { opacity: 0.7 },
            ]}
            onPress={generateRecommendations}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Ionicons name="sparkles" size={20} color="#FFF" />
                <Text style={styles.generateButtonText}>Generate Recommendations</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Recommendations */}
        {recommendations && recommendations.recommendations && (
          <View style={styles.section}>
            <View style={styles.recommendationsHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {recommendations.playlist_name || 'Recommendations'}
              </Text>
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: colors.primary }]}
                onPress={createSmartPlaylist}
              >
                <Ionicons name="add" size={16} color="#FFF" />
                <Text style={styles.saveButtonText}>Save as Playlist</Text>
              </TouchableOpacity>
            </View>
            
            {recommendations.description && (
              <Text style={[styles.playlistDesc, { color: colors.textSecondary }]}>
                {recommendations.description}
              </Text>
            )}

            {recommendations.recommendations.map((rec: any, index: number) => (
              <View
                key={index}
                style={[styles.recommendationCard, { backgroundColor: colors.surface }]}
              >
                <View style={[styles.recNumber, { backgroundColor: colors.primary }]}>
                  <Text style={styles.recNumberText}>{index + 1}</Text>
                </View>
                <View style={styles.recInfo}>
                  <Text style={[styles.recTitle, { color: colors.text }]}>{rec.title}</Text>
                  <Text style={[styles.recArtist, { color: colors.textSecondary }]}>
                    {rec.artist}
                  </Text>
                  {rec.reason && (
                    <Text style={[styles.recReason, { color: colors.primary }]}>
                      {rec.reason}
                    </Text>
                  )}
                </View>
                <TouchableOpacity style={styles.recPlayButton}>
                  <Ionicons name="search" size={20} color={colors.primary} />
                </TouchableOpacity>
              </View>
            ))}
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
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  moodCard: {
    width: '30%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    gap: 8,
  },
  moodLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  activityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  activityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  activityLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 16,
    gap: 10,
  },
  generateButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  recommendationsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  playlistDesc: {
    fontSize: 14,
    marginBottom: 16,
  },
  recommendationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  recNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  recNumberText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  recInfo: {
    flex: 1,
  },
  recTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  recArtist: {
    fontSize: 13,
    marginTop: 2,
  },
  recReason: {
    fontSize: 11,
    marginTop: 4,
    fontStyle: 'italic',
  },
  recPlayButton: {
    padding: 8,
  },
});
