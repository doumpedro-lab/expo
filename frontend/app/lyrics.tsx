import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, NIDALUM_COLORS } from '../src/contexts/ThemeContext';
import { useAudio } from '../src/contexts/AudioContext';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';

// Mock lyrics data (in real app, would fetch from API)
const MOCK_LYRICS = [
  { time: 0, text: "♪ Instrumental intro ♪", translation: "♪ Introduction instrumentale ♪" },
  { time: 15, text: "Walking through the neon lights", translation: "Marchant à travers les lumières néon" },
  { time: 20, text: "City dreams fade into night", translation: "Les rêves de la ville s'évanouissent dans la nuit" },
  { time: 25, text: "Electric pulse runs through my veins", translation: "Un pouls électrique parcourt mes veines" },
  { time: 30, text: "Digital love, no more pain", translation: "Amour digital, plus de douleur" },
  { time: 40, text: "♪ Synthesizer solo ♪", translation: "♪ Solo de synthétiseur ♪" },
  { time: 55, text: "Lost in the rhythm of the night", translation: "Perdu dans le rythme de la nuit" },
  { time: 60, text: "Every beat feels so right", translation: "Chaque battement semble si juste" },
  { time: 65, text: "Chasing shadows, chasing dreams", translation: "Chassant les ombres, chassant les rêves" },
  { time: 70, text: "Nothing's ever what it seems", translation: "Rien n'est jamais ce qu'il semble" },
  { time: 80, text: "♪ Bridge ♪", translation: "♪ Pont ♪" },
  { time: 95, text: "We are the children of the stars", translation: "Nous sommes les enfants des étoiles" },
  { time: 100, text: "Dancing under neon bars", translation: "Dansant sous les barres néon" },
  { time: 105, text: "Future calling, can you hear?", translation: "Le futur appelle, tu entends ?" },
  { time: 110, text: "The sound of tomorrow is here", translation: "Le son de demain est ici" },
  { time: 120, text: "♪ Outro ♪", translation: "♪ Conclusion ♪" },
];

export default function LyricsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { currentTrack, position, isPlaying } = useAudio();
  const [showTranslation, setShowTranslation] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  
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

  // Find current lyric based on position
  const currentLyricIndex = MOCK_LYRICS.findIndex((lyric, index) => {
    const nextLyric = MOCK_LYRICS[index + 1];
    return position >= lyric.time && (!nextLyric || position < nextLyric.time);
  });

  const requestAIExplanation = async () => {
    setIsLoading(true);
    // Simulate AI explanation request
    setTimeout(() => {
      setAiExplanation(
        "Cette chanson explore les thèmes de la vie urbaine moderne et la connexion humaine à l'ère digitale. " +
        "Les 'lumières néon' symbolisent la technologie omniprésente, tandis que 'l'amour digital' représente " +
        "les nouvelles formes de relations humaines. Le refrain 'enfants des étoiles' évoque notre aspiration " +
        "collective vers un futur meilleur, malgré l'aliénation de la vie moderne."
      );
      setShowExplanation(true);
      setIsLoading(false);
    }, 1500);
  };

  if (!currentTrack) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
        <View style={styles.noTrack}>
          <Ionicons name="text-outline" size={64} color={colors.textSecondary} />
          <Text style={[styles.noTrackText, { color: colors.textSecondary }]}>
            No track playing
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
            <Text style={[styles.headerTitle, { color: colors.primary }]}>LYRICS</Text>
          </View>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setShowTranslation(!showTranslation)}
          >
            <Ionicons 
              name="language" 
              size={22} 
              color={showTranslation ? NIDALUM_COLORS.secondary : colors.textSecondary} 
            />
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

        {/* Lyrics */}
        <ScrollView 
          style={styles.lyricsContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.lyricsContent}
        >
          {MOCK_LYRICS.map((lyric, index) => {
            const isCurrent = index === currentLyricIndex;
            const isPast = index < currentLyricIndex;
            
            return (
              <Animated.View 
                key={index} 
                style={styles.lyricLine}
                entering={FadeIn.duration(300)}
              >
                <Text
                  style={[
                    styles.lyricText,
                    {
                      color: isCurrent ? colors.primary : isPast ? colors.textSecondary : colors.text,
                      fontSize: isCurrent ? 22 : 18,
                      fontWeight: isCurrent ? '800' : '500',
                      opacity: isPast ? 0.5 : 1,
                    },
                  ]}
                >
                  {lyric.text}
                </Text>
                {showTranslation && (
                  <Text
                    style={[
                      styles.translationText,
                      {
                        color: isCurrent ? NIDALUM_COLORS.secondary : colors.textSecondary,
                        opacity: isPast ? 0.4 : 0.8,
                      },
                    ]}
                  >
                    {lyric.translation}
                  </Text>
                )}
              </Animated.View>
            );
          })}
          <View style={{ height: 200 }} />
        </ScrollView>

        {/* AI Explanation */}
        {showExplanation && aiExplanation && (
          <View style={[styles.explanationCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
            <View style={styles.explanationHeader}>
              <Ionicons name="sparkles" size={18} color={NIDALUM_COLORS.secondary} />
              <Text style={[styles.explanationTitle, { color: NIDALUM_COLORS.secondary }]}>
                AI Interpretation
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
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={NIDALUM_COLORS.secondary} size="small" />
            ) : (
              <Ionicons name="sparkles" size={22} color={NIDALUM_COLORS.secondary} />
            )}
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>Explain</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="copy-outline" size={22} color={colors.textSecondary} />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>Copy</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="share-outline" size={22} color={colors.textSecondary} />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>Share</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="search" size={22} color={colors.textSecondary} />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>Search</Text>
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
  lyricsContainer: {
    flex: 1,
  },
  lyricsContent: {
    paddingHorizontal: 24,
  },
  lyricLine: {
    marginBottom: 20,
  },
  lyricText: {
    textAlign: 'center',
    lineHeight: 28,
  },
  translationText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
    fontStyle: 'italic',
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
