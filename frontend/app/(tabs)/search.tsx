import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { useAudio } from '../../src/contexts/AudioContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Track } from '../../src/types';
import { DEMO_TRACKS } from '../../src/data/demoTracks';

const CATEGORIES = [
  { id: 'all', label: 'Tout', icon: 'apps' },
  { id: 'tracks', label: 'Titres', icon: 'musical-note' },
  { id: 'artists', label: 'Artistes', icon: 'person' },
  { id: 'albums', label: 'Albums', icon: 'disc' },
  { id: 'genres', label: 'Genres', icon: 'color-palette' },
];

const SUGGESTIONS = [
  'Synthwave', 'Chill electronic', 'Bass heavy', 'Ambient', 'Energetic', 'Focus',
];

export default function SearchScreen() {
  const { colors } = useTheme();
  const { playTrack, currentTrack, isPlaying, tracks: localTracks } = useAudio();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const allTracks = useMemo(() => [...DEMO_TRACKS, ...localTracks], [localTracks]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return allTracks.filter((t) => {
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchArtist = t.artist.toLowerCase().includes(q);
      const matchAlbum = t.album?.toLowerCase().includes(q);
      const matchGenre = t.genre?.toLowerCase().includes(q);
      const matchMood = t.mood?.toLowerCase().includes(q);

      if (category === 'tracks') return matchTitle;
      if (category === 'artists') return matchArtist;
      if (category === 'albums') return matchAlbum;
      if (category === 'genres') return matchGenre;
      return matchTitle || matchArtist || matchAlbum || matchGenre || matchMood;
    });
  }, [query, category, allTracks]);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;

  const renderResult = ({ item }: { item: Track }) => {
    const isActive = currentTrack?.id === item.id;
    const isLocal = item.is_local;
    return (
      <TouchableOpacity
        style={[styles.resultCard, { backgroundColor: isActive ? colors.primary + '15' : NIDALUM_COLORS.surface }]}
        onPress={() => playTrack(item, allTracks)}
        activeOpacity={0.7}
      >
        {item.artwork ? (
          <Image source={{ uri: item.artwork }} style={styles.resultArt} />
        ) : (
          <View style={[styles.resultArtFallback, { backgroundColor: isLocal ? NIDALUM_COLORS.primary + '20' : colors.primary + '20' }]}>
            <Ionicons name="musical-note" size={20} color={isLocal ? NIDALUM_COLORS.primary : colors.primary} />
          </View>
        )}
        <View style={styles.resultInfo}>
          <Text style={[styles.resultTitle, { color: isActive ? colors.primary : colors.text }]} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
            {isLocal && (
              <View style={{ backgroundColor: NIDALUM_COLORS.primary + '20', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4 }}>
                <Text style={{ color: NIDALUM_COLORS.primary, fontSize: 9, fontWeight: '800' }}>LOCAL</Text>
              </View>
            )}
            <Text style={[styles.resultSub, { color: colors.textSecondary }]} numberOfLines={1}>
              {item.artist} {item.album ? `\u2022 ${item.album}` : ''}
            </Text>
          </View>
        </View>
        <Text style={[styles.resultDuration, { color: colors.textSecondary }]}>{fmt(item.duration)}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      <LinearGradient colors={[colors.primary + '25', NIDALUM_COLORS.secondary + '08', 'transparent']} style={styles.gradient} />

      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.headerIcon, { backgroundColor: colors.primary + '20' }]}>
          <Ionicons name="search" size={28} color={colors.primary} />
        </View>
        <Text style={[styles.brand, { color: colors.primary }]}>NIDALUM</Text>
        <Text style={[styles.title, { color: colors.text }]}>Recherche</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={[styles.searchBar, { backgroundColor: NIDALUM_COLORS.surface }]}>
          <Ionicons name="search" size={18} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Titre, artiste, album, genre..."
            placeholderTextColor={colors.textSecondary}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Categories */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow} decelerationRate="fast">
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={[styles.catPill, { backgroundColor: category === c.id ? colors.primary : NIDALUM_COLORS.surface, borderColor: category === c.id ? colors.primary : NIDALUM_COLORS.border }]}
            onPress={() => setCategory(c.id)}
          >
            <Ionicons name={c.icon as any} size={14} color={category === c.id ? NIDALUM_COLORS.background : colors.textSecondary} />
            <Text style={[styles.catText, { color: category === c.id ? NIDALUM_COLORS.background : colors.text }]}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {query.trim() ? (
        // Results
        <FlatList
          data={results}
          renderItem={renderResult}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          decelerationRate="normal"
          ListHeaderComponent={
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
              {results.length} RESULTAT{results.length !== 1 ? 'S' : ''}
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="search-outline" size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucun resultat</Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>Essayez un autre terme</Text>
            </View>
          }
        />
      ) : (
        // Suggestions
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.suggestContent} decelerationRate="normal">
          <Text style={[styles.sectionLabel, { color: colors.textSecondary, paddingHorizontal: 20 }]}>SUGGESTIONS</Text>
          <View style={styles.suggestGrid}>
            {SUGGESTIONS.map((s) => (
              <TouchableOpacity key={s} style={[styles.suggestPill, { backgroundColor: NIDALUM_COLORS.surface }]} onPress={() => setQuery(s)}>
                <Ionicons name="search" size={14} color={colors.primary} />
                <Text style={[styles.suggestText, { color: colors.text }]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.textSecondary, paddingHorizontal: 20, marginTop: 20 }]}>PARCOURIR PAR GENRE</Text>
          {['Synthwave', 'Electronic', 'Ambient', 'Chillwave', 'Drum & Bass', 'Space Ambient'].map((g) => {
            const count = allTracks.filter((t) => t.genre === g).length;
            return (
              <TouchableOpacity
                key={g}
                style={[styles.genreCard, { backgroundColor: NIDALUM_COLORS.surface }]}
                onPress={() => { setQuery(g); setCategory('genres'); }}
              >
                <View style={[styles.genreIcon, { backgroundColor: colors.primary + '20' }]}>
                  <Ionicons name="musical-notes" size={20} color={colors.primary} />
                </View>
                <View style={styles.genreInfo}>
                  <Text style={[styles.genreTitle, { color: colors.text }]}>{g}</Text>
                  <Text style={[styles.genreSub, { color: colors.textSecondary }]}>{count} titre{count > 1 ? 's' : ''}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            );
          })}
          <View style={{ height: 140 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 350 },

  header: { alignItems: 'center', paddingTop: 16, paddingBottom: 12 },
  headerIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  brand: { fontSize: 14, fontWeight: '900', letterSpacing: 4, marginBottom: 4 },
  title: { fontSize: 28, fontWeight: '800' },

  searchSection: { paddingHorizontal: 20, marginBottom: 12 },
  searchBar: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  searchInput: { flex: 1, fontSize: 14 },

  catRow: { paddingHorizontal: 20, gap: 8, marginBottom: 12, paddingBottom: 4 },
  catPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, gap: 6 },
  catText: { fontSize: 12, fontWeight: '700' },

  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: 10 },

  listContent: { paddingHorizontal: 20, paddingBottom: 140 },

  resultCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 12, marginBottom: 8, gap: 12 },
  resultArt: { width: 48, height: 48, borderRadius: 10 },
  resultArtFallback: { width: 48, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  resultInfo: { flex: 1 },
  resultTitle: { fontSize: 15, fontWeight: '700' },
  resultSub: { fontSize: 12, marginTop: 2 },
  resultDuration: { fontSize: 11 },

  emptyState: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptySub: { fontSize: 14 },

  suggestContent: { paddingBottom: 40 },
  suggestGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 20 },
  suggestPill: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14 },
  suggestText: { fontSize: 13, fontWeight: '600' },

  genreCard: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, borderRadius: 16, padding: 14, marginBottom: 8 },
  genreIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  genreInfo: { flex: 1, marginLeft: 14 },
  genreTitle: { fontSize: 15, fontWeight: '700' },
  genreSub: { fontSize: 12, marginTop: 2 },
});
