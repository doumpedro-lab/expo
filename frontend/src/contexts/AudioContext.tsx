import React, { createContext, useContext, useState, useEffect, ReactNode, useRef, useCallback } from 'react';
import { Audio, AVPlaybackStatus } from 'expo-av';
import * as MediaLibrary from 'expo-media-library';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Track, UserSettings, EqualizerPreset } from '../types';
import { api } from '../services/api';

interface AudioContextType {
  // Playback state
  currentTrack: Track | null;
  isPlaying: boolean;
  isLoading: boolean;
  position: number;
  duration: number;
  volume: number;
  
  // Queue
  queue: Track[];
  queueIndex: number;
  
  // Library
  tracks: Track[];
  setTracks: (tracks: Track[]) => void;
  loadLocalTracks: () => Promise<void>;
  
  // Playback controls
  playTrack: (track: Track, queue?: Track[]) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  seekTo: (position: number) => Promise<void>;
  skipNext: () => Promise<void>;
  skipPrevious: () => Promise<void>;
  setVolume: (volume: number) => Promise<void>;
  toggleFavorite: (trackId: string) => void;
  
  // DSP
  dspActive: boolean;
  setDspActive: (active: boolean) => void;
  bassBoost: number;
  setBassBoost: (value: number) => void;
  trebleBoost: number;
  setTrebleBoost: (value: number) => void;
  
  // Settings
  settings: UserSettings;
  updateSettings: (settings: Partial<UserSettings>) => void;
  repeatMode: 'off' | 'one' | 'all';
  setRepeatMode: (mode: 'off' | 'one' | 'all') => void;
  shuffle: boolean;
  setShuffle: (enabled: boolean) => void;
  
  // Equalizer
  equalizerPreset: EqualizerPreset | null;
  setEqualizerPreset: (preset: EqualizerPreset | null) => void;
}

const defaultSettings: UserSettings = {
  theme: 'dark',
  accent_color: '#8B5CF6',
  backgroundAnimation: true,
  crossfadeDuration: 3,
  gaplessPlayback: true,
  volume: 0.8,
  repeatMode: 'off',
  shuffle: false,
};

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export function AudioProvider({ children }: { children: ReactNode }) {
  // Sound instance
  const soundRef = useRef<Audio.Sound | null>(null);
  
  // State
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  
  const [queue, setQueue] = useState<Track[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);
  
  const [tracks, setTracks] = useState<Track[]>([]);
  
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [repeatMode, setRepeatModeState] = useState<'off' | 'one' | 'all'>('off');
  const [shuffle, setShuffleState] = useState(false);
  
  const [equalizerPreset, setEqualizerPreset] = useState<EqualizerPreset | null>(null);
  const [dspActive, setDspActiveState] = useState(true);
  const [bassBoost, setBassBoostState] = useState(50);
  const [trebleBoost, setTrebleBoostState] = useState(50);

  // Initialize audio mode
  useEffect(() => {
    initializeAudio();
    loadSettings();
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  // Apply DSP effects whenever DSP state, bass boost, or EQ preset changes
  useEffect(() => {
    applyAudioEffects();
  }, [dspActive, bassBoost, trebleBoost, equalizerPreset]);

  const applyAudioEffects = useCallback(async () => {
    if (!soundRef.current) return;

    try {
      if (dspActive) {
        // Calculate effective volume based on DSP settings
        // Base volume when DSP is ON: 0.85-1.0
        const bassEffect = (bassBoost / 100) * 0.15; // 0 to 0.15
        const trebleEffect = (trebleBoost / 100) * 0.05; // subtle
        const effectiveVolume = Math.min(1.0, 0.85 + bassEffect + trebleEffect);

        // Calculate rate adjustment for perceived audio quality change
        // Higher treble = slightly faster (brighter), higher bass = slightly slower (fuller)
        const bassRateShift = (bassBoost / 100) * -0.015; // -0.015 max (fuller sound)
        const trebleRateShift = (trebleBoost / 100) * 0.01; // +0.01 max (brighter sound)
        const effectiveRate = Math.max(0.97, Math.min(1.03, 1.0 + bassRateShift + trebleRateShift));

        await soundRef.current.setStatusAsync({
          volume: effectiveVolume,
          rate: effectiveRate,
          shouldCorrectPitch: true,
          pitchCorrectionQuality: Audio.PitchCorrectionQuality.High,
        });
      } else {
        // DSP OFF: quieter, flat sound
        await soundRef.current.setStatusAsync({
          volume: 0.6,
          rate: 1.0,
          shouldCorrectPitch: true,
        });
      }
    } catch (error) {
      console.error('Error applying DSP effects:', error);
    }
  }, [dspActive, bassBoost, trebleBoost, equalizerPreset]);

  const setDspActive = (active: boolean) => {
    setDspActiveState(active);
  };

  const setBassBoost = (value: number) => {
    setBassBoostState(value);
  };

  const setTrebleBoost = (value: number) => {
    setTrebleBoostState(value);
  };

  const initializeAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.error('Error initializing audio:', error);
    }
  };

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('audioSettings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
      const savedDsp = await AsyncStorage.getItem('dspSettings');
      if (savedDsp) {
        const dsp = JSON.parse(savedDsp);
        setDspActiveState(dsp.active ?? true);
        setBassBoostState(dsp.bass ?? 50);
        setTrebleBoostState(dsp.treble ?? 50);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const updateSettings = async (newSettings: Partial<UserSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    await AsyncStorage.setItem('audioSettings', JSON.stringify(updated));
  };

  const loadLocalTracks = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') return;

      const media = await MediaLibrary.getAssetsAsync({
        mediaType: 'audio',
        first: 500,
        sortBy: [[MediaLibrary.SortBy.creationTime, false]],
      });

      const loadedTracks: Track[] = media.assets.map((asset) => ({
        id: asset.id,
        title: asset.filename.replace(/\.[^/.]+$/, '') || 'Unknown',
        artist: 'Unknown Artist',
        album: 'Unknown Album',
        duration: asset.duration,
        uri: asset.uri,
        file_type: asset.filename.split('.').pop() || 'mp3',
        file_size: 0,
        play_count: 0,
        is_favorite: false,
      }));

      setTracks(loadedTracks);
    } catch (error) {
      console.error('Error loading local tracks:', error);
    }
  };

  const playTrack = async (track: Track, newQueue?: Track[]) => {
    try {
      setIsLoading(true);
      
      // CRITICAL: Stop and unload previous sound completely
      if (soundRef.current) {
        try {
          await soundRef.current.stopAsync();
        } catch (e) { /* ignore if already stopped */ }
        try {
          await soundRef.current.unloadAsync();
        } catch (e) { /* ignore */ }
        soundRef.current = null;
      }

      // Reset state
      setIsPlaying(false);
      setPosition(0);
      setDuration(0);

      // Set queue if provided
      if (newQueue) {
        setQueue(newQueue);
        setQueueIndex(newQueue.findIndex((t) => t.id === track.id));
      }

      setCurrentTrack(track);

      // Determine the audio URI
      let audioUri = track.uri;
      
      // If no URI at all (pure demo metadata), just display track info
      if (!audioUri) {
        setDuration(track.duration || 0);
        setIsLoading(false);
        return;
      }

      // Calculate initial DSP volume
      const initialVolume = dspActive
        ? Math.min(1.0, 0.85 + (bassBoost / 100) * 0.15)
        : 0.6;

      const initialRate = dspActive
        ? Math.max(0.97, Math.min(1.03, 1.0 + (bassBoost / 100) * -0.015 + (trebleBoost / 100) * 0.01))
        : 1.0;

      // Create and load sound
      const { sound } = await Audio.Sound.createAsync(
        { uri: audioUri },
        { 
          shouldPlay: true,
          volume: initialVolume,
          rate: initialRate,
          shouldCorrectPitch: true,
          pitchCorrectionQuality: Audio.PitchCorrectionQuality.High,
          progressUpdateIntervalMillis: 500,
        },
        onPlaybackStatusUpdate
      );

      soundRef.current = sound;
      setIsPlaying(true);
      setIsLoading(false);

      // Record play (fire and forget)
      api.recordPlay(track.id, 'default_user').catch(console.error);
      
    } catch (error) {
      console.error('Error playing track:', error);
      setIsLoading(false);
    }
  };

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;

    setPosition(status.positionMillis / 1000);
    setDuration((status.durationMillis || 0) / 1000);
    setIsPlaying(status.isPlaying);

    // Handle track end
    if (status.didJustFinish && !status.isLooping) {
      handleTrackEnd();
    }
  };

  const handleTrackEnd = async () => {
    if (repeatMode === 'one') {
      await seekTo(0);
      await togglePlayPause();
    } else if (repeatMode === 'all' || queueIndex < queue.length - 1) {
      await skipNext();
    } else {
      setIsPlaying(false);
    }
  };

  const togglePlayPause = async () => {
    if (!soundRef.current) return;

    try {
      if (isPlaying) {
        await soundRef.current.pauseAsync();
      } else {
        await soundRef.current.playAsync();
      }
    } catch (error) {
      console.error('Error toggling play/pause:', error);
    }
  };

  const seekTo = async (positionSeconds: number) => {
    if (!soundRef.current) return;

    try {
      await soundRef.current.setPositionAsync(positionSeconds * 1000);
    } catch (error) {
      console.error('Error seeking:', error);
    }
  };

  const skipNext = async () => {
    if (queue.length === 0) return;

    let nextIndex = queueIndex + 1;
    
    if (shuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else if (nextIndex >= queue.length) {
      nextIndex = repeatMode === 'all' ? 0 : queue.length - 1;
      if (repeatMode !== 'all') return;
    }

    setQueueIndex(nextIndex);
    await playTrack(queue[nextIndex]);
  };

  const skipPrevious = async () => {
    if (queue.length === 0) return;

    // If more than 3 seconds into track, restart current track
    if (position > 3) {
      await seekTo(0);
      return;
    }

    let prevIndex = queueIndex - 1;
    if (prevIndex < 0) {
      prevIndex = repeatMode === 'all' ? queue.length - 1 : 0;
    }

    setQueueIndex(prevIndex);
    await playTrack(queue[prevIndex]);
  };

  const setVolume = async (newVolume: number) => {
    setVolumeState(newVolume);
    
    if (soundRef.current) {
      try {
        await soundRef.current.setVolumeAsync(newVolume);
      } catch (error) {
        console.error('Error setting volume:', error);
      }
    }
  };

  const toggleFavorite = (trackId: string) => {
    setTracks(prev => prev.map(t =>
      t.id === trackId ? { ...t, is_favorite: !t.is_favorite } : t
    ));
    if (currentTrack && currentTrack.id === trackId) {
      setCurrentTrack({ ...currentTrack, is_favorite: !currentTrack.is_favorite });
    }
  };

  const setRepeatMode = (mode: 'off' | 'one' | 'all') => {
    setRepeatModeState(mode);
    updateSettings({ repeatMode: mode });
  };

  const setShuffle = (enabled: boolean) => {
    setShuffleState(enabled);
    updateSettings({ shuffle: enabled });
  };

  return (
    <AudioContext.Provider
      value={{
        currentTrack,
        isPlaying,
        isLoading,
        position,
        duration,
        volume,
        queue,
        queueIndex,
        tracks,
        setTracks,
        loadLocalTracks,
        playTrack,
        togglePlayPause,
        seekTo,
        skipNext,
        skipPrevious,
        setVolume,
        settings,
        updateSettings,
        repeatMode,
        setRepeatMode,
        shuffle,
        setShuffle,
        toggleFavorite,
        dspActive,
        setDspActive,
        bassBoost,
        setBassBoost,
        trebleBoost,
        setTrebleBoost,
        equalizerPreset,
        setEqualizerPreset,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (context === undefined) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
}
