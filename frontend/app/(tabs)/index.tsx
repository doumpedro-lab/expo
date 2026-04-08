import React, { useState, useCallback, useEffect } from 'react';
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
  Platform,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { useAudio } from '../../src/contexts/AudioContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Track } from '../../src/types';
import { DEMO_TRACKS } from '../../src/data/demoTracks';
import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LibraryScreen() {
  const { colors } = useTheme();
  const { playTrack, currentTrack, isPlaying, toggleFavorite } = useAudio();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [activeTab, setActiveTab] = useState<'nidalum' | 'local'>('nidalum');
  const [localTracks, setLocalTracks] = useState<Track[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [menuTrack, setMenuTrack] = useState<Track | null>(null);
  const [hiddenDemoIds, setHiddenDemoIds] = useState<string[]>([]);

  // Load saved local tracks from storage
  useEffect(() => {
    loadLocalTracks();
    loadHiddenDemos();
  }, []);

  const loadHiddenDemos = async () => {
    try {
      const stored = await AsyncStorage.getItem('hiddenDemoIds');
      if (stored) setHiddenDemoIds(JSON.parse(stored));
    } catch (e) {}
  };

  const deleteTrack = (track: Track) => {
    Alert.alert(
      'Supprimer',
      `Supprimer "${track.title}" de la bibliotheque ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            if (track.is_local) {
              removeLocalTrack(track.id);
            } else {
              const updated = [...hiddenDemoIds, track.id];
              setHiddenDemoIds(updated);
              await AsyncStorage.setItem('hiddenDemoIds', JSON.stringify(updated));
            }
            setMenuTrack(null);
          },
        },
      ]
    );
  };

  const loadLocalTracks = async () => {
    try {
      const saved = await AsyncStorage.getItem('nidalum_local_tracks');
      if (saved) setLocalTracks(JSON.parse(saved));
    } catch (e) {
      console.error('Failed to load local tracks:', e);
    }
  };

  const saveLocalTracks = async (tracks: Track[]) => {
    try {
      await AsyncStorage.setItem('nidalum_local_tracks', JSON.stringify(tracks));
    } catch (e) {
      console.error('Failed to save local tracks:', e);
    }
  };

  const handleBrowseFiles = async () => {
    try {
      setScanning(true);
      const result = await DocumentPicker.getDocumentAsync({
        type: ['audio/*'],
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newTracks: Track[] = result.assets.map((asset, idx) => {
          // Extract title from filename
          const fileName = asset.name || 'Unknown';
          const title = fileName.replace(/\.[^/.]+$/, '');
          const ext = fileName.split('.').pop()?.toLowerCase() || 'mp3';

          return {
            id: `local_${Date.now()}_${idx}`,
            title: title,
            artist: 'Fichier Local',
            album: 'Ma Musique',
            duration: 0,
            uri: asset.uri,
            file_type: ext,
            file_size: asset.size || 0,
            is_local: true,
            genre: 'Local',
            mood: 'chill',
          };
        });

        const merged = [...localTracks, ...newTracks];
        setLocalTracks(merged);
        await saveLocalTracks(merged);
        setActiveTab('local');
        Alert.alert(
          'Fichiers importes',
          `${newTracks.length} fichier${newTracks.length > 1 ? 's' : ''} ajoute${newTracks.length > 1 ? 's' : ''} a votre bibliotheque`
        );
      }
    } catch (error) {
      console.error('Error picking files:', error);
      Alert.alert('Erreur', "Impossible d'acceder aux fichiers");
    }
    setScanning(false);
  };

  const removeLocalTrack = (trackId: string) => {
    const updated = localTracks.filter(t => t.id !== trackId);
    setLocalTracks(updated);
    saveLocalTracks(updated);
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadLocalTracks();
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const FILTERS = [
    { id: 'all', label: 'Tout' },
    { id: 'Synthwave', label: 'Synthwave' },
    { id: 'Electronic', label: 'Electronic' },
    { id: 'Ambient', label: 'Ambient' },
    { id: 'Chillwave', label: 'Chillwave' },
    { id: 'Drum & Bass', label: 'Drum & Bass' },
  ];

  const currentTracks = activeTab === 'nidalum' ? DEMO_TRACKS.filter(t => !hiddenDemoIds.includes(t.id)) : localTracks;
  const allTracks = [...DEMO_TRACKS.filter(t => !hiddenDemoIds.includes(t.id)), ...localTracks];

  const filteredTracks = currentTracks.filter((t) => {
    const matchesSearch = !searchQuery ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.album || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.genre || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'all' || t.genre === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const handlePlay = (track: Track) => {
    playTrack(track, allTracks);
  };

  const fmtDuration = (s: number) => {
    if (!s || s <= 0) return '--:--';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const renderTrack = ({ item }: { item: Track }) => {
    const isActive = currentTrack?.id === item.id;
    const isLocal = item.is_local;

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
            <View style={[styles.trackArtFallback, { backgroundColor: isLocal ? NIDALUM_COLORS.primary + '20' : NIDALUM_COLORS.secondary + '20' }]}>
              <Ionicons name="musical-note" size={22} color={isLocal ? NIDALUM_COLORS.primary : NIDALUM_COLORS.secondary} />
            </View>
          )}
          {isActive && (
            <View style={styles.playingOverlay}>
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
            {item.artist} {item.album ? `• ${item.album}` : ''}
          </Text>
          <View style={styles.trackMeta}>
            {isLocal && (
              <View style={[styles.localBadge, { backgroundColor: NIDALUM_COLORS.primary + '20' }]}>
                <Text style={[styles.localBadgeText, { color: NIDALUM_COLORS.primary }]}>LOCAL</Text>
              </View>
            )}
            {item.genre && !isLocal && (
              <View style={[styles.genrePill, { backgroundColor: (isActive ? colors.primary : NIDALUM_COLORS.secondary) + '20' }]}>
                <Text style={[styles.genreText, { color: isActive ? colors.primary : NIDALUM_COLORS.secondary }]}>
                  {item.genre}
                </Text>
              </View>
            )}
            {item.file_type && isLocal && (
              <View style={[styles.genrePill, { backgroundColor: NIDALUM_COLORS.secondary + '20' }]}>
                <Text style={[styles.genreText, { color: NIDALUM_COLORS.secondary }]}>
                  {(item.file_type || '').toUpperCase()}
                </Text>
              </View>
            )}
            <Text style={[styles.trackDuration, { color: colors.textSecondary }]}>
              {fmtDuration(item.duration)}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.moreBtn} onPress={() => setMenuTrack(item)}>
          <Ionicons name="ellipsis-vertical" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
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
        <TouchableOpacity
          style={styles.settingsGear}
          onPress={() => router.push('/settings')}
        >
          <Ionicons name="settings-outline" size={22} color={colors.textSecondary} />
        </TouchableOpacity>
        <View style={[styles.headerIcon, { backgroundColor: colors.primary + '20' }]}>
          <Ionicons name="library" size={28} color={colors.primary} />
        </View>
        <Text style={[styles.brandName, { color: colors.primary }]}>NIDALUM</Text>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Bibliotheque</Text>
        <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
          {DEMO_TRACKS.filter(t => !hiddenDemoIds.includes(t.id)).length + localTracks.length} titres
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

      {/* Tab Selector: NIDALUM / LOCAL */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'nidalum' && { backgroundColor: colors.primary }]}
          onPress={() => setActiveTab('nidalum')}
        >
          <Ionicons name="musical-notes" size={16} color={activeTab === 'nidalum' ? NIDALUM_COLORS.background : colors.textSecondary} />
          <Text style={[styles.tabText, { color: activeTab === 'nidalum' ? NIDALUM_COLORS.background : colors.text }]}>
            NIDALUM ({DEMO_TRACKS.filter(t => !hiddenDemoIds.includes(t.id)).length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'local' && { backgroundColor: NIDALUM_COLORS.secondary }]}
          onPress={() => setActiveTab('local')}
        >
          <Ionicons name="folder" size={16} color={activeTab === 'local' ? NIDALUM_COLORS.background : colors.textSecondary} />
          <Text style={[styles.tabText, { color: activeTab === 'local' ? NIDALUM_COLORS.background : colors.text }]}>
            LOCAL ({localTracks.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Genre Filters (only for NIDALUM tab) */}
      {activeTab === 'nidalum' && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow} decelerationRate="fast">
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.id}
              style={[styles.filterPill, { backgroundColor: activeFilter === f.id ? colors.primary : NIDALUM_COLORS.surface, borderColor: activeFilter === f.id ? colors.primary : NIDALUM_COLORS.border }]}
              onPress={() => setActiveFilter(f.id)}
            >
              <Text style={[styles.filterText, { color: activeFilter === f.id ? NIDALUM_COLORS.background : colors.text }]}>{f.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Browse Files Button (LOCAL tab) */}
      {activeTab === 'local' && (
        <View style={styles.browseSection}>
          <TouchableOpacity
            style={[styles.browseBtn, { backgroundColor: NIDALUM_COLORS.primary }]}
            onPress={handleBrowseFiles}
            disabled={scanning}
          >
            <Ionicons name="folder-open" size={20} color={NIDALUM_COLORS.background} />
            <Text style={styles.browseBtnText}>
              {scanning ? 'Scan en cours...' : 'Parcourir mes fichiers'}
            </Text>
          </TouchableOpacity>
          <Text style={[styles.browseHint, { color: colors.textSecondary }]}>
            MP3, FLAC, WAV, M4A, OGG, AAC
          </Text>
        </View>
      )}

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
            <Ionicons name={activeTab === 'local' ? 'folder-open' : 'search'} size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.text }]}>
              {activeTab === 'local' ? 'Aucun fichier local' : 'Aucun resultat'}
            </Text>
            <Text style={[styles.emptySubText, { color: colors.textSecondary }]}>
              {activeTab === 'local' ? 'Appuyez sur "Parcourir mes fichiers" pour ajouter de la musique' : 'Essayez un autre terme de recherche'}
            </Text>
            {activeTab === 'local' && (
              <TouchableOpacity
                style={[styles.emptyBrowseBtn, { backgroundColor: NIDALUM_COLORS.primary }]}
                onPress={handleBrowseFiles}
              >
                <Ionicons name="add" size={18} color={NIDALUM_COLORS.background} />
                <Text style={styles.emptyBrowseBtnText}>Ajouter des fichiers</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      {/* Track Menu Modal */}
      {menuTrack && (
        <Modal
          transparent
          animationType="fade"
          visible={!!menuTrack}
          onRequestClose={() => setMenuTrack(null)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setMenuTrack(null)}
          >
            <View style={[styles.menuSheet, { backgroundColor: NIDALUM_COLORS.surface }]}>
              <Text style={[styles.menuTitle, { color: colors.text }]} numberOfLines={1}>
                {menuTrack.title}
              </Text>
              <Text style={[styles.menuSub, { color: colors.textSecondary }]}>
                {menuTrack.artist}
              </Text>

              <TouchableOpacity style={styles.menuItem} onPress={() => { handlePlay(menuTrack); setMenuTrack(null); }}>
                <Ionicons name="play-circle" size={22} color={colors.primary} />
                <Text style={[styles.menuItemText, { color: colors.text }]}>Lire</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={() => { toggleFavorite(menuTrack.id); setMenuTrack(null); }}>
                <Ionicons name={menuTrack.is_favorite ? 'heart' : 'heart-outline'} size={22} color={NIDALUM_COLORS.secondary} />
                <Text style={[styles.menuItemText, { color: colors.text }]}>
                  {menuTrack.is_favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={() => deleteTrack(menuTrack)}>
                <Ionicons name="trash" size={22} color="#FF4444" />
                <Text style={[styles.menuItemText, { color: '#FF4444' }]}>Supprimer</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.menuCancelBtn, { backgroundColor: NIDALUM_COLORS.border }]} onPress={() => setMenuTrack(null)}>
                <Text style={[styles.menuCancelText, { color: colors.text }]}>Annuler</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 350 },

  header: { alignItems: 'center', paddingTop: 16, paddingBottom: 12 },
  settingsGear: { position: 'absolute', top: 16, right: 20, padding: 8, zIndex: 10 },
  headerIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  brandName: { fontSize: 14, fontWeight: '900', letterSpacing: 4, marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  headerSub: { fontSize: 13, marginTop: 4 },

  searchSection: { paddingHorizontal: 20, marginBottom: 10 },
  searchBar: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  searchInput: { flex: 1, fontSize: 14 },

  tabRow: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 10, gap: 8 },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 10, borderRadius: 14, gap: 6,
    backgroundColor: NIDALUM_COLORS.surface,
  },
  tabText: { fontSize: 12, fontWeight: '800' },

  filterRow: { paddingHorizontal: 20, gap: 8, marginBottom: 10, paddingBottom: 4 },
  filterPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 12, fontWeight: '700' },

  browseSection: { paddingHorizontal: 20, marginBottom: 16, marginTop: 4 },
  browseBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, borderRadius: 16, gap: 10,
  },
  browseBtnText: { fontSize: 15, fontWeight: '800', color: NIDALUM_COLORS.background },
  browseHint: { fontSize: 11, textAlign: 'center', marginTop: 6 },

  listContent: { paddingHorizontal: 20, paddingBottom: 140 },

  trackCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, padding: 14, marginBottom: 10, gap: 12,
  },
  trackArt: { width: 56, height: 56, borderRadius: 12, overflow: 'hidden', position: 'relative' },
  trackArtImage: { width: 56, height: 56 },
  trackArtFallback: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  playingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center', justifyContent: 'center', borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  trackInfo: { flex: 1 },
  trackTitle: { fontSize: 15, fontWeight: '700' },
  trackArtist: { fontSize: 12, marginTop: 2 },
  trackMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  localBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  localBadgeText: { fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  genrePill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  genreText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  trackDuration: { fontSize: 11 },
  removeBtn: { padding: 8 },
  moreBtn: { padding: 8 },

  emptyState: { alignItems: 'center', paddingTop: 60, gap: 8, paddingHorizontal: 32 },
  emptyText: { fontSize: 18, fontWeight: '700' },
  emptySubText: { fontSize: 13, textAlign: 'center', lineHeight: 18 },
  emptyBrowseBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 20, paddingVertical: 12, borderRadius: 20, marginTop: 16,
  },
  emptyBrowseBtnText: { fontSize: 14, fontWeight: '700', color: NIDALUM_COLORS.background },

  /* Track menu modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  menuSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  menuSub: {
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: NIDALUM_COLORS.border,
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: '600',
  },
  menuCancelBtn: {
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 16,
  },
  menuCancelText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
