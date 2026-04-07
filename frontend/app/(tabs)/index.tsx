import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';
import { useTheme, NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { useAudio } from '../../src/contexts/AudioContext';
import TrackItem from '../../src/components/TrackItem';
import { LinearGradient } from 'expo-linear-gradient';
import { Track } from '../../src/types';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

export default function LibraryScreen() {
  const { colors } = useTheme();
  const { playTrack, currentTrack, tracks, setTracks, loadLocalTracks } = useAudio();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'favorites' | 'recent'>('all');
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  useEffect(() => {
    requestPermission();
  }, []);

  const requestPermission = async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status === 'granted') {
      setPermissionGranted(true);
      loadLocalTracks();
    } else {
      addDemoTracks();
    }
  };

  const addDemoTracks = () => {
    const demoTracks: Track[] = [
      {
        id: '1',
        title: 'Neon Dreams',
        artist: 'NIDALUM Audio',
        album: 'Cyber Nights',
        duration: 245,
        uri: '',
        genre: 'Synthwave',
        is_favorite: true,
        play_count: 142,
        mood: 'energetic',
        energy: 85,
        tempo: 128,
      },
      {
        id: '2',
        title: 'Midnight Protocol',
        artist: 'Digital Pulse',
        album: 'Neural Network',
        duration: 312,
        uri: '',
        genre: 'Electronic',
        is_favorite: true,
        play_count: 89,
        mood: 'chill',
        energy: 60,
        tempo: 100,
      },
      {
        id: '3',
        title: 'Aurora Borealis',
        artist: 'Ambient Waves',
        album: 'Northern Lights',
        duration: 428,
        uri: '',
        genre: 'Ambient',
        is_favorite: false,
        play_count: 67,
        mood: 'relaxed',
        energy: 30,
        tempo: 70,
      },
      {
        id: '4',
        title: 'Quantum Leap',
        artist: 'Bass Mechanics',
        album: 'Particle Physics',
        duration: 195,
        uri: '',
        genre: 'Drum & Bass',
        is_favorite: true,
        play_count: 234,
        mood: 'energetic',
        energy: 95,
        tempo: 174,
      },
      {
        id: '5',
        title: 'Deep Space Nine',
        artist: 'Stellar Drift',
        album: 'Cosmos',
        duration: 367,
        uri: '',
        genre: 'Space Ambient',
        is_favorite: false,
        play_count: 45,
        mood: 'chill',
        energy: 25,
        tempo: 60,
      },
      {
        id: '6',
        title: 'Binary Sunset',
        artist: 'Circuit Breaker',
        album: 'Digital Horizons',
        duration: 283,
        uri: '',
        genre: 'Chillwave',
        is_favorite: true,
        play_count: 178,
        mood: 'nostalgic',
        energy: 55,
        tempo: 90,
      },
    ];
    setTracks(demoTracks);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (permissionGranted) {
      await loadLocalTracks();
    }
    setRefreshing(false);
  }, [permissionGranted]);

  const filteredTracks = tracks.filter((track) => {
    const matchesSearch =
      track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (track.album && track.album.toLowerCase().includes(searchQuery.toLowerCase()));

    if (filter === 'favorites') return matchesSearch && track.is_favorite;
    if (filter === 'recent') return matchesSearch && (track.play_count || 0) > 0;
    return matchesSearch;
  });

  const sortedTracks = [...filteredTracks].sort((a, b) => {
    if (filter === 'recent') return (b.play_count || 0) - (a.play_count || 0);
    return a.title.localeCompare(b.title);
  });

  const FilterButton = ({ type, label, icon }: { type: typeof filter; label: string; icon: string }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        { 
          backgroundColor: filter === type ? colors.primary : NIDALUM_COLORS.surface,
          borderColor: filter === type ? colors.primary : NIDALUM_COLORS.border,
          shadowColor: filter === type ? colors.primary : 'transparent',
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: filter === type ? 0.5 : 0,
          shadowRadius: 8,
          elevation: filter === type ? 8 : 0,
        },
      ]}
      onPress={() => setFilter(type)}
    >
      <Ionicons
        name={icon as any}
        size={14}
        color={filter === type ? NIDALUM_COLORS.background : colors.textSecondary}
      />
      <Text
        style={[
          styles.filterButtonText,
          { color: filter === type ? NIDALUM_COLORS.background : colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      {/* Header Gradient */}
      <LinearGradient
        colors={[colors.primary + '20', 'transparent']}
        style={styles.headerGradient}
      />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.title, { color: colors.primary }]}>NIDALUM</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {tracks.length} tracks • Hi-Res Ready
          </Text>
        </View>
        <TouchableOpacity 
          style={[styles.settingsButton, { backgroundColor: NIDALUM_COLORS.surface }]}
          onPress={() => router.push('/settings')}
        >
          <Ionicons name="settings-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: NIDALUM_COLORS.surface, borderColor: NIDALUM_COLORS.border }]}>
        <Ionicons name="search" size={20} color={colors.primary} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search tracks, artists, albums..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <FilterButton type="all" label="All" icon="musical-notes" />
        <FilterButton type="favorites" label="Favorites" icon="heart" />
        <FilterButton type="recent" label="Recent" icon="time" />
        <View style={styles.viewToggle}>
          <TouchableOpacity onPress={() => setViewMode('list')}>
            <Ionicons 
              name="list" 
              size={20} 
              color={viewMode === 'list' ? colors.primary : colors.textSecondary} 
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Track List */}
      <ScrollView
        style={styles.trackList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.trackListContent}
      >
        {sortedTracks.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIconContainer, { backgroundColor: NIDALUM_COLORS.surface }]}>
              <Ionicons name="musical-notes-outline" size={48} color={colors.primary} />
            </View>
            <Text style={[styles.emptyText, { color: colors.text }]}>
              {searchQuery ? 'No tracks found' : 'Your library is empty'}
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
              {!permissionGranted && 'Grant media access to see your music'}
            </Text>
          </View>
        ) : (
          sortedTracks.map((track, index) => (
            <TrackItem
              key={track.id}
              track={track}
              index={index}
              isPlaying={currentTrack?.id === track.id}
              onPress={() => playTrack(track, sortedTracks)}
            />
          ))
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
    height: 200,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 4,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
    letterSpacing: 0.5,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    fontWeight: '500',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 10,
    alignItems: 'center',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  viewToggle: {
    marginLeft: 'auto',
  },
  trackList: {
    flex: 1,
  },
  trackListContent: {
    paddingHorizontal: 20,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});
