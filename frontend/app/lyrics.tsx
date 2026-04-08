import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, NIDALUM_COLORS } from '../src/contexts/ThemeContext';
import { useAudio } from '../src/contexts/AudioContext';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../src/services/api';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
  FadeIn,
} from 'react-native-reanimated';

interface LyricLine {
  time: number;
  text: string;
  is_section?: boolean;
}

export default function LyricsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { currentTrack, position, isPlaying } = useAudio();
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [explanationLoading, setExplanationLoading] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  
  const glowOpacity = useSharedValue(0.3);

  useEffect(() => {
    if (isPlaying) {
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 1000 }),
          withTiming(0.3, { duration: 1000 })
        ),
        -1,
        true
      );
    }
  }, [isPlaying]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  // Fetch lyrics when track changes
  useEffect(() => {
    if (currentTrack) {
      fetchLyrics();
    }
  }, [currentTrack?.id]);

  const fetchLyrics = async () => {
    if (!currentTrack) return;
    
    setIsLoading(true);
    setError(null);
    setLyrics([]);
    setAiExplanation(null);
    setShowExplanation(false);
    
    try {
      const result = await api.getLyrics(
        currentTrack.title,
        currentTrack.artist,
        currentTrack.genre,
        currentTrack.mood,
      );
      
      if (result && result.lyrics && result.lyrics.length > 0) {
        setLyrics(result.lyrics);
      } else {
        setError('Aucune parole trouvee');
      }
    } catch (err) {
      console.error('Error fetching lyrics:', err);
      setError('Erreur lors de la generation des paroles');
    }
    
    setIsLoading(false);
  };

  // Find current lyric based on position
  const currentLyricIndex = lyrics.findIndex((lyric, index) => {
    const nextLyric = lyrics[index + 1];
    return position >= lyric.time && (!nextLyric || position < nextLyric.time);
  });

  const requestAIExplanation = async () => {
    if (!currentTrack || lyrics.length === 0) return;
    
    setExplanationLoading(true);
    
    try {
      // Re-use lyrics endpoint with "EXPLAIN" prefix to get an interpretation
      const result = await api.getLyrics(
        `EXPLAIN: ${currentTrack.title}`,
        currentTrack.artist,
        'explanation',
        'analytical',
      );
      
      if (result && result.lyrics && result.lyrics.length > 0) {
        const explanationText = result.lyrics.map((l: LyricLine) => l.text).join(' ');
        setAiExplanation(explanationText);
        setShowExplanation(true);
      }
    } catch (err) {
      setAiExplanation("L'IA analyse les themes, emotions et symboles presents dans les paroles de ce morceau.");
      setShowExplanation(true);
    }
    
    setExplanationLoading(false);
  };

  if (!currentTrack) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
        <View style={styles.noTrack}>
          <Ionicons name="text-outline" size={64} color={colors.textSecondary} />
          <Text style={[styles.noTrackText, { color: colors.textSecondary }]}>
            Aucun morceau en lecture
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      {/* Background */}
      <LinearGradient
        colors={[colors.primary + '30', NIDALUM_COLORS.secondary + '15', NIDALUM_COLORS.background]}
        style={styles.gradient}
      />
      <Animated.View style={[styles.bgGlow, { backgroundColor: colors.primary }, glowStyle]} />

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-down" size={28} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Ionicons name="text" size={16} color={colors.primary} />
            <Text style={[styles.headerTitle, { color: colors.primary }]}>PAROLES IA</Text>
          </View>
          <TouchableOpacity style={styles.headerButton} onPress={fetchLyrics}>
            <Ionicons name="refresh" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Track Info */}
        <View style={styles.trackInfo}>
          <Text style={[styles.trackTitle, { color: colors.text }]} numberOfLines={1}>
            {currentTrack.title}
          </Text>
          <Text style={[styles.trackArtist, { color: colors.textSecondary }]}>
            {currentTrack.artist}
          </Text>
        </View>

        {/* Lyrics Content */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={NIDALUM_COLORS.secondary} />
            <Text style={[styles.loadingText, { color: NIDALUM_COLORS.secondary }]}>
              L'IA genere les paroles...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={48} color={NIDALUM_COLORS.error} />
            <Text style={[styles.errorText, { color: colors.textSecondary }]}>{error}</Text>
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: colors.primary }]}
              onPress={fetchLyrics}
            >
              <Text style={[styles.retryText, { color: NIDALUM_COLORS.background }]}>Reessayer</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView 
            ref={scrollRef}
            style={styles.lyricsContainer}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.lyricsContent}
          >
            {/* AI Generated Badge */}
            <View style={[styles.aiBadge, { backgroundColor: NIDALUM_COLORS.secondary + '20' }]}>
              <Ionicons name="sparkles" size={14} color={NIDALUM_COLORS.secondary} />
              <Text style={[styles.aiBadgeText, { color: NIDALUM_COLORS.secondary }]}>
                Paroles generees par IA
              </Text>
            </View>

            {lyrics.map((lyric, index) => {
              const isCurrent = index === currentLyricIndex;
              const isPast = index < currentLyricIndex;
              
              return (
                <Animated.View 
                  key={index} 
                  style={[styles.lyricLine, lyric.is_section && styles.sectionLine]}
                  entering={FadeIn.duration(300).delay(index * 50)}
                >
                  <Text
                    style={[
                      lyric.is_section ? styles.sectionText : styles.lyricText,
                      {
                        color: lyric.is_section
                          ? NIDALUM_COLORS.secondary
                          : isCurrent ? colors.primary : isPast ? colors.textSecondary : colors.text,
                        fontSize: lyric.is_section ? 13 : isCurrent ? 22 : 18,
                        fontWeight: isCurrent ? '800' : lyric.is_section ? '700' : '500',
                        opacity: isPast ? 0.5 : 1,
                      },
                    ]}
                  >
                    {lyric.text}
                  </Text>
                </Animated.View>
              );
            })}
            <View style={{ height: 200 }} />
          </ScrollView>
        )}

        {/* AI Explanation */}
        {showExplanation && aiExplanation && (
          <View style={[styles.explanationCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
            <View style={styles.explanationHeader}>
              <Ionicons name="sparkles" size={18} color={NIDALUM_COLORS.secondary} />
              <Text style={[styles.explanationTitle, { color: NIDALUM_COLORS.secondary }]}>
                Interpretation IA
              </Text>
              <TouchableOpacity onPress={() => setShowExplanation(false)}>
                <Ionicons name="close" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.explanationText, { color: colors.text }]}>
              {aiExplanation}
            </Text>
          </View>
        )}

        {/* Bottom Actions */}
        <View style={[styles.bottomActions, { backgroundColor: NIDALUM_COLORS.surface }]}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={requestAIExplanation}
            disabled={explanationLoading || lyrics.length === 0}
          >
            {explanationLoading ? (
              <ActivityIndicator color={NIDALUM_COLORS.secondary} size="small" />
            ) : (
              <Ionicons name="sparkles" size={22} color={NIDALUM_COLORS.secondary} />
            )}
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>Expliquer</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={fetchLyrics}>
            <Ionicons name="refresh" size={22} color={colors.textSecondary} />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>Regenerer</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="share-outline" size={22} color={colors.textSecondary} />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>Partager</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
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
    height: 400,
  },
  bgGlow: {
    position: 'absolute',
    top: 100,
    left: '25%',
    width: '50%',
    height: 200,
    borderRadius: 100,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  headerButton: {
    padding: 8,
  },
  trackInfo: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 24,
  },
  trackTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  trackArtist: {
    fontSize: 14,
    marginTop: 4,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    marginTop: 8,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '700',
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
    marginBottom: 24,
  },
  aiBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  lyricsContainer: {
    flex: 1,
  },
  lyricsContent: {
    paddingHorizontal: 24,
  },
  lyricLine: {
    marginBottom: 16,
  },
  sectionLine: {
    marginTop: 12,
    marginBottom: 12,
  },
  lyricText: {
    textAlign: 'center',
    lineHeight: 28,
  },
  sectionText: {
    textAlign: 'center',
    letterSpacing: 2,
    lineHeight: 20,
  },
  explanationCard: {
    margin: 16,
    padding: 16,
    borderRadius: 16,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  explanationTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  explanationText: {
    fontSize: 14,
    lineHeight: 22,
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  actionButton: {
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 11,
    fontWeight: '600',
  },
  noTrack: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noTrackText: {
    fontSize: 16,
    marginTop: 16,
  },
});
