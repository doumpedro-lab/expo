import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../src/contexts/ThemeContext';
import { useAudio } from '../src/contexts/AudioContext';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../src/services/api';
import { EqualizerPreset } from '../src/types';
import Slider from '../src/components/Slider';

const BAND_FREQUENCIES = ['32', '64', '125', '250', '500', '1K', '2K', '4K', '8K', '16K'];

export default function EqualizerScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { equalizerPreset, setEqualizerPreset } = useAudio();
  
  const [presets, setPresets] = useState<EqualizerPreset[]>([]);
  const [bands, setBands] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const [bassBoost, setBassBoost] = useState(0);
  const [reverb, setReverb] = useState(0);
  const [spatial3D, setSpatial3D] = useState(0);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);

  useEffect(() => {
    loadPresets();
  }, []);

  useEffect(() => {
    if (equalizerPreset) {
      setBands(equalizerPreset.bands);
      setBassBoost(equalizerPreset.bass_boost);
      setReverb(equalizerPreset.reverb);
      setSpatial3D(equalizerPreset.spatial_3d);
      setSelectedPresetId(equalizerPreset.id);
    }
  }, [equalizerPreset]);

  const loadPresets = async () => {
    try {
      // First try to seed default presets
      await api.seedPresets();
      const data = await api.getEqualizerPresets();
      setPresets(data as EqualizerPreset[]);
      
      // Select first preset if none selected
      if (!equalizerPreset && data.length > 0) {
        selectPreset(data[0] as EqualizerPreset);
      }
    } catch (error) {
      console.error('Error loading presets:', error);
    }
  };

  const selectPreset = (preset: EqualizerPreset) => {
    setBands(preset.bands);
    setBassBoost(preset.bass_boost);
    setReverb(preset.reverb);
    setSpatial3D(preset.spatial_3d);
    setSelectedPresetId(preset.id);
    setEqualizerPreset(preset);
  };

  const updateBand = (index: number, value: number) => {
    const newBands = [...bands];
    newBands[index] = value;
    setBands(newBands);
    setSelectedPresetId(null); // Custom setting
  };

  const saveCustomPreset = async () => {
    const name = `Custom ${new Date().toLocaleDateString()}`;
    try {
      const newPreset = await api.createEqualizerPreset({
        name,
        bands,
        bass_boost: bassBoost,
        reverb: reverb,
        spatial_3d: spatial3D,
      });
      setPresets([...presets, newPreset as EqualizerPreset]);
      selectPreset(newPreset as EqualizerPreset);
      Alert.alert('Saved', 'Custom preset saved!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save preset');
    }
  };

  const EqualizerBand = ({ index, value }: { index: number; value: number }) => (
    <View style={styles.bandContainer}>
      <Text style={[styles.bandValue, { color: colors.text }]}>
        {value > 0 ? '+' : ''}{value}dB
      </Text>
      <View style={styles.bandSliderContainer}>
        <Slider
          value={value}
          minimumValue={-12}
          maximumValue={12}
          onValueChange={(v) => updateBand(index, Math.round(v))}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.border}
          thumbTintColor={colors.primary}
          vertical
        />
      </View>
      <Text style={[styles.bandFreq, { color: colors.textSecondary }]}>
        {BAND_FREQUENCIES[index]}
      </Text>
    </View>
  );

  const EffectSlider = ({
    label,
    icon,
    value,
    onChange,
  }: {
    label: string;
    icon: string;
    value: number;
    onChange: (v: number) => void;
  }) => (
    <View style={styles.effectRow}>
      <View style={styles.effectLabel}>
        <Ionicons name={icon as any} size={20} color={colors.primary} />
        <Text style={[styles.effectName, { color: colors.text }]}>{label}</Text>
      </View>
      <View style={styles.effectSlider}>
        <Slider
          value={value}
          minimumValue={0}
          maximumValue={100}
          onValueChange={onChange}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.border}
          thumbTintColor={colors.primary}
        />
      </View>
      <Text style={[styles.effectValue, { color: colors.textSecondary }]}>
        {Math.round(value)}%
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.primary + '30', 'transparent']}
        style={styles.gradient}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Equalizer</Text>
        <TouchableOpacity onPress={saveCustomPreset} style={styles.saveButton}>
          <Ionicons name="save-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Presets */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>PRESETS</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.presetsRow}>
              {presets.map((preset) => (
                <TouchableOpacity
                  key={preset.id}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor:
                        selectedPresetId === preset.id ? colors.primary : colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => selectPreset(preset)}
                >
                  <Text
                    style={[
                      styles.presetName,
                      {
                        color: selectedPresetId === preset.id ? '#FFF' : colors.text,
                      },
                    ]}
                  >
                    {preset.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Equalizer Bands */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>10-BAND EQ</Text>
          <View style={[styles.eqContainer, { backgroundColor: colors.surface }]}>
            <View style={styles.bandsRow}>
              {bands.map((value, index) => (
                <EqualizerBand key={index} index={index} value={value} />
              ))}
            </View>
          </View>
        </View>

        {/* Effects */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>AUDIO EFFECTS</Text>
          <View style={[styles.effectsContainer, { backgroundColor: colors.surface }]}>
            <EffectSlider
              label="Bass Boost"
              icon="volume-high"
              value={bassBoost}
              onChange={setBassBoost}
            />
            <EffectSlider
              label="Reverb"
              icon="water"
              value={reverb}
              onChange={setReverb}
            />
            <EffectSlider
              label="3D Spatial"
              icon="globe"
              value={spatial3D}
              onChange={setSpatial3D}
            />
          </View>
        </View>

        {/* Info */}
        <View style={styles.infoSection}>
          <Ionicons name="information-circle" size={20} color={colors.textSecondary} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            Audio effects are applied in real-time to enhance your listening experience.
            Create custom presets to save your perfect sound profile.
          </Text>
        </View>

        <View style={{ height: 50 }} />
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
    height: 300,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  saveButton: {
    padding: 4,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 12,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  presetChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  presetName: {
    fontSize: 14,
    fontWeight: '600',
  },
  eqContainer: {
    borderRadius: 16,
    padding: 20,
  },
  bandsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bandContainer: {
    alignItems: 'center',
    width: 30,
  },
  bandValue: {
    fontSize: 9,
    marginBottom: 8,
  },
  bandSliderContainer: {
    height: 120,
    justifyContent: 'center',
  },
  bandFreq: {
    fontSize: 9,
    marginTop: 8,
  },
  effectsContainer: {
    borderRadius: 16,
    padding: 16,
  },
  effectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  effectLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 100,
  },
  effectName: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  effectSlider: {
    flex: 1,
    marginHorizontal: 12,
  },
  effectValue: {
    width: 40,
    textAlign: 'right',
    fontSize: 13,
  },
  infoSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    gap: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
});
