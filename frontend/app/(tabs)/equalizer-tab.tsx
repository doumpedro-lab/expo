import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { useAudio } from '../../src/contexts/AudioContext';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../../src/services/api';
import { EqualizerPreset } from '../../src/types';
import Svg, { Rect, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';

const { width } = Dimensions.get('window');
const BAND_FREQUENCIES = ['32', '64', '125', '250', '500', '1K', '2K', '4K', '8K', '16K'];
const NUM_BANDS = 10;
const BAR_WIDTH = (width - 80) / NUM_BANDS - 4;
const BAR_HEIGHT = 150;

export default function EqualizerTabScreen() {
  const { colors } = useTheme();
  const { equalizerPreset, setEqualizerPreset, dspActive, setDspActive, bassBoost, setBassBoost, trebleBoost, setTrebleBoost } = useAudio();
  
  const [presets, setPresets] = useState<EqualizerPreset[]>([]);
  const [bands, setBands] = useState<number[]>(Array(NUM_BANDS).fill(0));
  const [reverb, setReverb] = useState(0);
  const [spatial3D, setSpatial3D] = useState(0);
  const [stereoExpansion, setStereoExpansion] = useState(50);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [isEnabled, setIsEnabled] = useState(dspActive);

  useEffect(() => {
    loadPresets();
  }, []);

  const loadPresets = async () => {
    try {
      await api.seedPresets();
      const data = await api.getEqualizerPresets();
      setPresets(data as EqualizerPreset[]);
      
      if (!equalizerPreset && data.length > 0) {
        selectPreset(data[0] as EqualizerPreset);
      }
    } catch (error) {
      console.error('Error loading presets:', error);
    }
  };

  const selectPreset = (preset: EqualizerPreset) => {
    setBands(preset.bands.slice(0, NUM_BANDS));
    setBassBoost(preset.bass_boost);
    setReverb(preset.reverb);
    setSpatial3D(preset.spatial_3d);
    setSelectedPresetId(preset.id);
    setEqualizerPreset(preset);
  };

  const updateBand = (index: number, value: number) => {
    const newBands = [...bands];
    newBands[index] = Math.max(-12, Math.min(12, value));
    setBands(newBands);
    setSelectedPresetId(null);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      <LinearGradient
        colors={[colors.primary + '20', 'transparent']}
        style={styles.gradient}
      />

      <ScrollView showsVerticalScrollIndicator={false} decelerationRate="normal">
        {/* Header — IA Studio style */}
        <View style={styles.header}>
          <View style={[styles.headerIconWrap, { backgroundColor: colors.primary + '20' }]}>
            <Ionicons name="options" size={28} color={colors.primary} />
          </View>
          <Text style={[styles.brandLabel, { color: colors.primary }]}>NIDALUM</Text>
          <Text style={[styles.title, { color: colors.text }]}>Equalizer</Text>
          <TouchableOpacity
            style={[
              styles.enableButton,
              {
                backgroundColor: isEnabled ? colors.primary : NIDALUM_COLORS.surface,
                borderColor: isEnabled ? colors.primary : NIDALUM_COLORS.border,
              },
            ]}
            onPress={() => {
              const newEnabled = !isEnabled;
              setIsEnabled(newEnabled);
              setDspActive(newEnabled);
            }}
          >
            <Ionicons
              name={isEnabled ? 'power' : 'power-outline'}
              size={18}
              color={isEnabled ? NIDALUM_COLORS.background : colors.textSecondary}
            />
            <Text style={[styles.enableText, { color: isEnabled ? NIDALUM_COLORS.background : colors.textSecondary }]}>
              {isEnabled ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>
        </View>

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
                      backgroundColor: selectedPresetId === preset.id ? colors.primary : NIDALUM_COLORS.surface,
                      borderColor: selectedPresetId === preset.id ? colors.primary : NIDALUM_COLORS.border,
                      shadowColor: selectedPresetId === preset.id ? colors.primary : 'transparent',
                      shadowOffset: { width: 0, height: 0 },
                      shadowOpacity: selectedPresetId === preset.id ? 0.5 : 0,
                      shadowRadius: 8,
                      elevation: selectedPresetId === preset.id ? 8 : 0,
                    },
                  ]}
                  onPress={() => selectPreset(preset)}
                >
                  <Text
                    style={[
                      styles.presetName,
                      { color: selectedPresetId === preset.id ? NIDALUM_COLORS.background : colors.text },
                    ]}
                  >
                    {preset.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Equalizer Bands Visualization */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>10-BAND GRAPHIC EQ</Text>
          <View style={[styles.eqContainer, { backgroundColor: NIDALUM_COLORS.surface }]}>
            <Svg width={width - 48} height={BAR_HEIGHT + 40}>
              <Defs>
                <SvgGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={colors.primary} stopOpacity="1" />
                  <Stop offset="1" stopColor={NIDALUM_COLORS.secondary} stopOpacity="1" />
                </SvgGradient>
              </Defs>
              
              {bands.map((value, index) => {
                const normalizedValue = (value + 12) / 24; // 0 to 1
                const barHeight = normalizedValue * BAR_HEIGHT;
                const x = 16 + index * (BAR_WIDTH + 4);
                const y = BAR_HEIGHT + 20 - barHeight;
                
                return (
                  <React.Fragment key={index}>
                    {/* Background bar */}
                    <Rect
                      x={x}
                      y={20}
                      width={BAR_WIDTH}
                      height={BAR_HEIGHT}
                      rx={4}
                      fill={NIDALUM_COLORS.surfaceLight}
                      opacity={0.5}
                    />
                    {/* Active bar */}
                    <Rect
                      x={x}
                      y={y}
                      width={BAR_WIDTH}
                      height={barHeight}
                      rx={4}
                      fill="url(#barGradient)"
                    />
                  </React.Fragment>
                );
              })}
            </Svg>
            
            {/* Frequency Labels */}
            <View style={styles.freqLabels}>
              {BAND_FREQUENCIES.map((freq, index) => (
                <Text key={index} style={[styles.freqLabel, { color: colors.textSecondary }]}>
                  {freq}
                </Text>
              ))}
            </View>
            
            {/* Band Controls */}
            <View style={styles.bandControls}>
              {bands.map((value, index) => (
                <View key={index} style={styles.bandControl}>
                  <TouchableOpacity
                    style={styles.bandButton}
                    onPress={() => updateBand(index, value + 1)}
                  >
                    <Ionicons name="add" size={16} color={colors.primary} />
                  </TouchableOpacity>
                  <Text style={[styles.bandValue, { color: colors.text }]}>
                    {value > 0 ? '+' : ''}{value}
                  </Text>
                  <TouchableOpacity
                    style={styles.bandButton}
                    onPress={() => updateBand(index, value - 1)}
                  >
                    <Ionicons name="remove" size={16} color={colors.primary} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Audio Effects */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>AUDIO EFFECTS</Text>
          <View style={[styles.effectsContainer, { backgroundColor: NIDALUM_COLORS.surface }]}>
            <EffectSlider
              label="Bass Boost"
              icon="volume-high"
              value={bassBoost}
              onChange={(v: number) => setBassBoost(v)}
              colors={colors}
            />
            <EffectSlider
              label="Treble"
              icon="flash"
              value={trebleBoost}
              onChange={(v: number) => setTrebleBoost(v)}
              colors={colors}
            />
            <EffectSlider
              label="Reverb"
              icon="water"
              value={reverb}
              onChange={setReverb}
              colors={colors}
            />
            <EffectSlider
              label="3D Spatial"
              icon="globe"
              value={spatial3D}
              onChange={setSpatial3D}
              colors={colors}
            />
            <EffectSlider
              label="Stereo Width"
              icon="git-branch"
              value={stereoExpansion}
              onChange={setStereoExpansion}
              colors={colors}
            />
          </View>
        </View>

        {/* AI Features */}
        <View style={styles.section}>
          <View style={styles.aiHeader}>
            <Ionicons name="sparkles" size={20} color={NIDALUM_COLORS.secondary} />
            <Text style={[styles.sectionTitle, { color: NIDALUM_COLORS.secondary, marginLeft: 8 }]}>
              AI FEATURES
            </Text>
          </View>
          <View style={[styles.aiContainer, { backgroundColor: NIDALUM_COLORS.surface, borderColor: NIDALUM_COLORS.secondary + '30' }]}>
            <TouchableOpacity style={styles.aiOption}>
              <View style={[styles.aiIconContainer, { backgroundColor: NIDALUM_COLORS.secondary + '20' }]}>
                <Ionicons name="ear" size={20} color={NIDALUM_COLORS.secondary} />
              </View>
              <View style={styles.aiOptionInfo}>
                <Text style={[styles.aiOptionTitle, { color: colors.text }]}>AutoEQ IA</Text>
                <Text style={[styles.aiOptionDesc, { color: colors.textSecondary }]}>
                  Scan your headphones for perfect EQ
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.aiOption}>
              <View style={[styles.aiIconContainer, { backgroundColor: NIDALUM_COLORS.secondary + '20' }]}>
                <Ionicons name="happy" size={20} color={NIDALUM_COLORS.secondary} />
              </View>
              <View style={styles.aiOptionInfo}>
                <Text style={[styles.aiOptionTitle, { color: colors.text }]}>Mood Match</Text>
                <Text style={[styles.aiOptionDesc, { color: colors.textSecondary }]}>
                  Auto-adjust EQ based on song mood
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 150 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function EffectSlider({ label, icon, value, onChange, colors }: any) {
  const decrease = () => onChange(Math.max(0, value - 5));
  const increase = () => onChange(Math.min(100, value + 5));

  return (
    <View style={styles.effectRow}>
      <View style={styles.effectLabel}>
        <Ionicons name={icon} size={18} color={colors.primary} />
        <Text style={[styles.effectName, { color: colors.text }]}>{label}</Text>
      </View>
      <TouchableOpacity style={[styles.effectBtn, { backgroundColor: colors.primary + '20' }]} onPress={decrease}>
        <Ionicons name="remove" size={16} color={colors.primary} />
      </TouchableOpacity>
      <View style={styles.effectSlider}>
        <View style={[styles.sliderTrack, { backgroundColor: NIDALUM_COLORS.surfaceLight }]}>
          <View 
            style={[
              styles.sliderFill, 
              { 
                width: `${value}%`, 
                backgroundColor: colors.primary,
              }
            ]} 
          />
        </View>
      </View>
      <TouchableOpacity style={[styles.effectBtn, { backgroundColor: colors.primary + '20' }]} onPress={increase}>
        <Ionicons name="add" size={16} color={colors.primary} />
      </TouchableOpacity>
      <Text style={[styles.effectValue, { color: colors.textSecondary }]}>
        {Math.round(value)}%
      </Text>
    </View>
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
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerIconWrap: {
    width: 56, height: 56, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  brandLabel: {
    fontSize: 14, fontWeight: '900', letterSpacing: 4, marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 12,
  },
  enableButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  enableText: {
    fontSize: 12,
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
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
    fontSize: 13,
    fontWeight: '700',
  },
  eqContainer: {
    borderRadius: 16,
    padding: 12,
  },
  freqLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  freqLabel: {
    fontSize: 9,
    fontWeight: '600',
    width: BAR_WIDTH,
    textAlign: 'center',
  },
  bandControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 12,
  },
  bandControl: {
    alignItems: 'center',
    width: BAR_WIDTH,
  },
  bandButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bandValue: {
    fontSize: 10,
    fontWeight: '700',
    marginVertical: 4,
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
    width: 110,
  },
  effectName: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
  effectSlider: {
    flex: 1,
    marginHorizontal: 8,
  },
  effectBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    borderRadius: 3,
  },
  effectValue: {
    width: 40,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '600',
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  aiContainer: {
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
  },
  aiOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  aiIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiOptionInfo: {
    flex: 1,
    marginLeft: 12,
  },
  aiOptionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  aiOptionDesc: {
    fontSize: 12,
    marginTop: 2,
  },
});
