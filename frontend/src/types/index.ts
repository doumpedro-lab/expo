export interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number;
  uri: string;
  artwork?: string;
  genre?: string;
  year?: number;
  file_type?: string;
  file_size?: number;
  created_at?: string;
  play_count?: number;
  last_played?: string;
  is_favorite?: boolean;
  is_local?: boolean;
  user_id?: string;
  // AI-analyzed fields
  mood?: string;
  energy?: number;      // 0-100
  tempo?: number;       // BPM
  ai_genre?: string;
  has_vocals?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  artwork?: string;
  tracks: string[];
  created_at?: string;
  updated_at?: string;
  is_smart?: boolean;
  user_id?: string;
}

export interface EqualizerPreset {
  id: string;
  name: string;
  bands: number[];  // 32 or 64 bands: -12 to +12 dB
  bass_boost: number;  // 0 to 100
  treble_boost: number; // 0 to 100
  reverb: number;  // 0 to 100
  spatial_3d: number;  // 0 to 100
  stereo_expansion: number; // 0 to 100
  preamp: number; // -12 to +12 dB
  limiter: boolean;
  is_default?: boolean;
  user_id?: string;
}

export interface UserSettings {
  id?: string;
  user_id?: string;
  theme: 'dark' | 'light' | 'custom';
  accent_color: string;
  backgroundAnimation: boolean;
  crossfadeDuration: number;
  gaplessPlayback: boolean;
  equalizer_preset_id?: string;
  volume: number;
  repeatMode: 'off' | 'one' | 'all';
  shuffle: boolean;
  // NIDALUM specific
  cornerRadius: number; // 0-32 dp
  glowIntensity: number; // 0-100
  blurIntensity: number; // 0-100
  aiAutoEQ: boolean;
  aiMoodMatch: boolean;
  visualizerType: 'nebula' | 'milkdrop' | 'spectrum' | 'waveform';
}

export interface AIRecommendationRequest {
  user_id: string;
  mood?: string;
  activity?: string;
  num_tracks?: number;
  prompt?: string; // For semantic search
}

export interface Colors {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  surfaceLight?: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
  success: string;
  glowPrimary?: string;
  glowSecondary?: string;
}

export interface WaveformData {
  peaks: number[];
  duration: number;
}
