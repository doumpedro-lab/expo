import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  FlatList,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { useAudio } from '../../src/contexts/AudioContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Track } from '../../src/types';

// 12 demo tracks with real Unsplash artwork
const DEMO_TRACKS: Track[] = [
  {
    id: 'demo_1', title: 'Neon Dreams', artist: 'Synthwave Collective',
    album: 'Midnight City', duration: 247, uri: '',
    artwork: 'https://images.unsplash.com/photo-1614149162883-504ce4d13909?w=300&h=300&fit=crop',
    genre: 'Synthwave', mood: 'energetic', energy: 85, tempo: 118,
  },
  {
    id: 'demo_2', title: 'Digital Rain', artist: 'Cyber Protocol',
    album: 'Matrix OST', duration: 312, uri: '',
    artwork: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=300&h=300&fit=crop',
    genre: 'Electronic', mood: 'focus', energy: 70, tempo: 128,
  },
  {
    id: 'demo_3', title: 'Stellar Voyage', artist: 'Cosmos Audio',
    album: 'Deep Space', duration: 424, uri: '',
    artwork: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=300&h=300&fit=crop',
    genre: 'Space Ambient', mood: 'relaxed', energy: 25, tempo: 72,
  },
  {
    id: 'demo_4', title: 'Bass Reactor', artist: 'SubFreq',
    album: 'Drop Zone', duration: 198, uri: '',
    artwork: 'https://images.unsplash.com/photo-1571974599782-87624638275e?w=300&h=300&fit=crop',
    genre: 'Drum & Bass', mood: 'energetic', energy: 95, tempo: 174,
  },
  {
    id: 'demo_5', title: 'Sunset Memories', artist: 'ChillMaster',
    album: 'Golden Hour', duration: 285, uri: '',
    artwork: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=300&h=300&fit=crop',
    genre: 'Chillwave', mood: 'nostalgic', energy: 40, tempo: 92,
  },
  {
    id: 'demo_6', title: 'Pulse Width', artist: 'Analog Dreams',
    album: 'Modular', duration: 334, uri: '',
    artwork: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&h=300&fit=crop',
    genre: 'Electronic', mood: 'focus', energy: 65, tempo: 120,
  },
  {
    id: 'demo_7', title: 'Northern Lights', artist: 'Aurora Borealis',
    album: 'Arctic Glow', duration: 456, uri: '',
    artwork: 'https://images.unsplash.com/photo-1483086431886-3590a88317fe?w=300&h=300&fit=crop',
    genre: 'Ambient', mood: 'chill', energy: 20, tempo: 68,
  },
  {
    id: 'demo_8', title: 'Chrome Future', artist: 'RetroWave',
    album: 'Year 2099', duration: 265, uri: '',
    artwork: 'https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=300&h=300&fit=crop',
    genre: 'Synthwave', mood: 'energetic', energy: 80, tempo: 126,
  },
  {
    id: 'demo_9', title: 'Ocean Floor', artist: 'Deep Blue',
    album: 'Abyss', duration: 378, uri: '',
    artwork: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&h=300&fit=crop',
    genre: 'Ambient', mood: 'relaxed', energy: 15, tempo: 60,
  },
  {
    id: 'demo_10', title: 'Voltage', artist: 'ElectroPulse',
    album: 'High Tension', duration: 210, uri: '',
    artwork: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
    genre: 'Electronic', mood: 'energetic', energy: 90, tempo: 140,
  },
  {
    id: 'demo_11', title: 'Moonlit Walk', artist: 'NightOwl',
    album: 'After Dark', duration: 302, uri: '',
    artwork: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&h=300&fit=crop',
    genre: 'Chillwave', mood: 'chill', energy: 35, tempo: 88,
  },
  {
    id: 'demo_12', title: 'Gravity Well', artist: 'Dark Matter',
    album: 'Event Horizon', duration: 520, uri: '',
    artwork: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=300&h=300&fit=crop',
    genre: 'Space Ambient', mood: 'focus', energy: 30, tempo: 76,
  },
];

export default function LibraryScreen() {
  const { colors } = useTheme();
  const { playTrack, currentTrack, isPlaying, tracks, setTracks } = useAudio();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  // Always show demo tracks
  const allTracks = DEMO_TRACKS;

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const FILTERS = [
    { id: 'all', label: 'Tout' },
    { id: 'Synthwave', label: 'Synthwave' },
    { id: 'Electronic', label: 'Electronic' },
    { id: 'Ambient', label: 'Ambient' },
    { id: 'Chillwave', label: 'Chillwave' },
    { id: 'Drum & Bass', label: 'Drum & Bass' },
  ];

  const filteredTracks = allTracks.filter((t) => {
    const matchesSearch = !searchQuery ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.artist.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'all' || t.genre === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const handlePlay = (track: Track) => {
    playTrack(track, allTracks);
  };

  const fmtDuration = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const renderTrack = ({ item }: { item: Track }) => {
    const isActive = currentTrack?.id === item.id;

    return (
      <TouchableOpacity
        style={[styles.trackCard, { backgroundColor: isActive ? colors.primary + '15' : NIDALUM_COLORS.surface }]}
        onPress={() => handlePlay(item)}
        activeOpacity={0.7}
      >
        {/* Album Art */}
        <View style={styles.trackArt}>
          {item.artwork ? (
            <Image source={{ uri: item.artwork }} style={styles.trackArtImage} />
          ) : (
            <View style={[styles.trackArtFallback, { backgroundColor: colors.primary + '20' }]}>
              <Ionicons name="musical-note" size={22} color={colors.primary} />
            </View>
          )}
          {isActive && (
            <View style={[styles.playingOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
              <Ionicons name={isPlaying ? 'pause' : 'play'} size={18} color={colors.primary} />
            </View>
          )}
        </View>

        {/* Info */}
        <View style={styles.trackInfo}>
          <Text style={[styles.trackTitle, { color: isActive ? colors.primary : colors.text }]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.trackArtist, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.artist} • {item.album}
          </Text>
          <View style={styles.trackMeta}>
            {item.genre && (
              <View style={[styles.genrePill, { backgroundColor: (isActive ? colors.primary : NIDALUM_COLORS.secondary) + '20' }]}>
                <Text style={[styles.genreText, { color: isActive ? colors.primary : NIDALUM_COLORS.secondary }]}>
                  {item.genre}
                </Text>
              </View>
            )}
            <Text style={[styles.trackDuration, { color: colors.textSecondary }]}>
              {fmtDuration(item.duration)}
            </Text>
          </View>
        </View>

        <Ionicons name="ellipsis-vertical" size={18} color={colors.textSecondary} />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      <LinearGradient
        colors={[colors.primary + '25', NIDALUM_COLORS.secondary + '08', 'transparent']}
        style={styles.gradient}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.headerIcon, { backgroundColor: colors.primary + '20' }]}>
          <Ionicons name="library" size={28} color={colors.primary} />
        </View>
        <Text style={[styles.brandName, { color: colors.primary }]}>NIDALUM</Text>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Bibliothèque</Text>
        <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
          {allTracks.length} titres
        </Text>
      </View>

      {/* Search */}
      <View style={styles.searchSection}>
        <View style={[styles.searchBar, { backgroundColor: NIDALUM_COLORS.surface }]}>
          <Ionicons name="search" size={18} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Rechercher un titre, artiste..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        decelerationRate="fast"
      >
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.id}
            style={[
              styles.filterPill,
              {
                backgroundColor: activeFilter === f.id ? colors.primary : NIDALUM_COLORS.surface,
                borderColor: activeFilter === f.id ? colors.primary : NIDALUM_COLORS.border,
              },
            ]}
            onPress={() => setActiveFilter(f.id)}
          >
            <Text
              style={[
                styles.filterText,
                { color: activeFilter === f.id ? NIDALUM_COLORS.background : colors.text },
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Track List */}
      <FlatList
        data={filteredTracks}
        renderItem={renderTrack}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        decelerationRate="normal"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="search" size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Aucun résultat</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 350 },

  header: { alignItems: 'center', paddingTop: 16, paddingBottom: 16 },
  headerIcon: {
    width: 56, height: 56, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  brandName: { fontSize: 14, fontWeight: '900', letterSpacing: 4, marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  headerSub: { fontSize: 13, marginTop: 4 },

  searchSection: { paddingHorizontal: 20, marginBottom: 12 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, gap: 10,
  },
  searchInput: { flex: 1, fontSize: 14 },

  filterRow: { paddingHorizontal: 20, gap: 8, marginBottom: 12, paddingBottom: 4 },
  filterPill: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1,
  },
  filterText: { fontSize: 12, fontWeight: '700' },

  listContent: { paddingHorizontal: 20, paddingBottom: 140 },

  trackCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, padding: 12, marginBottom: 8, gap: 12,
  },
  trackArt: { width: 56, height: 56, borderRadius: 12, overflow: 'hidden', position: 'relative' },
  trackArtImage: { width: 56, height: 56 },
  trackArtFallback: {
    width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: 12,
  },
  playingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center', justifyContent: 'center', borderRadius: 12,
  },
  trackInfo: { flex: 1 },
  trackTitle: { fontSize: 15, fontWeight: '700' },
  trackArtist: { fontSize: 12, marginTop: 2 },
  trackMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  genrePill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  genreText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  trackDuration: { fontSize: 11 },

  emptyState: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontWeight: '600' },
});
