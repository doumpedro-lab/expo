import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, NIDALUM_COLORS } from '../contexts/ThemeContext';
import { Track } from '../types';

interface TrackItemProps {
  track: Track;
  index: number;
  isPlaying: boolean;
  onPress: () => void;
}

export default function TrackItem({ track, index, isPlaying, onPress }: TrackItemProps) {
  const { colors } = useTheme();

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: isPlaying ? colors.primary + '15' : 'transparent',
          borderColor: isPlaying ? colors.primary + '30' : 'transparent',
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Artwork / Index */}
      <View style={[styles.artwork, { backgroundColor: NIDALUM_COLORS.surface }]}>
        {track.artwork ? (
          <Image source={{ uri: track.artwork }} style={styles.artworkImage} />
        ) : (
          <Ionicons
            name={isPlaying ? 'radio' : 'disc'}
            size={22}
            color={isPlaying ? colors.primary : NIDALUM_COLORS.textSecondary}
          />
        )}
        {isPlaying && (
          <View style={[
            styles.playingIndicator, 
            { 
              backgroundColor: colors.primary,
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.8,
              shadowRadius: 6,
              elevation: 6,
            }
          ]}>
            <Ionicons name="volume-high" size={10} color={NIDALUM_COLORS.background} />
          </View>
        )}
      </View>

      {/* Track Info */}
      <View style={styles.info}>
        <Text
          style={[
            styles.title,
            { color: isPlaying ? colors.primary : colors.text },
          ]}
          numberOfLines={1}
        >
          {track.title}
        </Text>
        <Text style={[styles.artist, { color: colors.textSecondary }]} numberOfLines={1}>
          {track.artist}
          {track.album && ` • ${track.album}`}
        </Text>
        {/* AI Mood Badge */}
        {track.mood && (
          <View style={styles.moodContainer}>
            <View style={[styles.moodBadge, { backgroundColor: NIDALUM_COLORS.secondary + '20' }]}>
              <Text style={[styles.moodText, { color: NIDALUM_COLORS.secondary }]}>
                {track.mood}
              </Text>
            </View>
            {track.tempo && (
              <Text style={[styles.tempoText, { color: colors.textSecondary }]}>
                {track.tempo} BPM
              </Text>
            )}
          </View>
        )}
      </View>

      {/* Duration & Actions */}
      <View style={styles.right}>
        <Text style={[styles.duration, { color: colors.textSecondary }]}>
          {formatDuration(track.duration)}
        </Text>
        {track.is_favorite && (
          <Ionicons 
            name="heart" 
            size={14} 
            color={colors.primary} 
            style={styles.favoriteIcon} 
          />
        )}
      </View>

      {/* More Options */}
      <TouchableOpacity style={styles.moreButton}>
        <Ionicons name="ellipsis-vertical" size={18} color={colors.textSecondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 6,
    borderWidth: 1,
  },
  artwork: {
    width: 52,
    height: 52,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  artworkImage: {
    width: '100%',
    height: '100%',
  },
  playingIndicator: {
    position: 'absolute',
    bottom: 3,
    right: 3,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  artist: {
    fontSize: 12,
    marginTop: 3,
    fontWeight: '500',
  },
  moodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  moodBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  moodText: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tempoText: {
    fontSize: 10,
    fontWeight: '600',
  },
  right: {
    alignItems: 'flex-end',
  },
  duration: {
    fontSize: 12,
    fontWeight: '600',
  },
  favoriteIcon: {
    marginTop: 4,
  },
  moreButton: {
    padding: 8,
    marginLeft: 4,
  },
});
