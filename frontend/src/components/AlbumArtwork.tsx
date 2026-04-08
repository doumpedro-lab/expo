import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NIDALUM_COLORS } from '../contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

interface AlbumArtworkProps {
  size: number;
  title?: string;
  artist?: string;
  genre?: string;
  mood?: string;
  primaryColor?: string;
}

const GENRE_PALETTES: Record<string, string[]> = {
  'Synthwave':    ['#FF006E', '#8338EC', '#3A86FF', '#00FFAA'],
  'Electronic':   ['#0D1B2A', '#1B263B', '#415A77', '#00FFAA'],
  'Ambient':      ['#0B132B', '#1C2541', '#3A506B', '#5BC0BE'],
  'Drum & Bass':  ['#FF0000', '#FF4D00', '#FF9500', '#FFD500'],
  'Space Ambient':['#0A0A2E', '#16163A', '#1F1F5A', '#6C63FF'],
  'Chillwave':    ['#2D00F7', '#6A00F4', '#8900F2', '#A100F2'],
  'default':      ['#0A0A2E', '#1A0A3E', '#00FFAA20', '#FF00FF30'],
};

const MOOD_ICONS: Record<string, string> = {
  'energetic': 'flash',
  'chill':     'leaf',
  'relaxed':   'water',
  'nostalgic': 'moon',
  'happy':     'sunny',
  'focus':     'eye',
};

export default function AlbumArtwork({ size, title, artist, genre, mood, primaryColor = NIDALUM_COLORS.primary }: AlbumArtworkProps) {
  const palette = GENRE_PALETTES[genre || 'default'] || GENRE_PALETTES['default'];
  const moodIcon = MOOD_ICONS[mood || ''] || 'musical-notes';

  // Generate deterministic "art" based on title
  const seed = (title || 'N').charCodeAt(0) + (artist || 'I').charCodeAt(0);
  const angle = (seed % 4) * 90;
  const circleCount = 3 + (seed % 3);

  const innerSize = size * 0.85;
  const circles = Array.from({ length: circleCount }, (_, i) => ({
    size: size * (0.25 + (i * 0.12)),
    x: (seed * (i + 1) * 7) % 60 + 10,
    y: (seed * (i + 2) * 11) % 50 + 15,
    opacity: 0.12 + (i * 0.06),
    color: i % 2 === 0 ? primaryColor : NIDALUM_COLORS.secondary,
  }));

  const initials = (title || 'N').substring(0, 2).toUpperCase();

  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size * 0.08 }]}>
      {/* Base gradient */}
      <LinearGradient
        colors={[palette[0], palette[1], palette[2] || palette[1]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, { borderRadius: size * 0.08 }]}
      />

      {/* Geometric circles */}
      {circles.map((c, i) => (
        <View
          key={i}
          style={[
            styles.circle,
            {
              width: c.size,
              height: c.size,
              borderRadius: c.size / 2,
              backgroundColor: c.color,
              opacity: c.opacity,
              left: `${c.x}%`,
              top: `${c.y}%`,
            },
          ]}
        />
      ))}

      {/* Inner accent gradient overlay */}
      <LinearGradient
        colors={['transparent', palette[3] || primaryColor + '40']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[styles.overlay, { borderRadius: size * 0.08 }]}
      />

      {/* Diagonal accent line */}
      <View
        style={[
          styles.accentLine,
          {
            backgroundColor: primaryColor,
            width: size * 1.4,
            top: size * 0.45,
            left: -size * 0.2,
            transform: [{ rotate: `${-15 + (seed % 20)}deg` }],
          },
        ]}
      />

      {/* Center content */}
      <View style={styles.centerContent}>
        <View style={[styles.iconRing, { 
          width: size * 0.28, 
          height: size * 0.28, 
          borderRadius: size * 0.14,
          borderColor: primaryColor + '60',
        }]}>
          <Ionicons name={moodIcon as any} size={size * 0.1} color={primaryColor} />
        </View>
        <Text
          style={[styles.initials, { fontSize: size * 0.12, color: '#FFFFFF' }]}
          numberOfLines={1}
        >
          {initials}
        </Text>
      </View>

      {/* Bottom info bar */}
      <View style={[styles.bottomBar, { borderBottomLeftRadius: size * 0.08, borderBottomRightRadius: size * 0.08 }]}>
        <View style={styles.bottomContent}>
          {genre && (
            <View style={[styles.genrePill, { backgroundColor: primaryColor + '30' }]}>
              <Text style={[styles.genreText, { color: primaryColor }]}>{genre.toUpperCase()}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Subtle border */}
      <View style={[styles.border, { borderRadius: size * 0.08, borderColor: primaryColor + '25' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  circle: {
    position: 'absolute',
  },
  accentLine: {
    position: 'absolute',
    height: 2,
    opacity: 0.25,
  },
  centerContent: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconRing: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  initials: {
    fontWeight: '900',
    letterSpacing: 4,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  bottomContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  genrePill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  genreText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  border: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1,
  },
});
