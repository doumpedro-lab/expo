import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { useAudio } from '../../src/contexts/AudioContext';
import { LinearGradient } from 'expo-linear-gradient';
import TrackItem from '../../src/components/TrackItem';

const SEARCH_CATEGORIES = [
  { id: 'all', label: 'All', icon: 'apps' },
  { id: 'tracks', label: 'Tracks', icon: 'musical-note' },
  { id: 'artists', label: 'Artists', icon: 'person' },
  { id: 'albums', label: 'Albums', icon: 'disc' },
  { id: 'playlists', label: 'Playlists', icon: 'list' },
];

const RECENT_SEARCHES = [
  'Synthwave',
  'Chill electronic',
  'Bass heavy',
  'Ambient space',
];

export default function SearchScreen() {
  const { colors } = useTheme();
  const { tracks, playTrack, currentTrack } = useAudio();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isSearching, setIsSearching] = useState(false);

  const filteredTracks = tracks.filter((track) => {
    if (!searchQuery) return false;
    const query = searchQuery.toLowerCase();
    return (
      track.title.toLowerCase().includes(query) ||
      track.artist.toLowerCase().includes(query) ||
      (track.album && track.album.toLowerCase().includes(query)) ||
      (track.genre && track.genre.toLowerCase().includes(query)) ||
      (track.mood && track.mood.toLowerCase().includes(query))
    );
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      <LinearGradient
        colors={[colors.primary + '15', 'transparent']}
        style={styles.gradient}
      />

      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="search" size={28} color={colors.primary} />
        <Text style={[styles.title, { color: colors.text }]}>Search</Text>
      </View>

      {/* Search Input */}
      <View style={[styles.searchContainer, { backgroundColor: NIDALUM_COLORS.surface, borderColor: NIDALUM_COLORS.border }]}>
        <Ionicons name="search" size={20} color={colors.primary} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search tracks, artists, albums, moods..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={() => setIsSearching(true)}
          autoCapitalize="none"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[styles.voiceButton, { backgroundColor: NIDALUM_COLORS.secondary + '20' }]}>
          <Ionicons name="mic" size={18} color={NIDALUM_COLORS.secondary} />
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
        <View style={styles.categoriesRow}>
          {SEARCH_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryChip,
                {
                  backgroundColor: selectedCategory === cat.id ? colors.primary : NIDALUM_COLORS.surface,
                  borderColor: selectedCategory === cat.id ? colors.primary : NIDALUM_COLORS.border,
                },
              ]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Ionicons
                name={cat.icon as any}
                size={14}
                color={selectedCategory === cat.id ? NIDALUM_COLORS.background : colors.textSecondary}
              />
              <Text
                style={[
                  styles.categoryLabel,
                  { color: selectedCategory === cat.id ? NIDALUM_COLORS.background : colors.text },
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {!searchQuery ? (
          // Show recent searches and suggestions
          <>
            {/* Recent Searches */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>RECENT SEARCHES</Text>
                <TouchableOpacity>
                  <Text style={[styles.clearText, { color: colors.primary }]}>Clear</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.recentList}>
                {RECENT_SEARCHES.map((search, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.recentItem, { backgroundColor: NIDALUM_COLORS.surface }]}
                    onPress={() => setSearchQuery(search)}
                  >
                    <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                    <Text style={[styles.recentText, { color: colors.text }]}>{search}</Text>
                    <Ionicons name="arrow-forward" size={16} color={colors.textSecondary} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* AI Search Suggestions */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>AI SUGGESTIONS</Text>
              <View style={[styles.aiSuggestionsContainer, { backgroundColor: NIDALUM_COLORS.surface }]}>
                <View style={[styles.aiHeader, { borderBottomColor: NIDALUM_COLORS.border }]}>
                  <Ionicons name="sparkles" size={20} color={NIDALUM_COLORS.secondary} />
                  <Text style={[styles.aiHeaderText, { color: NIDALUM_COLORS.secondary }]}>
                    Try semantic search
                  </Text>
                </View>
                <TouchableOpacity 
                  style={styles.aiSuggestion}
                  onPress={() => setSearchQuery('Relaxing music for late night coding')}
                >
                  <Text style={[styles.aiSuggestionText, { color: colors.text }]}>
                    "Relaxing music for late night coding"
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.aiSuggestion}
                  onPress={() => setSearchQuery('High energy workout tracks with heavy bass')}
                >
                  <Text style={[styles.aiSuggestionText, { color: colors.text }]}>
                    "High energy workout tracks with heavy bass"
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.aiSuggestion}
                  onPress={() => setSearchQuery('Ambient soundscapes for meditation')}
                >
                  <Text style={[styles.aiSuggestionText, { color: colors.text }]}>
                    "Ambient soundscapes for meditation"
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        ) : (
          // Show search results
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              {filteredTracks.length} RESULTS
            </Text>
            {filteredTracks.length === 0 ? (
              <View style={styles.noResults}>
                <Ionicons name="search-outline" size={48} color={colors.textSecondary} />
                <Text style={[styles.noResultsText, { color: colors.text }]}>
                  No results found
                </Text>
                <Text style={[styles.noResultsSubtext, { color: colors.textSecondary }]}>
                  Try a different search term or use AI search
                </Text>
              </View>
            ) : (
              filteredTracks.map((track, index) => (
                <TrackItem
                  key={track.id}
                  track={track}
                  index={index}
                  isPlaying={currentTrack?.id === track.id}
                  onPress={() => playTrack(track, filteredTracks)}
                />
              ))
            )}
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
    height: 200,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    fontWeight: '500',
  },
  voiceButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  categoriesContainer: {
    marginTop: 16,
    marginBottom: 8,
  },
  categoriesRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    gap: 6,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingTop: 8,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '600',
  },
  recentList: {
    gap: 8,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 12,
  },
  recentText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  aiSuggestionsContainer: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    gap: 8,
  },
  aiHeaderText: {
    fontSize: 13,
    fontWeight: '700',
  },
  aiSuggestion: {
    padding: 14,
  },
  aiSuggestionText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  noResults: {
    alignItems: 'center',
    paddingTop: 40,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
  },
  noResultsSubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});
