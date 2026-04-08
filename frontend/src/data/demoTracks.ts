import { Track } from '../types';

// Use the same base URL as the API service for absolute audio URLs
const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';
const AUDIO_BASE = `${BACKEND_URL}/api/audio`;

export const DEMO_TRACKS: Track[] = [
  {
    id: 'demo_1', title: 'Neon Dreams', artist: 'Synthwave Collective',
    album: 'Midnight City', duration: 10, uri: `${AUDIO_BASE}/track_01.wav`,
    artwork: 'https://images.unsplash.com/photo-1614149162883-504ce4d13909?w=300&h=300&fit=crop',
    genre: 'Synthwave', mood: 'energetic', energy: 85, tempo: 118,
  },
  {
    id: 'demo_2', title: 'Digital Rain', artist: 'Cyber Protocol',
    album: 'Matrix OST', duration: 10, uri: `${AUDIO_BASE}/track_02.wav`,
    artwork: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=300&h=300&fit=crop',
    genre: 'Electronic', mood: 'focus', energy: 70, tempo: 128,
  },
  {
    id: 'demo_3', title: 'Stellar Voyage', artist: 'Cosmos Audio',
    album: 'Deep Space', duration: 10, uri: `${AUDIO_BASE}/track_03.wav`,
    artwork: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=300&h=300&fit=crop',
    genre: 'Space Ambient', mood: 'relaxed', energy: 25, tempo: 72,
  },
  {
    id: 'demo_4', title: 'Bass Reactor', artist: 'SubFreq',
    album: 'Drop Zone', duration: 10, uri: `${AUDIO_BASE}/track_04.wav`,
    artwork: 'https://images.unsplash.com/photo-1571974599782-87624638275e?w=300&h=300&fit=crop',
    genre: 'Drum & Bass', mood: 'energetic', energy: 95, tempo: 174,
  },
  {
    id: 'demo_5', title: 'Sunset Memories', artist: 'ChillMaster',
    album: 'Golden Hour', duration: 10, uri: `${AUDIO_BASE}/track_05.wav`,
    artwork: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=300&h=300&fit=crop',
    genre: 'Chillwave', mood: 'nostalgic', energy: 40, tempo: 92,
  },
  {
    id: 'demo_6', title: 'Pulse Width', artist: 'Analog Dreams',
    album: 'Modular', duration: 10, uri: `${AUDIO_BASE}/track_06.wav`,
    artwork: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&h=300&fit=crop',
    genre: 'Electronic', mood: 'focus', energy: 65, tempo: 120,
  },
  {
    id: 'demo_7', title: 'Northern Lights', artist: 'Aurora Borealis',
    album: 'Arctic Glow', duration: 10, uri: `${AUDIO_BASE}/track_01.wav`,
    artwork: 'https://images.unsplash.com/photo-1483086431886-3590a88317fe?w=300&h=300&fit=crop',
    genre: 'Ambient', mood: 'chill', energy: 20, tempo: 68,
  },
  {
    id: 'demo_8', title: 'Chrome Future', artist: 'RetroWave',
    album: 'Year 2099', duration: 10, uri: `${AUDIO_BASE}/track_02.wav`,
    artwork: 'https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=300&h=300&fit=crop',
    genre: 'Synthwave', mood: 'energetic', energy: 80, tempo: 126,
  },
  {
    id: 'demo_9', title: 'Ocean Floor', artist: 'Deep Blue',
    album: 'Abyss', duration: 10, uri: `${AUDIO_BASE}/track_03.wav`,
    artwork: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&h=300&fit=crop',
    genre: 'Ambient', mood: 'relaxed', energy: 15, tempo: 60,
  },
  {
    id: 'demo_10', title: 'Voltage', artist: 'ElectroPulse',
    album: 'High Tension', duration: 10, uri: `${AUDIO_BASE}/track_04.wav`,
    artwork: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
    genre: 'Electronic', mood: 'energetic', energy: 90, tempo: 140,
  },
  {
    id: 'demo_11', title: 'Moonlit Walk', artist: 'NightOwl',
    album: 'After Dark', duration: 10, uri: `${AUDIO_BASE}/track_05.wav`,
    artwork: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&h=300&fit=crop',
    genre: 'Chillwave', mood: 'chill', energy: 35, tempo: 88,
  },
  {
    id: 'demo_12', title: 'Gravity Well', artist: 'Dark Matter',
    album: 'Event Horizon', duration: 10, uri: `${AUDIO_BASE}/track_06.wav`,
    artwork: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=300&h=300&fit=crop',
    genre: 'Space Ambient', mood: 'focus', energy: 30, tempo: 76,
  },
];
