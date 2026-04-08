import { useEffect, useState, useRef, useCallback, createContext, useContext } from "react";
import "@/App.css";
import axios from "axios";
import Lenis from "@studio-freight/lenis";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  TextAa,
  House,
  MagnifyingGlass,
  Playlist,
  Sparkle,
  CaretLeft,
  MusicNote,
  SpeakerHigh,
  SpeakerLow,
  SpeakerNone,
  Sliders,
  Waveform,
  Microphone,
  Brain,
  Image,
  Gauge,
  Robot,
  Crown,
  Timer,
  Queue,
  Check,
  X,
  Star,
  Lightning,
  ShieldCheck,
  Infinity,
  Gift,
  CurrencyEur,
  FolderOpen,
  MusicNoteSimple,
  Spinner,
} from "@phosphor-icons/react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// App name
const APP_NAME = "NIDALUM";

// Premium price
const PREMIUM_PRICE = "6,99";
const TRIAL_DAYS = 30;

// 32-band Equalizer (Poweramp style)
const EQ_BANDS_32 = [
  { freq: 20, label: "20" },
  { freq: 31, label: "31" },
  { freq: 44, label: "44" },
  { freq: 62, label: "62" },
  { freq: 88, label: "88" },
  { freq: 125, label: "125" },
  { freq: 176, label: "176" },
  { freq: 250, label: "250" },
  { freq: 353, label: "353" },
  { freq: 500, label: "500" },
  { freq: 707, label: "707" },
  { freq: 1000, label: "1K" },
  { freq: 1414, label: "1.4K" },
  { freq: 2000, label: "2K" },
  { freq: 2828, label: "2.8K" },
  { freq: 4000, label: "4K" },
  { freq: 5656, label: "5.6K" },
  { freq: 8000, label: "8K" },
  { freq: 11314, label: "11K" },
  { freq: 16000, label: "16K" },
];

// Preset equalizer settings (for 32 bands - simplified to 20)
const EQ_PRESETS = {
  flat: { name: "Flat", gains: Array(20).fill(0) },
  bass_boost: { name: "Bass+", gains: [8, 7, 6, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  treble_boost: { name: "Treble+", gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8] },
  vocal: { name: "Vocal", gains: [-3, -2, -1, 0, 1, 2, 3, 4, 5, 5, 5, 4, 3, 2, 1, 0, -1, -2, -2, -2] },
  rock: { name: "Rock", gains: [5, 4, 3, 2, 1, 0, -1, -2, -2, -1, 0, 1, 2, 3, 4, 5, 5, 5, 4, 4] },
  pop: { name: "Pop", gains: [-2, -1, 0, 2, 4, 5, 5, 4, 3, 2, 1, 0, -1, -2, -2, -2, -1, 0, 0, 0] },
  jazz: { name: "Jazz", gains: [4, 3, 2, 2, 1, 0, -1, -1, 0, 1, 2, 2, 2, 1, 0, 0, 1, 2, 3, 4] },
  classical: { name: "Classical", gains: [5, 4, 3, 2, 1, 0, -1, -2, -2, -1, 0, 0, 0, 1, 2, 3, 4, 5, 5, 5] },
  electronic: { name: "Electronic", gains: [6, 5, 4, 3, 2, 1, 0, -1, -2, -1, 0, 1, 2, 3, 4, 5, 6, 6, 5, 5] },
  hip_hop: { name: "Hip-Hop", gains: [7, 6, 5, 4, 3, 2, 1, 0, -1, -1, 0, 1, 1, 2, 2, 2, 2, 2, 2, 2] },
  acoustic: { name: "Acoustic", gains: [3, 3, 2, 2, 2, 1, 1, 0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 3, 3, 3] },
  r_and_b: { name: "R&B", gains: [4, 4, 3, 3, 2, 2, 1, 0, 0, 1, 2, 3, 3, 3, 2, 2, 1, 1, 1, 1] },
  deep_bass: { name: "Deep Bass", gains: [10, 9, 8, 7, 5, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
};

// AI DSP Modes
const AI_DSP_MODES = [
  { id: "adaptive", name: "Adaptive", description: "Ajuste automatiquement selon le genre musical", icon: Brain },
  { id: "night", name: "Night Mode", description: "Réduit les basses fréquences, son doux pour la nuit", icon: Timer },
  { id: "clarity", name: "Clarity+", description: "Booste les voix et la présence vocale", icon: Microphone },
  { id: "immersive", name: "Immersive", description: "Son large et profond, sub-bass amplifié", icon: Waveform },
  { id: "off", name: "OFF", description: "Aucun traitement IA", icon: X },
];

// Genre-specific DSP profiles for Adaptive mode
// Each profile: { bass, treble, eqBoosts: [20 band values] }
// EQ bands: 20Hz, 32Hz, 50Hz, 80Hz, 125Hz, 200Hz, 315Hz, 500Hz, 800Hz, 1.25kHz, 2kHz, 3.15kHz, 5kHz, 8kHz, 10kHz, 12.5kHz, 14kHz, 16kHz, 18kHz, 20kHz
const GENRE_DSP_PROFILES = {
  "Electronic": {
    bass: 10, treble: 7,
    eq: [12, 11, 10, 9, 6, 3, 0, -2, -1, 1, 4, 6, 8, 9, 8, 7, 5, 4, 3, 2],
    label: "ELECTRONIC BOOST"
  },
  "Synthwave": {
    bass: 11, treble: 8,
    eq: [12, 11, 10, 9, 7, 4, 1, -1, -2, 0, 3, 5, 8, 9, 10, 9, 7, 6, 5, 3],
    label: "SYNTHWAVE DRIVE"
  },
  "Hip-Hop": {
    bass: 12, treble: 4,
    eq: [14, 13, 12, 11, 8, 4, 1, -2, -3, -1, 2, 4, 5, 6, 5, 4, 3, 2, 1, 0],
    label: "HIP-HOP BASS"
  },
  "Jazz": {
    bass: 4, treble: 5,
    eq: [3, 3, 4, 4, 3, 2, 0, 1, 3, 4, 5, 4, 3, 4, 5, 4, 3, 2, 1, 1],
    label: "JAZZ WARMTH"
  },
  "Pop": {
    bass: 6, treble: 6,
    eq: [5, 5, 6, 6, 4, 2, 0, 1, 3, 5, 7, 8, 7, 6, 5, 4, 3, 3, 2, 1],
    label: "POP CLARITY"
  },
  "Indie": {
    bass: 4, treble: 7,
    eq: [3, 3, 4, 4, 3, 1, 0, 1, 3, 5, 6, 8, 9, 8, 6, 5, 4, 3, 2, 1],
    label: "INDIE PRESENCE"
  },
  "Lo-Fi": {
    bass: 8, treble: -3,
    eq: [7, 7, 8, 8, 6, 5, 4, 2, 1, 0, -1, -2, -3, -4, -4, -3, -2, -2, -1, 0],
    label: "LO-FI WARM"
  },
  "Funk": {
    bass: 9, treble: 6,
    eq: [8, 8, 9, 9, 7, 5, 3, 2, 3, 5, 6, 7, 6, 7, 7, 5, 4, 3, 2, 1],
    label: "FUNK GROOVE"
  },
  "Ambient": {
    bass: 6, treble: 4,
    eq: [6, 6, 6, 5, 5, 4, 3, 2, 1, 1, 2, 3, 4, 5, 5, 4, 3, 2, 2, 1],
    label: "AMBIENT SPACE"
  },
  "Rock": {
    bass: 7, treble: 7,
    eq: [6, 6, 7, 7, 5, 4, 3, 4, 5, 7, 8, 7, 6, 7, 7, 6, 5, 4, 3, 2],
    label: "ROCK PUNCH"
  },
  "Classical": {
    bass: 2, treble: 4,
    eq: [2, 2, 2, 2, 2, 1, 0, 1, 2, 3, 4, 4, 3, 4, 4, 3, 2, 2, 1, 1],
    label: "CLASSICAL FIDELITY"
  },
};

// Fixed DSP profiles for non-adaptive modes
const DSP_FIXED_PROFILES = {
  night: { bass: -4, treble: -2, eq: [-3, -2, -2, -1, -1, 0, 0, 0, 0, 0, -1, -1, -2, -2, -2, -2, -2, -2, -1, -1], label: "NIGHT MODE" },
  clarity: { bass: -1, treble: 8, eq: [-1, -1, -1, 0, 0, -3, -4, -1, 2, 5, 7, 9, 8, 7, 6, 5, 3, 3, 2, 1], label: "CLARITY+" },
  immersive: { bass: 10, treble: 7, eq: [10, 10, 9, 8, 6, 4, 2, 0, -1, 1, 3, 5, 6, 7, 8, 7, 5, 5, 4, 3], label: "IMMERSIVE 3D" },
  off: null,
};

// Lightweight browser-native ID3v2 tag parser (no Node.js dependencies)
const parseAudioTags = (arrayBuffer) => {
  const view = new Uint8Array(arrayBuffer);
  const result = { title: null, artist: null, album: null, genre: null, picture: null };
  
  // Check ID3v2 header: "ID3"
  if (view[0] !== 0x49 || view[1] !== 0x44 || view[2] !== 0x33) return result;
  
  const version = view[3]; // 3 = ID3v2.3, 4 = ID3v2.4
  const tagSize = (view[6] << 21) | (view[7] << 14) | (view[8] << 7) | view[9];
  let offset = 10;
  const end = Math.min(10 + tagSize, view.length);
  
  const readText = (data, start, len) => {
    const encoding = data[start];
    const textBytes = data.slice(start + 1, start + len);
    if (encoding === 0 || encoding === 3) {
      return new TextDecoder("utf-8").decode(textBytes).replace(/\0/g, "");
    } else if (encoding === 1 || encoding === 2) {
      const u16 = new TextDecoder("utf-16").decode(textBytes).replace(/\0/g, "");
      return u16;
    }
    return new TextDecoder("utf-8").decode(textBytes).replace(/\0/g, "");
  };
  
  while (offset < end - 10) {
    const frameId = String.fromCharCode(view[offset], view[offset+1], view[offset+2], view[offset+3]);
    if (frameId === "\0\0\0\0") break;
    
    let frameSize;
    if (version === 4) {
      frameSize = (view[offset+4] << 21) | (view[offset+5] << 14) | (view[offset+6] << 7) | view[offset+7];
    } else {
      frameSize = (view[offset+4] << 24) | (view[offset+5] << 16) | (view[offset+6] << 8) | view[offset+7];
    }
    
    const dataStart = offset + 10;
    if (frameSize <= 0 || dataStart + frameSize > end) break;
    
    try {
      if (frameId === "TIT2") result.title = readText(view, dataStart, frameSize);
      else if (frameId === "TPE1") result.artist = readText(view, dataStart, frameSize);
      else if (frameId === "TALB") result.album = readText(view, dataStart, frameSize);
      else if (frameId === "TCON") result.genre = readText(view, dataStart, frameSize);
      else if (frameId === "APIC" && !result.picture) {
        // Extract embedded picture
        let p = dataStart + 1; // skip encoding byte
        while (p < dataStart + frameSize && view[p] !== 0) p++; // skip mime type
        const mime = new TextDecoder().decode(view.slice(dataStart + 1, p));
        p += 2; // skip null + picture type
        while (p < dataStart + frameSize && view[p] !== 0) p++; // skip description
        p += 1; // skip null
        if (p < dataStart + frameSize) {
          const imgData = view.slice(p, dataStart + frameSize);
          const blob = new Blob([imgData], { type: mime || "image/jpeg" });
          result.picture = URL.createObjectURL(blob);
        }
      }
    } catch { /* skip malformed frame */ }
    
    offset = dataStart + frameSize;
  }
  return result;
};


// Sleep Timer options
const SLEEP_TIMER_OPTIONS = [
  { minutes: 15, label: "15 min" },
  { minutes: 30, label: "30 min" },
  { minutes: 45, label: "45 min" },
  { minutes: 60, label: "1 heure" },
  { minutes: 90, label: "1h30" },
  { minutes: 120, label: "2 heures" },
];

// Premium Context
const PremiumContext = createContext(null);

const usePremium = () => {
  const context = useContext(PremiumContext);
  if (!context) {
    throw new Error("usePremium must be used within PremiumProvider");
  }
  return context;
};

const PremiumProvider = ({ children }) => {
  const [isPremium, setIsPremium] = useState(false);
  const [isTrialActive, setIsTrialActive] = useState(true);
  const [trialDaysLeft, setTrialDaysLeft] = useState(TRIAL_DAYS);
  const [showPurchaseScreen, setShowPurchaseScreen] = useState(false);
  
  const unlockPremium = () => {
    setIsPremium(true);
    setShowPurchaseScreen(false);
  };
  
  const value = {
    isPremium,
    isTrialActive,
    trialDaysLeft,
    showPurchaseScreen,
    setShowPurchaseScreen,
    unlockPremium,
  };
  
  return (
    <PremiumContext.Provider value={value}>
      {children}
    </PremiumContext.Provider>
  );
};

// Audio Context for single instance management
const AudioContext = createContext(null);

const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useAudio must be used within AudioProvider");
  }
  return context;
};

const AudioProvider = ({ children }) => {
  const audioRef = useRef(new Audio());
  const audioContextRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const eqFiltersRef = useRef([]);
  const gainNodeRef = useRef(null);
  const bassFilterRef = useRef(null);
  const trebleFilterRef = useRef(null);
  const analyserRef = useRef(null);
  const compressorRef = useRef(null);
  const webAudioReady = useRef(false);
  const [webAudioInitialized, setWebAudioInitialized] = useState(false);
  const eqGainsRef = useRef(EQ_PRESETS.flat.gains);
  
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [eqGains, setEqGains] = useState(EQ_PRESETS.flat.gains);
  const [currentPreset, setCurrentPreset] = useState("flat");
  const [isEqEnabled, setIsEqEnabled] = useState(true);
  const [analyserData, setAnalyserData] = useState(new Uint8Array(32));
  const [aiDspMode, setAiDspMode] = useState("adaptive");
  
  // Poweramp features
  const [bassLevel, setBassLevel] = useState(0);
  const [trebleLevel, setTrebleLevel] = useState(0);
  const [gaplessEnabled, setGaplessEnabled] = useState(true);
  const [replayGainEnabled, setReplayGainEnabled] = useState(false);
  const [sleepTimer, setSleepTimer] = useState(null);
  const [sleepTimerRemaining, setSleepTimerRemaining] = useState(null);
  const [queue, setQueue] = useState([]);
  const [activeDspLabel, setActiveDspLabel] = useState(null);

  // Keep eqGains ref in sync (avoids useEffect re-triggers from array reference)
  useEffect(() => { eqGainsRef.current = eqGains; }, [eqGains]);

  // Set audio element properties once
  useEffect(() => {
    const audio = audioRef.current;
    audio.preload = "auto";
    audio.crossOrigin = "anonymous";
  }, []);

  // Smooth param transition helper (prevents clicks/pops)
  const smoothSet = useCallback((audioParam, value, rampTime = 0.03) => {
    if (!audioParam || !audioContextRef.current) return;
    try {
      const now = audioContextRef.current.currentTime;
      audioParam.cancelScheduledValues(now);
      audioParam.setValueAtTime(audioParam.value, now);
      audioParam.linearRampToValueAtTime(value, now + rampTime);
    } catch {
      try { audioParam.value = value; } catch { /* noop */ }
    }
  }, []);

  // Initialize Web Audio API - called lazily AFTER first play
  const initWebAudio = useCallback(() => {
    if (webAudioReady.current) return;
    
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtx();
      }
      
      if (!sourceNodeRef.current) {
        sourceNodeRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
      }
      
      gainNodeRef.current = audioContextRef.current.createGain();
      gainNodeRef.current.gain.value = volume;
      
      bassFilterRef.current = audioContextRef.current.createBiquadFilter();
      bassFilterRef.current.type = "lowshelf";
      bassFilterRef.current.frequency.value = 150;
      bassFilterRef.current.gain.value = 0;
      
      trebleFilterRef.current = audioContextRef.current.createBiquadFilter();
      trebleFilterRef.current.type = "highshelf";
      trebleFilterRef.current.frequency.value = 4000;
      trebleFilterRef.current.gain.value = 0;
      
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 64;
      
      // Safety limiter only — prevents digital clipping without crushing dynamics
      compressorRef.current = audioContextRef.current.createDynamicsCompressor();
      compressorRef.current.threshold.value = -2;    // Only clip protection (nearly 0dBFS)
      compressorRef.current.knee.value = 0;           // Hard knee = transparent until threshold
      compressorRef.current.ratio.value = 20;          // Brick-wall limiter above threshold
      compressorRef.current.attack.value = 0.001;     // Ultra-fast attack (1ms)
      compressorRef.current.release.value = 0.05;     // Fast release to preserve transients
      
      eqFiltersRef.current = EQ_BANDS_32.map((band, index) => {
        const filter = audioContextRef.current.createBiquadFilter();
        filter.type = index === 0 ? "lowshelf" : index === EQ_BANDS_32.length - 1 ? "highshelf" : "peaking";
        filter.frequency.value = band.freq;
        filter.Q.value = 1.4;
        filter.gain.value = 0;
        return filter;
      });
      
      // Chain: source → EQ bands → bass → treble → gain → compressor → analyser → destination
      let lastNode = sourceNodeRef.current;
      
      eqFiltersRef.current.forEach(filter => {
        lastNode.connect(filter);
        lastNode = filter;
      });
      
      lastNode.connect(bassFilterRef.current);
      lastNode = bassFilterRef.current;
      lastNode.connect(trebleFilterRef.current);
      lastNode = trebleFilterRef.current;
      lastNode.connect(gainNodeRef.current);
      gainNodeRef.current.connect(compressorRef.current);
      compressorRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);
      
      webAudioReady.current = true;
      setWebAudioInitialized(true);
    } catch (err) {
      console.error("Web Audio init failed:", err);
    }
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      // Gapless playback - auto play next from queue
      if (gaplessRef.current && queueRef.current.length > 0) {
        const nextTrack = queueRef.current[0];
        setQueue(prev => prev.slice(1));
        // Use the audio element directly for gapless transition
        audio.src = nextTrack.localUrl || `${API}/audio/stream/${nextTrack.id}`;
        audio.play().then(() => {
          setIsPlaying(true);
          setCurrentTrack(nextTrack);
        }).catch(console.error);
      }
    };
    const handleError = (e) => {
      console.error("Audio error:", audio.error?.message || e);
    };
    
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);
    
    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
    };
  }, []);

  // Gapless: auto-play next track from queue when current ends
  const queueRef = useRef(queue);
  const gaplessRef = useRef(gaplessEnabled);
  useEffect(() => { queueRef.current = queue; }, [queue]);
  useEffect(() => { gaplessRef.current = gaplessEnabled; }, [gaplessEnabled]);

  // Update EQ filter gains (smooth transitions)
  useEffect(() => {
    if (eqFiltersRef.current.length > 0 && isEqEnabled) {
      eqFiltersRef.current.forEach((filter, index) => {
        if (eqGains[index] !== undefined) {
          smoothSet(filter.gain, eqGains[index]);
        }
      });
    } else if (eqFiltersRef.current.length > 0) {
      eqFiltersRef.current.forEach(filter => {
        smoothSet(filter.gain, 0);
      });
    }
  }, [eqGains, isEqEnabled, smoothSet]);
  
  // Update Bass & Treble (smooth)
  useEffect(() => {
    if (bassFilterRef.current) smoothSet(bassFilterRef.current.gain, bassLevel);
    if (trebleFilterRef.current) smoothSet(trebleFilterRef.current.gain, trebleLevel);
  }, [bassLevel, trebleLevel, smoothSet]);

  // AI Adaptive DSP — Apply audio processing based on mode + track genre
  useEffect(() => {
    if (!webAudioInitialized) return;
    
    let profile = null;
    
    if (aiDspMode === "adaptive" && currentTrack?.genre) {
      profile = GENRE_DSP_PROFILES[currentTrack.genre] || GENRE_DSP_PROFILES["Pop"];
    } else if (aiDspMode !== "adaptive" && aiDspMode !== "off") {
      profile = DSP_FIXED_PROFILES[aiDspMode];
    }
    
    if (!profile) {
      setActiveDspLabel(null);
      if (bassFilterRef.current) smoothSet(bassFilterRef.current.gain, bassLevel, 0.05);
      if (trebleFilterRef.current) smoothSet(trebleFilterRef.current.gain, trebleLevel, 0.05);
      if (eqFiltersRef.current.length > 0) {
        const gains = eqGainsRef.current;
        eqFiltersRef.current.forEach((filter, i) => {
          smoothSet(filter.gain, isEqEnabled ? (gains[i] || 0) : 0, 0.05);
        });
      }
      return;
    }
    
    setActiveDspLabel(profile.label);
    
    if (bassFilterRef.current) {
      smoothSet(bassFilterRef.current.gain, bassLevel + profile.bass, 0.08);
    }
    if (trebleFilterRef.current) {
      smoothSet(trebleFilterRef.current.gain, trebleLevel + profile.treble, 0.08);
    }
    
    if (eqFiltersRef.current.length > 0) {
      const userGains = eqGainsRef.current;
      eqFiltersRef.current.forEach((filter, i) => {
        const base = isEqEnabled ? (userGains[i] || 0) : 0;
        const boost = profile.eq[i] || 0;
        smoothSet(filter.gain, base + boost, 0.08);
      });
    }
  }, [aiDspMode, currentTrack, isEqEnabled, bassLevel, trebleLevel, webAudioInitialized, smoothSet]);

  // Sleep Timer
  useEffect(() => {
    if (sleepTimer === null) {
      setSleepTimerRemaining(null);
      return;
    }
    
    setSleepTimerRemaining(sleepTimer * 60);
    
    const interval = setInterval(() => {
      setSleepTimerRemaining(prev => {
        if (prev <= 1) {
          // Stop playback
          audioRef.current.pause();
          setIsPlaying(false);
          setSleepTimer(null);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [sleepTimer]);

  // Analyser animation
  useEffect(() => {
    if (!analyserRef.current || !isPlaying) return;
    
    let animationId;
    const updateAnalyser = () => {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(dataArray);
      setAnalyserData(dataArray);
      animationId = requestAnimationFrame(updateAnalyser);
    };
    updateAnalyser();
    
    return () => cancelAnimationFrame(animationId);
  }, [isPlaying]);

  const playTrack = useCallback((track) => {
    const audio = audioRef.current;
    
    // Stop current playback
    audio.pause();
    
    // Set new source - use local URL if available, otherwise proxy
    audio.src = track.localUrl || `${API}/audio/stream/${track.id}`;
    audio.volume = webAudioReady.current ? 1 : volume;
    setCurrentTrack(track);
    setCurrentTime(0);
    setDuration(0);
    
    // Play immediately (within user gesture context)
    const playPromise = audio.play();
    if (playPromise) {
      playPromise.then(() => {
        setIsPlaying(true);
        
        // Initialize Web Audio AFTER playback started
        if (!webAudioReady.current) {
          initWebAudio();
        }
        
        // Resume AudioContext if needed
        if (audioContextRef.current?.state === "suspended") {
          audioContextRef.current.resume();
        }
        
        // Set volume through gain node
        if (gainNodeRef.current) {
          const gain = replayGainEnabled ? volume * 0.8 : volume;
          gainNodeRef.current.gain.value = gain;
          audio.volume = 1; // Let gain node control volume
        }
      }).catch((err) => {
        console.error("Playback error:", err);
      });
    }
  }, [volume, initWebAudio, replayGainEnabled]);

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      if (audioContextRef.current?.state === "suspended") {
        audioContextRef.current.resume();
      }
      audio.play().then(() => setIsPlaying(true)).catch(console.error);
    }
  }, [isPlaying]);

  const seek = useCallback((time) => {
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  }, []);

  const changeVolume = useCallback((vol) => {
    if (gainNodeRef.current && webAudioReady.current) {
      const gain = replayGainEnabled ? vol * 0.8 : vol;
      smoothSet(gainNodeRef.current.gain, gain);
      audioRef.current.volume = 1;
    } else {
      audioRef.current.volume = vol;
    }
    setVolume(vol);
  }, [replayGainEnabled, smoothSet]);

  const setEqBandGain = useCallback((index, gain) => {
    setEqGains(prev => {
      const newGains = [...prev];
      newGains[index] = gain;
      return newGains;
    });
    setCurrentPreset("custom");
  }, []);

  const applyPreset = useCallback((presetKey) => {
    const preset = EQ_PRESETS[presetKey];
    if (preset) {
      setEqGains(preset.gains);
      setCurrentPreset(presetKey);
    }
  }, []);

  const toggleEq = useCallback(() => {
    setIsEqEnabled(prev => !prev);
  }, []);

  const addToQueue = useCallback((track) => {
    setQueue(prev => [...prev, track]);
  }, []);

  const removeFromQueue = useCallback((index) => {
    setQueue(prev => prev.filter((_, i) => i !== index));
  }, []);

  const clearQueue = useCallback(() => {
    setQueue([]);
  }, []);

  const value = {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    eqGains,
    currentPreset,
    isEqEnabled,
    analyserData,
    aiDspMode,
    bassLevel,
    trebleLevel,
    gaplessEnabled,
    replayGainEnabled,
    sleepTimer,
    sleepTimerRemaining,
    queue,
    activeDspLabel,
    playTrack,
    togglePlayPause,
    seek,
    changeVolume,
    setCurrentTrack,
    setEqBandGain,
    applyPreset,
    toggleEq,
    setAiDspMode,
    setBassLevel,
    setTrebleLevel,
    setGaplessEnabled,
    setReplayGainEnabled,
    setSleepTimer,
    addToQueue,
    removeFromQueue,
    clearQueue,
  };

  return (
    <AudioContext.Provider value={value}>
      {children}
    </AudioContext.Provider>
  );
};

// Format time helper
const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

// Purchase Screen Component
const PurchaseScreen = ({ onClose }) => {
  const { unlockPremium, trialDaysLeft } = usePremium();
  const [processing, setProcessing] = useState(false);
  
  const handlePurchase = () => {
    setProcessing(true);
    // Simulate purchase
    setTimeout(() => {
      unlockPremium();
      setProcessing(false);
    }, 2000);
  };
  
  const features = [
    { icon: Sliders, text: "Égaliseur 20 bandes professionnel" },
    { icon: Waveform, text: "Bass & Treble séparés" },
    { icon: Lightning, text: "Gapless Playback" },
    { icon: Gauge, text: "ReplayGain automatique" },
    { icon: Timer, text: "Sleep Timer" },
    { icon: Queue, text: "Dynamic Queue" },
    { icon: Brain, text: "AI DSP adaptatif" },
    { icon: Sparkle, text: "Playlists intelligentes IA" },
    { icon: Image, text: "Génération de covers IA" },
    { icon: Microphone, text: "Commande vocale" },
  ];
  
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center" style={{ backgroundColor: '#0A0A0F' }} data-testid="purchase-screen">
      <div className="w-full h-full lg:max-w-[540px] lg:h-auto lg:max-h-[90vh] lg:rounded-3xl lg:border lg:border-[#00FFAA]/20 flex flex-col" style={{ backgroundColor: '#0A0A0F' }}>
      {/* Close button */}
      <div className="flex justify-end p-4">
        <button 
          onClick={onClose}
          className="w-10 h-10 flex items-center justify-center rounded-full"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
        >
          <X size={24} className="text-white" />
        </button>
      </div>
      
      <div className="flex-1 overflow-auto px-6 pb-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ 
            background: 'linear-gradient(135deg, #FF00FF, #00FFAA)',
            boxShadow: '0 0 40px rgba(255, 0, 255, 0.5)'
          }}>
            <Crown weight="fill" size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-orbitron font-black mb-2 neon-gradient">{APP_NAME} PREMIUM</h1>
          <p className="text-[#8A8A9A] font-rajdhani">Débloquez toute la puissance audio</p>
        </div>
        
        {/* Trial Banner */}
        <div className="mb-6 p-4 rounded-2xl text-center" style={{ 
          background: 'linear-gradient(135deg, rgba(0, 255, 170, 0.2), rgba(255, 0, 255, 0.2))',
          border: '1px solid rgba(0, 255, 170, 0.3)'
        }}>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Gift weight="fill" size={24} className="text-[#00FFAA]" />
            <span className="text-[#00FFAA] font-orbitron font-bold text-lg">ESSAI GRATUIT</span>
          </div>
          <p className="text-white font-rajdhani text-2xl font-bold">{trialDaysLeft} JOURS</p>
          <p className="text-[#8A8A9A] font-rajdhani text-sm mt-1">Testez toutes les fonctionnalités gratuitement</p>
        </div>
        
        {/* Price */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <CurrencyEur size={48} className="text-[#FF00FF]" style={{ textShadow: '0 0 20px rgba(255, 0, 255, 0.7)' }} />
            <span className="text-6xl font-orbitron font-black text-white" style={{ textShadow: '0 0 30px rgba(255, 0, 255, 0.5)' }}>
              {PREMIUM_PRICE}
            </span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Infinity size={20} className="text-[#00FFAA]" />
            <span className="text-[#00FFAA] font-rajdhani font-semibold">ACCÈS À VIE</span>
          </div>
          <p className="text-[#8A8A9A] font-rajdhani text-sm mt-1">Paiement unique, pas d'abonnement</p>
        </div>
        
        {/* Features */}
        <div className="mb-8">
          <h3 className="text-white font-orbitron font-semibold mb-4 text-center">FONCTIONNALITÉS INCLUSES</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{ backgroundColor: 'rgba(0, 255, 170, 0.05)', border: '1px solid rgba(0, 255, 170, 0.1)' }}
              >
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 255, 170, 0.2)' }}>
                  <feature.icon size={18} className="text-[#00FFAA]" />
                </div>
                <span className="text-white font-rajdhani">{feature.text}</span>
                <Check size={18} className="text-[#00FFAA] ml-auto" />
              </div>
            ))}
          </div>
        </div>
        
        {/* Guarantee */}
        <div className="flex items-center justify-center gap-2 mb-6 text-[#8A8A9A]">
          <ShieldCheck size={20} className="text-[#00FFAA]" />
          <span className="font-rajdhani text-sm">Garantie satisfait ou remboursé 14 jours</span>
        </div>
      </div>
      
      {/* Purchase Button */}
      <div className="p-6 pt-0">
        <button
          onClick={handlePurchase}
          disabled={processing}
          data-testid="unlock-premium-button"
          className="w-full py-5 rounded-2xl font-orbitron font-bold text-xl transition-all active:scale-[0.98] disabled:opacity-70"
          style={{ 
            background: 'linear-gradient(135deg, #FF00FF, #00FFAA)',
            boxShadow: '0 0 40px rgba(255, 0, 255, 0.5), 0 0 80px rgba(0, 255, 170, 0.3)',
            color: 'white'
          }}
        >
          {processing ? (
            <span className="flex items-center justify-center gap-3">
              <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              TRAITEMENT...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-3">
              <Crown weight="fill" size={24} />
              DÉBLOQUER {APP_NAME}
            </span>
          )}
        </button>
        <p className="text-center text-[#8A8A9A] font-rajdhani text-xs mt-3">
          En achetant, vous acceptez les conditions d'utilisation
        </p>
      </div>
      </div>
    </div>
  );
};

// Sleep Timer Modal
const SleepTimerModal = ({ onClose }) => {
  const { sleepTimer, setSleepTimer, sleepTimerRemaining } = useAudio();
  
  return (
    <div className="fixed inset-0 z-[150] flex items-end lg:items-center justify-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
      <div 
        className="w-full max-w-md rounded-t-3xl lg:rounded-3xl p-6"
        style={{ backgroundColor: '#12121A', border: '1px solid rgba(0, 255, 170, 0.2)' }}
        data-testid="sleep-timer-modal"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Timer size={24} className="text-[#FF00FF]" />
            <h3 className="text-white font-orbitron font-bold">SLEEP TIMER</h3>
          </div>
          <button onClick={onClose} className="text-[#8A8A9A]">
            <X size={24} />
          </button>
        </div>
        
        {sleepTimerRemaining && (
          <div className="mb-4 p-3 rounded-xl text-center" style={{ backgroundColor: 'rgba(255, 0, 255, 0.1)', border: '1px solid rgba(255, 0, 255, 0.3)' }}>
            <p className="text-[#FF00FF] font-rajdhani">Timer actif: {formatTime(sleepTimerRemaining)}</p>
            <button 
              onClick={() => setSleepTimer(null)}
              className="text-[#8A8A9A] text-sm font-rajdhani mt-1 underline"
            >
              Annuler
            </button>
          </div>
        )}
        
        <div className="grid grid-cols-3 gap-3">
          {SLEEP_TIMER_OPTIONS.map((option) => (
            <button
              key={option.minutes}
              onClick={() => { setSleepTimer(option.minutes); onClose(); }}
              className="py-4 rounded-xl font-rajdhani font-semibold transition-all"
              style={{ 
                backgroundColor: sleepTimer === option.minutes ? '#00FFAA' : '#1A1A25',
                color: sleepTimer === option.minutes ? '#0A0A0F' : '#8A8A9A',
                border: '1px solid rgba(0, 255, 170, 0.2)'
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Queue Modal
const QueueModal = ({ onClose, tracks }) => {
  const { queue, removeFromQueue, clearQueue, addToQueue, currentTrack } = useAudio();
  
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.85)' }} data-testid="queue-modal">
      <div className="w-full h-full lg:max-w-[600px] lg:h-auto lg:max-h-[85vh] lg:rounded-3xl lg:border lg:border-[#00FFAA]/20 flex flex-col" style={{ backgroundColor: '#0A0A0F' }}>
      <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'rgba(0, 255, 170, 0.2)' }}>
        <div className="flex items-center gap-3">
          <Queue size={24} className="text-[#00FFAA]" />
          <h3 className="text-white font-orbitron font-bold">DYNAMIC QUEUE</h3>
        </div>
        <button onClick={onClose} className="text-[#8A8A9A]">
          <X size={24} />
        </button>
      </div>
      
      <div className="flex-1 overflow-auto p-4">
        {currentTrack && (
          <div className="mb-4">
            <p className="text-[#8A8A9A] text-xs font-rajdhani uppercase tracking-wider mb-2">EN LECTURE</p>
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: 'rgba(0, 255, 170, 0.1)', border: '1px solid rgba(0, 255, 170, 0.3)' }}>
              {currentTrack.cover_url ? (
                <img src={currentTrack.cover_url} alt="" className="w-12 h-12 rounded-lg object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #1A1A25, #12121A)', border: '1px solid rgba(0, 255, 170, 0.2)' }}>
                  <MusicNoteSimple size={20} className="text-[#00FFAA]" />
                </div>
              )}
              <div className="flex-1">
                <p className="text-white font-rajdhani font-semibold">{currentTrack.title}</p>
                <p className="text-[#8A8A9A] text-sm font-rajdhani">{currentTrack.artist}</p>
              </div>
              <Waveform size={20} className="text-[#00FFAA] animate-pulse" />
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between mb-2">
          <p className="text-[#8A8A9A] text-xs font-rajdhani uppercase tracking-wider">À SUIVRE ({queue.length})</p>
          {queue.length > 0 && (
            <button onClick={clearQueue} className="text-[#FF00FF] text-xs font-rajdhani">Vider</button>
          )}
        </div>
        
        {queue.length === 0 ? (
          <div className="text-center py-8">
            <Queue size={48} className="text-[#1A1A25] mx-auto mb-4" />
            <p className="text-[#8A8A9A] font-rajdhani">Queue vide</p>
            <p className="text-[#8A8A9A]/60 text-sm font-rajdhani">Ajoutez des musiques depuis la bibliothèque</p>
          </div>
        ) : (
          <div className="space-y-2">
            {queue.map((track, index) => (
              <div key={index} className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: '#1A1A25' }}>
                <span className="text-[#8A8A9A] text-sm font-rajdhani w-6">{index + 1}</span>
                <img src={track.cover_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-rajdhani text-sm truncate">{track.title}</p>
                  <p className="text-[#8A8A9A] text-xs font-rajdhani truncate">{track.artist}</p>
                </div>
                <button onClick={() => removeFromQueue(index)} className="text-[#FF00FF]">
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
        
        <div className="mt-6">
          <p className="text-[#8A8A9A] text-xs font-rajdhani uppercase tracking-wider mb-2">AJOUTER À LA QUEUE</p>
          <div className="space-y-2 max-h-[200px] overflow-auto">
            {tracks.filter(t => t.id !== currentTrack?.id && !queue.find(q => q.id === t.id)).slice(0, 5).map((track) => (
              <button
                key={track.id}
                onClick={() => addToQueue(track)}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all"
                style={{ backgroundColor: '#1A1A25' }}
              >
                <img src={track.cover_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-rajdhani text-sm truncate">{track.title}</p>
                  <p className="text-[#8A8A9A] text-xs font-rajdhani truncate">{track.artist}</p>
                </div>
                <span className="text-[#00FFAA] text-xs font-rajdhani">+ Ajouter</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

// Equalizer Component (Poweramp style with 20 bands)
const Equalizer = ({ onClose }) => {
  const { 
    eqGains, 
    currentPreset, 
    isEqEnabled, 
    analyserData,
    aiDspMode,
    bassLevel,
    trebleLevel,
    gaplessEnabled,
    replayGainEnabled,
    activeDspLabel,
    currentTrack,
    setEqBandGain, 
    applyPreset, 
    toggleEq,
    setAiDspMode,
    setBassLevel,
    setTrebleLevel,
    setGaplessEnabled,
    setReplayGainEnabled,
  } = useAudio();
  
  const [activeTab, setActiveTab] = useState("eq"); // eq, bass_treble, ai_dsp, settings
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: '#0A0A0F' }} data-testid="equalizer-screen">
      <div className="w-full h-full lg:max-w-[700px] lg:h-auto lg:max-h-[90vh] lg:rounded-3xl lg:border lg:border-[#00FFAA]/20 flex flex-col" style={{ backgroundColor: '#0A0A0F' }}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'rgba(0, 255, 170, 0.2)' }}>
        <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5">
          <CaretLeft size={24} className="text-[#00FFAA]" />
        </button>
        <div className="flex items-center gap-2">
          <Sliders size={20} className="text-[#FF00FF]" />
          <p className="text-white font-orbitron font-semibold">POWERAMP EQ</p>
        </div>
        <button
          onClick={toggleEq}
          className={`px-3 py-1.5 rounded-full text-xs font-rajdhani font-semibold`}
          style={{ 
            backgroundColor: isEqEnabled ? '#00FFAA' : '#1A1A25',
            color: isEqEnabled ? '#0A0A0F' : '#8A8A9A',
            boxShadow: isEqEnabled ? '0 0 15px rgba(0, 255, 170, 0.5)' : 'none'
          }}
        >
          {isEqEnabled ? "ON" : "OFF"}
        </button>
      </div>
      
      {/* Visualizer */}
      <div className="px-4 pt-4">
        <div className="h-16 flex items-end justify-around gap-0.5 rounded-xl p-2" style={{ backgroundColor: '#12121A', border: '1px solid rgba(0, 255, 170, 0.1)' }}>
          {Array.from({ length: 32 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 rounded-t transition-all duration-75"
              style={{ 
                height: `${Math.max(4, (analyserData[i] || 0) / 255 * 100)}%`,
                background: `linear-gradient(to top, #00FFAA, #FF00FF)`,
                opacity: isEqEnabled ? 1 : 0.3
              }}
            />
          ))}
        </div>
      </div>
      
      {/* Tabs */}
      <div className="px-4 pt-4 flex gap-2">
        {[
          { id: "eq", label: "EQ 20-BAND" },
          { id: "bass_treble", label: "BASS/TREBLE" },
          { id: "ai_dsp", label: "AI DSP" },
          { id: "settings", label: "SETTINGS" },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex-1 py-2 rounded-lg font-rajdhani font-semibold text-xs transition-all"
            style={{ 
              backgroundColor: activeTab === tab.id ? (tab.id === 'ai_dsp' ? '#FF00FF' : '#00FFAA') : '#1A1A25',
              color: activeTab === tab.id ? (tab.id === 'ai_dsp' ? 'white' : '#0A0A0F') : '#8A8A9A'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      
      <div className="flex-1 overflow-auto">
        {activeTab === "eq" && (
          <div className="px-4 pt-4 pb-6">
            {/* Presets */}
            <div className="mb-4">
              <p className="text-[#8A8A9A] text-xs uppercase tracking-wider font-rajdhani mb-2">PRESETS</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(EQ_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    onClick={() => applyPreset(key)}
                    className="px-3 py-1.5 rounded-full text-xs font-rajdhani font-medium"
                    style={{ 
                      backgroundColor: currentPreset === key ? '#00FFAA' : '#1A1A25',
                      color: currentPreset === key ? '#0A0A0F' : '#8A8A9A',
                      boxShadow: currentPreset === key ? '0 0 10px rgba(0, 255, 170, 0.5)' : 'none'
                    }}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
            
            {/* 20-Band EQ */}
            <div className="h-[280px] flex">
              <div className="flex flex-col justify-between text-[#8A8A9A] text-[9px] font-rajdhani pr-1 py-2">
                <span>+12</span>
                <span>0</span>
                <span>-12</span>
              </div>
              <div className="flex-1 flex items-stretch justify-between gap-0.5">
                {EQ_BANDS_32.map((band, index) => (
                  <div key={band.freq} className="flex flex-col items-center flex-1">
                    <span className={`text-[8px] font-rajdhani mb-1 ${
                      (eqGains[index] || 0) > 0 ? "text-[#00FFAA]" : (eqGains[index] || 0) < 0 ? "text-[#FF00FF]" : "text-[#8A8A9A]"
                    }`}>
                      {(eqGains[index] || 0) > 0 ? "+" : ""}{eqGains[index] || 0}
                    </span>
                    <div className="flex-1 relative w-full flex justify-center">
                      <div className="absolute inset-y-0 w-0.5 rounded-full" style={{ backgroundColor: 'rgba(0, 255, 170, 0.2)' }} />
                      <input
                        type="range"
                        min="-12"
                        max="12"
                        value={eqGains[index] || 0}
                        onChange={(e) => setEqBandGain(index, parseInt(e.target.value))}
                        disabled={!isEqEnabled}
                        className="eq-slider"
                      />
                    </div>
                    <span className="text-[7px] text-[#8A8A9A] font-rajdhani mt-1">{band.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {activeTab === "bass_treble" && (
          <div className="px-4 pt-6 pb-6">
            <div className="space-y-8">
              {/* Bass Control */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'rgba(255, 0, 255, 0.2)' }}>
                      <SpeakerHigh size={24} className="text-[#FF00FF]" />
                    </div>
                    <div>
                      <p className="text-white font-orbitron font-bold">BASS</p>
                      <p className="text-[#8A8A9A] text-sm font-rajdhani">Fréquences basses</p>
                    </div>
                  </div>
                  <span className="text-2xl font-orbitron font-bold" style={{ color: bassLevel > 0 ? '#FF00FF' : bassLevel < 0 ? '#00FFAA' : '#8A8A9A' }}>
                    {bassLevel > 0 ? '+' : ''}{bassLevel}
                  </span>
                </div>
                <input
                  type="range"
                  min="-12"
                  max="12"
                  value={bassLevel}
                  onChange={(e) => setBassLevel(parseInt(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer"
                  style={{ background: `linear-gradient(to right, #FF00FF ${(bassLevel + 12) / 24 * 100}%, rgba(255, 0, 255, 0.2) ${(bassLevel + 12) / 24 * 100}%)` }}
                  data-testid="bass-slider"
                />
              </div>
              
              {/* Treble Control */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 255, 170, 0.2)' }}>
                      <Waveform size={24} className="text-[#00FFAA]" />
                    </div>
                    <div>
                      <p className="text-white font-orbitron font-bold">TREBLE</p>
                      <p className="text-[#8A8A9A] text-sm font-rajdhani">Fréquences hautes</p>
                    </div>
                  </div>
                  <span className="text-2xl font-orbitron font-bold" style={{ color: trebleLevel > 0 ? '#00FFAA' : trebleLevel < 0 ? '#FF00FF' : '#8A8A9A' }}>
                    {trebleLevel > 0 ? '+' : ''}{trebleLevel}
                  </span>
                </div>
                <input
                  type="range"
                  min="-12"
                  max="12"
                  value={trebleLevel}
                  onChange={(e) => setTrebleLevel(parseInt(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer"
                  style={{ background: `linear-gradient(to right, #00FFAA ${(trebleLevel + 12) / 24 * 100}%, rgba(0, 255, 170, 0.2) ${(trebleLevel + 12) / 24 * 100}%)` }}
                  data-testid="treble-slider"
                />
              </div>
              
              {/* Quick presets */}
              <div>
                <p className="text-[#8A8A9A] text-xs uppercase tracking-wider font-rajdhani mb-3">PRESETS RAPIDES</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Neutral", bass: 0, treble: 0 },
                    { label: "Bass+", bass: 6, treble: 0 },
                    { label: "Treble+", bass: 0, treble: 6 },
                    { label: "V-Shape", bass: 4, treble: 4 },
                    { label: "Warm", bass: 3, treble: -2 },
                    { label: "Bright", bass: -2, treble: 4 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => { setBassLevel(preset.bass); setTrebleLevel(preset.treble); }}
                      className="py-3 rounded-xl font-rajdhani font-semibold text-sm"
                      style={{ backgroundColor: '#1A1A25', color: '#8A8A9A', border: '1px solid rgba(0, 255, 170, 0.1)' }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === "ai_dsp" && (
          <div className="px-4 pt-6 pb-6">
            <p className="text-[#8A8A9A] text-xs uppercase tracking-wider font-rajdhani mb-4">
              ADAPTIVE DSP - Ajustement en temps réel par IA
            </p>
            
            {/* Active DSP Status */}
            {activeDspLabel && aiDspMode !== "off" && (
              <div 
                data-testid="dsp-status-card"
                className="mb-4 p-4 rounded-xl"
                style={{ 
                  background: 'linear-gradient(135deg, rgba(255, 0, 255, 0.15), rgba(0, 255, 170, 0.1))',
                  border: '1px solid rgba(255, 0, 255, 0.4)',
                  boxShadow: '0 0 20px rgba(255, 0, 255, 0.2)'
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Brain size={18} className="text-[#FF00FF]" style={{ animation: 'pulse 2s ease-in-out infinite' }} />
                  <span className="text-[#FF00FF] font-orbitron font-bold text-sm">{activeDspLabel}</span>
                  <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: 'rgba(255, 0, 255, 0.3)', color: '#FF00FF' }}>EN TEMPS RÉEL</span>
                </div>
                <p className="text-[#8A8A9A] text-xs font-rajdhani">
                  {aiDspMode === "adaptive" && currentTrack?.genre
                    ? `Profil ${currentTrack.genre} actif. Sub-bass ${GENRE_DSP_PROFILES[currentTrack.genre]?.bass > 0 ? '+' : ''}${GENRE_DSP_PROFILES[currentTrack.genre]?.bass || 0}dB, Brillance ${GENRE_DSP_PROFILES[currentTrack.genre]?.treble > 0 ? '+' : ''}${GENRE_DSP_PROFILES[currentTrack.genre]?.treble || 0}dB + courbe EQ 20 bandes.`
                    : aiDspMode === "night" ? "Bass -4dB, Treble -2dB. Son adouci pour protéger vos oreilles la nuit."
                    : aiDspMode === "clarity" ? "Voix +9dB (2-5kHz), Mid-cut -4dB (315Hz). Paroles ultra-claires."
                    : aiDspMode === "immersive" ? "Sub-bass +10dB (20-80Hz), Brillance +7dB (8-16kHz). Son large et profond."
                    : "IA active sur le traitement audio."}
                </p>
              </div>
            )}
            
            <div className="space-y-3">
              {AI_DSP_MODES.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setAiDspMode(mode.id)}
                  data-testid={`ai-dsp-${mode.id}`}
                  className="w-full p-4 rounded-xl text-left transition-all"
                  style={{ 
                    backgroundColor: aiDspMode === mode.id ? '#1A1A25' : '#12121A',
                    border: `1px solid ${aiDspMode === mode.id ? (mode.id === 'off' ? '#8A8A9A' : '#FF00FF') : 'rgba(255, 0, 255, 0.2)'}`,
                    boxShadow: aiDspMode === mode.id && mode.id !== 'off' ? '0 0 20px rgba(255, 0, 255, 0.3)' : 'none'
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: mode.id === 'off' ? 'rgba(138, 138, 154, 0.2)' : 'rgba(255, 0, 255, 0.2)' }}>
                      <mode.icon size={20} className={mode.id === 'off' ? "text-[#8A8A9A]" : "text-[#FF00FF]"} />
                    </div>
                    <div className="flex-1">
                      <span className="text-white font-rajdhani font-semibold">{mode.name}</span>
                      <p className="text-[#8A8A9A] text-sm font-rajdhani">{mode.description}</p>
                    </div>
                    {aiDspMode === mode.id && mode.id !== "off" && (
                      <span className="px-2 py-1 rounded text-xs bg-[#FF00FF] text-white font-rajdhani font-bold" style={{ animation: 'pulse 2s ease-in-out infinite' }}>ACTIVE</span>
                    )}
                    {aiDspMode === mode.id && mode.id === "off" && (
                      <span className="px-2 py-1 rounded text-xs bg-[#8A8A9A]/30 text-[#8A8A9A] font-rajdhani">OFF</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
            
            {/* AI Info */}
            <div className="mt-6 p-4 rounded-xl" style={{ backgroundColor: 'rgba(255, 0, 255, 0.1)', border: '1px solid rgba(255, 0, 255, 0.2)' }}>
              <div className="flex items-center gap-2 mb-2">
                <Brain size={20} className="text-[#FF00FF]" />
                <span className="text-white font-rajdhani font-semibold">Rôle de l'IA dans NIDALUM</span>
              </div>
              <p className="text-[#8A8A9A] text-sm font-rajdhani leading-relaxed">
                L'IA <strong className="text-[#FF00FF]">ne génère pas</strong> de musique. Elle optimise votre expérience audio en temps réel : ajustement adaptatif selon le genre, réduction de fatigue auditive (Night Mode), clarification vocale (Clarity+) et spatialisation (Immersive).
              </p>
            </div>
          </div>
        )}
        
        {activeTab === "settings" && (
          <div className="px-4 pt-6 pb-6 space-y-4">
            {/* Gapless Playback */}
            <div className="flex items-center justify-between p-4 rounded-xl" style={{ backgroundColor: '#12121A', border: '1px solid rgba(0, 255, 170, 0.1)' }}>
              <div className="flex items-center gap-3">
                <Lightning size={24} className="text-[#00FFAA]" />
                <div>
                  <p className="text-white font-rajdhani font-semibold">Gapless Playback</p>
                  <p className="text-[#8A8A9A] text-xs font-rajdhani">Lecture sans interruption</p>
                </div>
              </div>
              <button
                onClick={() => setGaplessEnabled(!gaplessEnabled)}
                className="w-12 h-6 rounded-full transition-all"
                style={{ 
                  backgroundColor: gaplessEnabled ? '#00FFAA' : '#1A1A25',
                  boxShadow: gaplessEnabled ? '0 0 10px rgba(0, 255, 170, 0.5)' : 'none'
                }}
                data-testid="gapless-toggle"
              >
                <div 
                  className="w-5 h-5 rounded-full transition-all"
                  style={{ 
                    backgroundColor: gaplessEnabled ? '#0A0A0F' : '#8A8A9A',
                    transform: gaplessEnabled ? 'translateX(26px)' : 'translateX(2px)'
                  }}
                />
              </button>
            </div>
            
            {/* ReplayGain */}
            <div className="flex items-center justify-between p-4 rounded-xl" style={{ backgroundColor: '#12121A', border: '1px solid rgba(0, 255, 170, 0.1)' }}>
              <div className="flex items-center gap-3">
                <Gauge size={24} className="text-[#FF00FF]" />
                <div>
                  <p className="text-white font-rajdhani font-semibold">ReplayGain</p>
                  <p className="text-[#8A8A9A] text-xs font-rajdhani">Normalisation du volume</p>
                </div>
              </div>
              <button
                onClick={() => setReplayGainEnabled(!replayGainEnabled)}
                className="w-12 h-6 rounded-full transition-all"
                style={{ 
                  backgroundColor: replayGainEnabled ? '#FF00FF' : '#1A1A25',
                  boxShadow: replayGainEnabled ? '0 0 10px rgba(255, 0, 255, 0.5)' : 'none'
                }}
                data-testid="replaygain-toggle"
              >
                <div 
                  className="w-5 h-5 rounded-full transition-all"
                  style={{ 
                    backgroundColor: replayGainEnabled ? 'white' : '#8A8A9A',
                    transform: replayGainEnabled ? 'translateX(26px)' : 'translateX(2px)'
                  }}
                />
              </button>
            </div>
            
            {/* Info */}
            <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(0, 255, 170, 0.05)', border: '1px solid rgba(0, 255, 170, 0.1)' }}>
              <p className="text-[#8A8A9A] text-sm font-rajdhani">
                <strong className="text-[#00FFAA]">Gapless:</strong> Enchaîne les pistes sans silence entre elles.
              </p>
              <p className="text-[#8A8A9A] text-sm font-rajdhani mt-2">
                <strong className="text-[#FF00FF]">ReplayGain:</strong> Équilibre le volume entre les différentes pistes.
              </p>
            </div>
          </div>
        )}
      </div>
      
      {/* Reset */}
      <div className="px-4 pb-6">
        <button
          onClick={() => applyPreset("flat")}
          className="w-full py-3 rounded-xl font-rajdhani font-semibold text-[#8A8A9A]"
          style={{ backgroundColor: '#1A1A25', border: '1px solid rgba(0, 255, 170, 0.2)' }}
        >
          RESET TO FLAT
        </button>
      </div>
      </div>
    </div>
  );
};

// Lyrics Display Component
const LyricsDisplay = ({ lyrics, isLoading }) => {
  const parsedLyrics = lyrics ? lyrics.split('\n').map((line, index) => ({
    text: line,
    index,
    isSection: line.startsWith('[') && line.endsWith(']'),
  })) : [];
  
  return (
    <div className="w-full h-full overflow-y-auto scrollbar-thin px-2" data-testid="lyrics-display">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-full">
          <div className="w-8 h-8 border-2 border-[#00FFAA]/30 border-t-[#00FFAA] rounded-full animate-spin mb-4" />
          <p className="text-[#8A8A9A] font-rajdhani">Chargement des paroles...</p>
        </div>
      ) : parsedLyrics.length > 0 ? (
        <div className="space-y-3 py-4">
          {parsedLyrics.map((line, index) => (
            <p 
              key={index}
              className={`transition-all duration-300 ${
                line.isSection 
                  ? "text-sm font-orbitron font-semibold mt-6 mb-2" 
                  : line.text.trim() === ""
                    ? "h-4"
                    : "text-base font-rajdhani leading-relaxed text-white/80"
              }`}
              style={line.isSection ? { color: '#FF00FF', textShadow: '0 0 10px rgba(255, 0, 255, 0.5)' } : {}}
            >
              {line.text}
            </p>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <TextAa size={48} className="text-[#1A1A25] mb-4" />
          <p className="text-[#8A8A9A] font-rajdhani">Paroles non disponibles</p>
        </div>
      )}
    </div>
  );
};

// Mini Player Component
const MiniPlayer = ({ onExpand }) => {
  const { currentTrack, isPlaying, togglePlayPause, currentTime, duration, activeDspLabel } = useAudio();
  
  if (!currentTrack) return null;
  
  const progress = duration ? (currentTime / duration) * 100 : 0;
  
  return (
    <div data-testid="mini-player" className="fixed bottom-[88px] lg:bottom-4 left-0 lg:left-[240px] w-full lg:w-[calc(100%-240px)] z-40 px-3 lg:px-6">
      <div 
        className="rounded-2xl p-3 lg:p-4 cursor-pointer glass-neon lg:max-w-[900px]"
        onClick={onExpand}
        style={{ backgroundColor: 'rgba(10, 10, 15, 0.9)', border: '1px solid rgba(0, 255, 170, 0.3)' }}
      >
        <div className="flex items-center gap-3">
          {currentTrack.cover_url ? (
            <img 
              src={currentTrack.cover_url} 
              alt={currentTrack.title}
              className="w-12 h-12 rounded-xl object-cover"
              style={{ boxShadow: '0 0 15px rgba(0, 255, 170, 0.3)' }}
            />
          ) : (
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #1A1A25, #12121A)', border: '1px solid rgba(0, 255, 170, 0.2)', boxShadow: '0 0 15px rgba(0, 255, 170, 0.3)' }}>
              <MusicNoteSimple size={22} className="text-[#00FFAA]" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm truncate font-rajdhani">{currentTrack.title}</p>
            <div className="flex items-center gap-2">
              <p className="text-[#8A8A9A] text-xs truncate font-rajdhani">{currentTrack.artist}</p>
              {activeDspLabel && isPlaying && (
                <span 
                  data-testid="mini-dsp-badge"
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-rajdhani font-bold shrink-0"
                  style={{ 
                    background: 'linear-gradient(135deg, rgba(255, 0, 255, 0.3), rgba(0, 255, 170, 0.2))',
                    border: '1px solid rgba(255, 0, 255, 0.4)',
                    color: '#FF00FF',
                    animation: 'pulse 2s ease-in-out infinite'
                  }}
                >
                  <Brain size={10} /> IA
                </span>
              )}
            </div>
          </div>
          <button
            data-testid="mini-player-play-pause"
            onClick={(e) => {
              e.stopPropagation();
              togglePlayPause();
            }}
            className="w-10 h-10 flex items-center justify-center rounded-full active:scale-95 transition-transform"
            style={{ 
              background: 'linear-gradient(135deg, #00FFAA, #00CC88)',
              boxShadow: '0 0 20px rgba(0, 255, 170, 0.5)'
            }}
          >
            {isPlaying ? <Pause weight="fill" size={20} className="text-[#0A0A0F]" /> : <Play weight="fill" size={20} className="text-[#0A0A0F]" />}
          </button>
        </div>
        <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(0, 255, 170, 0.2)' }}>
          <div 
            className="h-full transition-all duration-100"
            style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #00FFAA, #FF00FF)' }}
          />
        </div>
      </div>
    </div>
  );
};

// Full Screen Player
const FullScreenPlayer = ({ onClose, tracks }) => {
  const { 
    currentTrack, 
    isPlaying, 
    togglePlayPause, 
    currentTime, 
    duration, 
    seek,
    volume,
    changeVolume,
    playTrack,
    isEqEnabled,
    sleepTimerRemaining,
    queue,
    activeDspLabel,
    aiDspMode,
    analyserData,
  } = useAudio();
  
  const [showLyrics, setShowLyrics] = useState(false);
  const [showEqualizer, setShowEqualizer] = useState(false);
  const [showSleepTimer, setShowSleepTimer] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [lyrics, setLyrics] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loadingLyrics, setLoadingLyrics] = useState(false);
  
  useEffect(() => {
    if (currentTrack) {
      checkFavorite();
      fetchLyrics();
    }
  }, [currentTrack]);
  
  const checkFavorite = async () => {
    if (!currentTrack) return;
    try {
      const res = await axios.get(`${API}/favorites/check/${currentTrack.id}`);
      setIsFavorite(res.data.is_favorite);
    } catch (err) {
      console.error(err);
    }
  };
  
  const toggleFavorite = async () => {
    if (!currentTrack) return;
    try {
      if (isFavorite) {
        await axios.delete(`${API}/favorites/${currentTrack.id}`);
        setIsFavorite(false);
      } else {
        await axios.post(`${API}/favorites/${currentTrack.id}`);
        setIsFavorite(true);
      }
    } catch (err) {
      console.error(err);
    }
  };
  
  const fetchLyrics = async () => {
    if (!currentTrack) return;
    setLoadingLyrics(true);
    try {
      const res = await axios.get(`${API}/tracks/${currentTrack.id}/lyrics`);
      setLyrics(res.data.lyrics);
    } catch (err) {
      setLyrics(null);
    }
    setLoadingLyrics(false);
  };
  
  const playNext = () => {
    if (!tracks || !currentTrack) return;
    const currentIndex = tracks.findIndex(t => t.id === currentTrack.id);
    const nextIndex = (currentIndex + 1) % tracks.length;
    playTrack(tracks[nextIndex]);
    setLyrics(null);
  };
  
  const playPrevious = () => {
    if (!tracks || !currentTrack) return;
    const currentIndex = tracks.findIndex(t => t.id === currentTrack.id);
    const prevIndex = (currentIndex - 1 + tracks.length) % tracks.length;
    playTrack(tracks[prevIndex]);
    setLyrics(null);
  };
  
  if (!currentTrack) return null;
  
  if (showEqualizer) return <Equalizer onClose={() => setShowEqualizer(false)} />;
  if (showSleepTimer) return <SleepTimerModal onClose={() => setShowSleepTimer(false)} />;
  if (showQueue) return <QueueModal onClose={() => setShowQueue(false)} tracks={tracks} />;
  
  const progress = duration ? (currentTime / duration) * 100 : 0;
  const VolumeIcon = volume === 0 ? SpeakerNone : volume < 0.5 ? SpeakerLow : SpeakerHigh;
  
  return (
    <div className="fixed inset-0 z-50 flex flex-col lg:flex-row" style={{ backgroundColor: '#0A0A0F' }} data-testid="full-screen-player">
      {/* Mobile Header */}
      <div className="flex items-center justify-between p-4 lg:hidden">
        <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5">
          <CaretLeft size={24} className="text-[#00FFAA]" />
        </button>
        <div className="flex items-center gap-2">
          {sleepTimerRemaining && (
            <span className="text-[#FF00FF] text-xs font-rajdhani flex items-center gap-1">
              <Timer size={14} /> {formatTime(sleepTimerRemaining)}
            </span>
          )}
          <p className="text-[#8A8A9A] text-xs uppercase tracking-[0.2em] font-orbitron">NOW PLAYING</p>
        </div>
        <button onClick={() => setShowEqualizer(true)} className="w-10 h-10 flex items-center justify-center rounded-full" style={{ color: isEqEnabled ? '#00FFAA' : '#8A8A9A' }}>
          <Sliders size={20} />
        </button>
      </div>
      
      {/* Desktop: Left panel - Cover art */}
      <div className="hidden lg:flex lg:w-1/2 lg:items-center lg:justify-center lg:p-12 lg:relative">
        <button onClick={onClose} className="absolute top-6 left-6 w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5">
          <CaretLeft size={24} className="text-[#00FFAA]" />
        </button>
        <div className="text-center">
          <div className="relative inline-block">
            {currentTrack.cover_url ? (
              <img 
                src={currentTrack.cover_url}
                alt={currentTrack.title}
                className="w-full max-w-[400px] aspect-square rounded-3xl object-cover mx-auto"
                style={{ boxShadow: activeDspLabel ? '0 0 60px rgba(255, 0, 255, 0.4), 0 0 120px rgba(0, 255, 170, 0.2)' : '0 0 60px rgba(0, 255, 170, 0.3), 0 0 120px rgba(255, 0, 255, 0.15)' }}
              />
            ) : (
              <div 
                className="w-full max-w-[400px] aspect-square rounded-3xl flex items-center justify-center mx-auto"
                style={{ background: 'linear-gradient(135deg, #12121A, #1A1A25)', border: '1px solid rgba(0, 255, 170, 0.2)', boxShadow: activeDspLabel ? '0 0 60px rgba(255, 0, 255, 0.4)' : '0 0 60px rgba(0, 255, 170, 0.3)' }}
              >
                <MusicNoteSimple size={100} className="text-[#00FFAA]/30" />
              </div>
            )}
            {/* Desktop IA Active badge */}
            {activeDspLabel && isPlaying && (
              <div 
                data-testid="desktop-dsp-badge"
                className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-2 rounded-full"
                style={{
                  background: 'linear-gradient(135deg, rgba(255, 0, 255, 0.85), rgba(0, 255, 170, 0.65))',
                  boxShadow: '0 0 25px rgba(255, 0, 255, 0.5), 0 0 50px rgba(0, 255, 170, 0.3)',
                  animation: 'pulse 2s ease-in-out infinite'
                }}
              >
                <Brain size={16} className="text-white" />
                <span className="text-white text-xs font-orbitron font-bold tracking-wider">{activeDspLabel}</span>
              </div>
            )}
          </div>
          
          {/* Desktop waveform */}
          {isPlaying && (
            <div className="flex items-end justify-center gap-[3px] mt-6 h-10" data-testid="desktop-waveform">
              {Array.from({ length: 32 }).map((_, i) => {
                const val = analyserData[i % analyserData.length] || 0;
                const height = Math.max(3, (val / 255) * 40);
                const color = activeDspLabel ?
                  `hsl(${280 + (i * 3)}, 100%, ${50 + (val / 255) * 30}%)` :
                  `rgba(0, 255, 170, ${0.3 + (val / 255) * 0.7})`;
                return (
                  <div
                    key={i}
                    className="rounded-full transition-all duration-75"
                    style={{ width: 3, height: `${height}px`, backgroundColor: color, boxShadow: activeDspLabel ? `0 0 4px ${color}` : 'none' }}
                  />
                );
              })}
            </div>
          )}
          
          <div className="mt-8">
            <h2 className="text-white text-3xl font-orbitron font-bold tracking-tight truncate">{currentTrack.title}</h2>
            <p className="text-[#8A8A9A] font-rajdhani text-lg mt-2">{currentTrack.artist}</p>
            <p className="text-[#FF00FF] text-sm font-rajdhani mt-1">{currentTrack.album}</p>
          </div>
        </div>
      </div>
      
      {/* Desktop: Right panel - Controls + lyrics */}
      <div className="hidden lg:flex lg:w-1/2 lg:flex-col lg:justify-center lg:px-12 lg:py-8" style={{ borderLeft: '1px solid rgba(0, 255, 170, 0.1)' }}>
        {/* Desktop header bar */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            {sleepTimerRemaining && (
              <span className="text-[#FF00FF] text-xs font-rajdhani flex items-center gap-1">
                <Timer size={14} /> {formatTime(sleepTimerRemaining)}
              </span>
            )}
            <p className="text-[#8A8A9A] text-xs uppercase tracking-[0.2em] font-orbitron">NOW PLAYING</p>
          </div>
          <button onClick={() => setShowEqualizer(true)} className="w-10 h-10 flex items-center justify-center rounded-full" style={{ color: isEqEnabled ? '#00FFAA' : '#8A8A9A' }}>
            <Sliders size={20} />
          </button>
        </div>
        
        {/* Desktop lyrics or empty space */}
        {showLyrics && lyrics ? (
          <div className="flex-1 mb-6 max-h-[40vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-orbitron font-semibold" style={{ color: '#FF00FF' }}>LYRICS</h3>
            </div>
            <LyricsDisplay lyrics={lyrics} isLoading={loadingLyrics} />
          </div>
        ) : (
          <div className="flex-1" />
        )}
        
        {/* Desktop extra controls */}
        <div className="flex items-center justify-center gap-6 mb-4">
          <button onClick={() => setShowSleepTimer(true)} className="text-[#8A8A9A] hover:text-[#FF00FF] transition-colors"><Timer size={20} /></button>
          <button onClick={() => setShowQueue(true)} className="relative text-[#8A8A9A] hover:text-[#00FFAA] transition-colors">
            <Queue size={20} />
            {queue.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#00FFAA] text-[#0A0A0F] text-[10px] font-bold flex items-center justify-center">{queue.length}</span>}
          </button>
        </div>
        
        {/* Desktop progress */}
        <div className="mb-6">
          <input type="range" min="0" max={duration || 0} value={currentTime} onChange={(e) => seek(parseFloat(e.target.value))} className="w-full h-1 rounded-full appearance-none cursor-pointer" style={{ background: `linear-gradient(to right, #00FFAA ${progress}%, rgba(0, 255, 170, 0.2) ${progress}%)` }} />
          <div className="flex justify-between mt-2 text-xs text-[#8A8A9A] font-rajdhani">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
        
        {/* Desktop main controls */}
        <div className="flex items-center justify-center gap-10 mb-6">
          <button onClick={playPrevious} className="w-14 h-14 flex items-center justify-center text-white hover:text-[#00FFAA] transition-colors"><SkipBack weight="fill" size={30} /></button>
          <button onClick={togglePlayPause} className="w-20 h-20 flex items-center justify-center rounded-full" style={{ background: 'linear-gradient(135deg, #00FFAA, #00CC88)', boxShadow: '0 0 30px rgba(0, 255, 170, 0.6)' }}>
            {isPlaying ? <Pause weight="fill" size={36} className="text-[#0A0A0F]" /> : <Play weight="fill" size={36} className="text-[#0A0A0F]" />}
          </button>
          <button onClick={playNext} className="w-14 h-14 flex items-center justify-center text-white hover:text-[#00FFAA] transition-colors"><SkipForward weight="fill" size={30} /></button>
        </div>
        
        {/* Desktop secondary controls */}
        <div className="flex items-center justify-between">
          <button onClick={toggleFavorite} className="w-10 h-10 flex items-center justify-center rounded-full" style={isFavorite ? { color: '#FF00FF' } : { color: '#8A8A9A' }}>
            <Heart weight={isFavorite ? "fill" : "regular"} size={24} />
          </button>
          <div className="flex items-center gap-2 flex-1 mx-4">
            <VolumeIcon size={20} className="text-[#8A8A9A]" />
            <input type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => changeVolume(parseFloat(e.target.value))} className="flex-1 h-1 rounded-full appearance-none cursor-pointer" />
          </div>
          <button onClick={() => setShowLyrics(!showLyrics)} className="w-10 h-10 flex items-center justify-center rounded-full" style={showLyrics ? { color: '#00FFAA' } : { color: '#8A8A9A' }}>
            <TextAa size={24} />
          </button>
        </div>
      </div>
      
      {/* Mobile: Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 overflow-hidden lg:hidden">
        {showLyrics ? (
          <div className="w-full h-full max-h-[55vh]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-orbitron font-semibold" style={{ color: '#FF00FF' }}>LYRICS</h3>
              <p className="text-[#8A8A9A] text-sm font-rajdhani">{currentTrack.title}</p>
            </div>
            <LyricsDisplay lyrics={lyrics} isLoading={loadingLyrics} />
          </div>
        ) : (
          <>
            <div className="relative">
              {currentTrack.cover_url ? (
                <img 
                  src={currentTrack.cover_url}
                  alt={currentTrack.title}
                  className="w-full max-w-[280px] aspect-square rounded-3xl object-cover"
                  style={{ boxShadow: activeDspLabel ? '0 0 50px rgba(255, 0, 255, 0.4), 0 0 80px rgba(0, 255, 170, 0.2)' : '0 0 40px rgba(0, 255, 170, 0.3), 0 0 80px rgba(255, 0, 255, 0.2)' }}
                />
              ) : (
                <div 
                  className="w-full max-w-[280px] aspect-square rounded-3xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #12121A, #1A1A25)', border: '1px solid rgba(0, 255, 170, 0.2)', boxShadow: activeDspLabel ? '0 0 50px rgba(255, 0, 255, 0.4)' : '0 0 40px rgba(0, 255, 170, 0.3)' }}
                >
                  <MusicNoteSimple size={80} className="text-[#00FFAA]/30" />
                </div>
              )}
              {/* IA Active badge overlay */}
              {activeDspLabel && isPlaying && (
                <div 
                  data-testid="dsp-active-badge"
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-1.5 rounded-full"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 0, 255, 0.8), rgba(0, 255, 170, 0.6))',
                    boxShadow: '0 0 20px rgba(255, 0, 255, 0.5), 0 0 40px rgba(0, 255, 170, 0.3)',
                    animation: 'pulse 2s ease-in-out infinite'
                  }}
                >
                  <Brain size={14} className="text-white" />
                  <span className="text-white text-[10px] font-orbitron font-bold tracking-wider">{activeDspLabel}</span>
                </div>
              )}
            </div>
            
            {/* Real-time waveform visualizer */}
            {isPlaying && (
              <div className="flex items-end justify-center gap-[3px] mt-4 h-8" data-testid="waveform-visualizer">
                {Array.from({ length: 24 }).map((_, i) => {
                  const val = analyserData[i % analyserData.length] || 0;
                  const height = Math.max(3, (val / 255) * 32);
                  const color = activeDspLabel ? 
                    `hsl(${280 + (i * 4)}, 100%, ${50 + (val / 255) * 30}%)` : 
                    `rgba(0, 255, 170, ${0.3 + (val / 255) * 0.7})`;
                  return (
                    <div
                      key={i}
                      className="rounded-full transition-all duration-75"
                      style={{
                        width: 3,
                        height: `${height}px`,
                        backgroundColor: color,
                        boxShadow: activeDspLabel ? `0 0 4px ${color}` : 'none',
                      }}
                    />
                  );
                })}
              </div>
            )}
            
            <div className="mt-6 text-center w-full">
              <h2 className="text-white text-2xl font-orbitron font-bold tracking-tight truncate">
                {currentTrack.title}
              </h2>
              <p className="text-[#8A8A9A] font-rajdhani mt-1">{currentTrack.artist}</p>
              <p className="text-[#FF00FF] text-sm font-rajdhani mt-1">{currentTrack.album}</p>
            </div>
          </>
        )}
      </div>
      
      {/* Mobile: Controls */}
      <div className="px-6 pb-8 lg:hidden">
        {/* Extra controls */}
        <div className="flex items-center justify-center gap-6 mb-4">
          <button onClick={() => setShowSleepTimer(true)} className="text-[#8A8A9A] hover:text-[#FF00FF] transition-colors">
            <Timer size={20} />
          </button>
          <button onClick={() => setShowQueue(true)} className="relative text-[#8A8A9A] hover:text-[#00FFAA] transition-colors">
            <Queue size={20} />
            {queue.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#00FFAA] text-[#0A0A0F] text-[10px] font-bold flex items-center justify-center">
                {queue.length}
              </span>
            )}
          </button>
        </div>
        
        {/* Progress bar */}
        <div className="mb-4">
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={(e) => seek(parseFloat(e.target.value))}
            className="w-full h-1 rounded-full appearance-none cursor-pointer"
            style={{ background: `linear-gradient(to right, #00FFAA ${progress}%, rgba(0, 255, 170, 0.2) ${progress}%)` }}
          />
          <div className="flex justify-between mt-2 text-xs text-[#8A8A9A] font-rajdhani">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
        
        {/* Main controls */}
        <div className="flex items-center justify-center gap-8 mb-6">
          <button onClick={playPrevious} className="w-12 h-12 flex items-center justify-center text-white active:scale-95 transition-transform hover:text-[#00FFAA]">
            <SkipBack weight="fill" size={28} />
          </button>
          <button
            onClick={togglePlayPause}
            className="w-16 h-16 flex items-center justify-center rounded-full active:scale-95 transition-transform"
            style={{ background: 'linear-gradient(135deg, #00FFAA, #00CC88)', boxShadow: '0 0 30px rgba(0, 255, 170, 0.6)' }}
          >
            {isPlaying ? <Pause weight="fill" size={32} className="text-[#0A0A0F]" /> : <Play weight="fill" size={32} className="text-[#0A0A0F]" />}
          </button>
          <button onClick={playNext} className="w-12 h-12 flex items-center justify-center text-white active:scale-95 transition-transform hover:text-[#00FFAA]">
            <SkipForward weight="fill" size={28} />
          </button>
        </div>
        
        {/* Secondary controls */}
        <div className="flex items-center justify-between">
          <button onClick={toggleFavorite} className="w-10 h-10 flex items-center justify-center rounded-full" style={isFavorite ? { color: '#FF00FF' } : { color: '#8A8A9A' }}>
            <Heart weight={isFavorite ? "fill" : "regular"} size={24} />
          </button>
          <div className="flex items-center gap-2 flex-1 mx-4">
            <VolumeIcon size={20} className="text-[#8A8A9A]" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => changeVolume(parseFloat(e.target.value))}
              className="flex-1 h-1 rounded-full appearance-none cursor-pointer"
            />
          </div>
          <button onClick={() => setShowLyrics(!showLyrics)} className="w-10 h-10 flex items-center justify-center rounded-full" style={showLyrics ? { color: '#00FFAA' } : { color: '#8A8A9A' }}>
            <TextAa size={24} />
          </button>
        </div>
      </div>
    </div>
  );
};

// Track Item Component
const TrackItem = ({ track, index, onPlay, onAddToQueue }) => {
  const { addToQueue } = useAudio();
  
  return (
    <div 
      data-testid={`track-item-${track.id}`}
      className="flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer group"
      style={{ backgroundColor: 'transparent' }}
    >
      <span className="w-6 text-[#8A8A9A] text-sm font-rajdhani">{index + 1}</span>
      {track.cover_url ? (
        <img 
          src={track.cover_url} 
          alt={track.title}
          onClick={() => onPlay(track)}
          className="w-12 h-12 rounded-lg object-cover cursor-pointer"
          style={{ boxShadow: '0 0 10px rgba(0, 255, 170, 0.2)' }}
        />
      ) : (
        <div 
          onClick={() => onPlay(track)}
          className="w-12 h-12 rounded-lg flex items-center justify-center cursor-pointer"
          style={{ background: 'linear-gradient(135deg, #1A1A25, #12121A)', border: '1px solid rgba(0, 255, 170, 0.2)' }}
        >
          <MusicNoteSimple size={20} className="text-[#00FFAA]" />
        </div>
      )}
      <div className="flex-1 min-w-0" onClick={() => onPlay(track)}>
        <p className="text-white font-semibold text-sm truncate font-rajdhani">{track.title}</p>
        <div className="flex items-center gap-2">
          <p className="text-[#8A8A9A] text-xs truncate font-rajdhani">{track.artist}</p>
          {track.isLocal && (
            <span className="text-[9px] px-1.5 py-0.5 rounded font-rajdhani font-bold" style={{ background: 'rgba(0, 255, 170, 0.15)', color: '#00FFAA', border: '1px solid rgba(0, 255, 170, 0.3)' }}>LOCAL</span>
          )}
        </div>
      </div>
      <button 
        onClick={() => addToQueue(track)}
        className="opacity-0 group-hover:opacity-100 text-[#00FFAA] transition-opacity p-2"
        title="Ajouter à la queue"
      >
        <Queue size={18} />
      </button>
      <span className="text-[#8A8A9A] text-sm font-rajdhani">{track.duration ? formatTime(track.duration) : ""}</span>
    </div>
  );
};

// Home Screen
const HomeScreen = ({ tracks, playlists, onPlayTrack }) => {
  const { setShowPurchaseScreen, isPremium, trialDaysLeft } = usePremium();
  
  return (
    <div className="pb-[180px] lg:pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-orbitron font-black tracking-wider neon-gradient lg:hidden">{APP_NAME}</h1>
          <h1 className="hidden lg:block text-2xl font-orbitron font-black tracking-wider neon-gradient">DISCOVER</h1>
          <p className="text-[#8A8A9A] text-sm font-rajdhani mt-1">AI-Powered Music Experience</p>
        </div>
        <button 
          onClick={() => setShowPurchaseScreen(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{ 
            background: isPremium ? 'linear-gradient(135deg, #00FFAA, #FF00FF)' : 'rgba(255, 0, 255, 0.2)',
            border: '1px solid rgba(255, 0, 255, 0.3)'
          }}
        >
          <Crown weight="fill" size={18} className={isPremium ? "text-white" : "text-[#FF00FF]"} />
          {isPremium ? (
            <span className="text-white font-rajdhani font-semibold text-sm">PREMIUM</span>
          ) : (
            <span className="text-[#FF00FF] font-rajdhani font-semibold text-sm">{trialDaysLeft}J</span>
          )}
        </button>
      </div>
      
      {/* Trial Banner (if not premium) */}
      {!isPremium && (
        <button 
          onClick={() => setShowPurchaseScreen(true)}
          className="w-full mb-6 p-4 rounded-2xl text-left"
          style={{ 
            background: 'linear-gradient(135deg, rgba(255, 0, 255, 0.2), rgba(0, 255, 170, 0.1))',
            border: '1px solid rgba(255, 0, 255, 0.3)'
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#FF00FF] font-orbitron font-bold">ESSAI GRATUIT ACTIF</p>
              <p className="text-white font-rajdhani">{trialDaysLeft} jours restants</p>
            </div>
            <div className="text-right">
              <p className="text-white font-orbitron font-bold text-xl">{PREMIUM_PRICE}€</p>
              <p className="text-[#00FFAA] text-xs font-rajdhani">Accès à vie</p>
            </div>
          </div>
        </button>
      )}
      
      {/* AI Features Banner */}
      <div className="mb-6 p-4 rounded-2xl ai-card lg:flex lg:items-center lg:justify-between">
        <div className="flex items-center gap-3 mb-3 lg:mb-0">
          <Brain size={24} className="text-[#FF00FF]" />
          <span className="font-orbitron font-bold text-white text-sm">AI FEATURES</span>
          <p className="hidden lg:block text-[#8A8A9A] text-xs font-rajdhani ml-2">L'IA ne génère pas de musique — elle optimise votre expérience audio</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <div className="flex items-center gap-2 text-sm font-rajdhani text-[#8A8A9A]">
            <Gauge size={16} className="text-[#00FFAA]" /> Adaptive DSP
          </div>
          <div className="flex items-center gap-2 text-sm font-rajdhani text-[#8A8A9A]">
            <Sparkle size={16} className="text-[#00FFAA]" /> Smart Playlists
          </div>
          <div className="flex items-center gap-2 text-sm font-rajdhani text-[#8A8A9A]">
            <Image size={16} className="text-[#00FFAA]" /> Cover Generation
          </div>
          <div className="flex items-center gap-2 text-sm font-rajdhani text-[#8A8A9A]">
            <Microphone size={16} className="text-[#00FFAA]" /> Voice Control
          </div>
        </div>
      </div>
      
      {/* Recently Added */}
      <section className="mb-8">
        <h2 className="text-white text-xl font-orbitron font-semibold mb-4">RECENT</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {tracks.slice(0, 4).map((track) => (
            <div 
              key={track.id}
              data-testid={`home-track-${track.id}`}
              onClick={() => onPlayTrack(track)}
              className="neon-card p-3 cursor-pointer"
            >
              <img 
                src={track.cover_url}
                alt={track.title}
                className="w-full aspect-square rounded-xl object-cover mb-3"
                style={{ boxShadow: '0 0 20px rgba(0, 255, 170, 0.2)' }}
              />
              <p className="text-white font-semibold text-sm truncate font-rajdhani">{track.title}</p>
              <p className="text-[#8A8A9A] text-xs truncate font-rajdhani">{track.artist}</p>
            </div>
          ))}
        </div>
      </section>
      
      {/* All Tracks */}
      <section>
        <h2 className="text-white text-xl font-orbitron font-semibold mb-4">ALL TRACKS</h2>
        <div className="neon-card">
          {tracks.map((track, index) => (
            <TrackItem key={track.id} track={track} index={index} onPlay={onPlayTrack} />
          ))}
        </div>
      </section>
    </div>
  );
};

// Search Screen
const SearchScreen = ({ onPlayTrack }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/collector/search`, { query, limit: 20 });
      setResults(res.data.results);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };
  
  return (
    <div className="pb-[180px] lg:pb-24">
      <h1 className="text-3xl font-orbitron font-bold tracking-wider mb-6 neon-gradient">SEARCH</h1>
      
      <form onSubmit={handleSearch} className="mb-6 lg:max-w-[600px]">
        <div className="relative">
          <MagnifyingGlass size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#00FFAA]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tracks, artists..."
            className="w-full rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-[#8A8A9A] focus:outline-none font-rajdhani"
            style={{ backgroundColor: '#12121A', border: '1px solid rgba(0, 255, 170, 0.3)' }}
            data-testid="search-input"
          />
        </div>
      </form>
      
      {loading ? (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-2 border-[#00FFAA]/30 border-t-[#00FFAA] rounded-full animate-spin mx-auto" />
        </div>
      ) : results.length > 0 ? (
        <div className="neon-card">
          {results.map((track, index) => (
            <TrackItem key={track.id} track={track} index={index} onPlay={onPlayTrack} />
          ))}
        </div>
      ) : query && (
        <div className="text-center py-8">
          <MusicNote size={48} className="text-[#1A1A25] mx-auto mb-4" />
          <p className="text-[#8A8A9A] font-rajdhani">No results found</p>
        </div>
      )}
    </div>
  );
};

// Library Screen
const LibraryScreen = ({ tracks, localTracks, setLocalTracks, onPlayTrack }) => {
  const [favorites, setFavorites] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState({ current: 0, total: 0 });
  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);
  
  useEffect(() => { fetchFavorites(); }, []);
  
  const fetchFavorites = async () => {
    try {
      const res = await axios.get(`${API}/favorites`);
      setFavorites(res.data.tracks);
    } catch (err) {
      console.error(err);
    }
  };
  
  // Extract embedded cover art from tags
  // (handled by parseAudioTags now)
  
  // Read metadata from a single audio file
  const readFileTags = (file) => {
    return new Promise((resolve) => {
      const localUrl = URL.createObjectURL(file);
      const fallback = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: file.name.replace(/\.[^/.]+$/, ""),
        artist: "Artiste inconnu",
        album: "Album inconnu",
        genre: "Unknown",
        cover_url: null,
        localUrl,
        duration_text: "",
        isLocal: true,
      };
      
      // Read first 256KB for tags (ID3 headers are at the beginning)
      const slice = file.slice(0, 256 * 1024);
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const tags = parseAudioTags(reader.result);
          resolve({
            ...fallback,
            title: tags.title || fallback.title,
            artist: tags.artist || fallback.artist,
            album: tags.album || fallback.album,
            genre: tags.genre || "Unknown",
            cover_url: tags.picture || null,
          });
        } catch {
          resolve(fallback);
        }
      };
      reader.onerror = () => resolve(fallback);
      reader.readAsArrayBuffer(slice);
    });
  };
  
  // Process a list of File objects
  const processFiles = async (fileList) => {
    const audioExts = [".mp3", ".flac", ".wav", ".m4a", ".ogg", ".aac", ".wma", ".opus", ".webm"];
    const audioFiles = Array.from(fileList).filter(f => 
      audioExts.some(ext => f.name.toLowerCase().endsWith(ext)) || f.type.startsWith("audio/")
    );
    
    if (audioFiles.length === 0) {
      setScanning(false);
      return;
    }
    
    setScanning(true);
    setScanProgress({ current: 0, total: audioFiles.length });
    
    const newTracks = [];
    for (let i = 0; i < audioFiles.length; i++) {
      const track = await readFileTags(audioFiles[i]);
      newTracks.push(track);
      setScanProgress({ current: i + 1, total: audioFiles.length });
    }
    
    setLocalTracks(prev => [...prev, ...newTracks]);
    setScanning(false);
    setActiveTab("local");
  };
  
  // Desktop: use showDirectoryPicker, with fallback to folder input
  const handleScanFolder = async () => {
    // Try File System Access API first (Chrome/Edge desktop)
    if (window.showDirectoryPicker) {
      try {
        const dirHandle = await window.showDirectoryPicker({ mode: "read" });
        const files = [];
        const audioExts = [".mp3", ".flac", ".wav", ".m4a", ".ogg", ".aac", ".wma", ".opus", ".webm"];
        
        const scanDir = async (handle, depth = 0) => {
          if (depth > 3) return;
          for await (const entry of handle.values()) {
            if (entry.kind === "file" && audioExts.some(ext => entry.name.toLowerCase().endsWith(ext))) {
              try {
                const file = await entry.getFile();
                files.push(file);
              } catch { /* skip inaccessible files */ }
            } else if (entry.kind === "directory" && depth < 3) {
              await scanDir(entry, depth + 1);
            }
          }
        };
        
        setScanning(true);
        setScanProgress({ current: 0, total: 0 });
        await scanDir(dirHandle);
        
        if (files.length > 0) {
          await processFiles(files);
        } else {
          setScanning(false);
        }
        return; // Success — don't fall through
      } catch (err) {
        if (err.name === "AbortError") { setScanning(false); return; }
        // API failed (security, not supported, etc.) → fallback below
        console.warn("showDirectoryPicker failed, using fallback:", err.message);
      }
    }
    
    // Fallback: use the hidden folder input (webkitdirectory)
    if (folderInputRef.current) {
      folderInputRef.current.value = "";
      folderInputRef.current.click();
    }
  };
  
  // Mobile/fallback: pick individual files
  const handlePickFiles = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };
  
  const displayTracks = activeTab === "favorites" ? favorites 
    : activeTab === "local" ? localTracks 
    : tracks;
  
  return (
    <div className="pb-[180px] lg:pb-24">
      <h1 className="text-3xl font-orbitron font-bold tracking-wider mb-6 neon-gradient">LIBRARY</h1>
      
      {/* Hidden file inputs */}
      <input 
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={(e) => { if (e.target.files.length > 0) processFiles(e.target.files); }}
        data-testid="file-input"
      />
      <input 
        ref={folderInputRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={(e) => { if (e.target.files.length > 0) processFiles(e.target.files); }}
        data-testid="folder-input"
        {...{ webkitdirectory: "", directory: "" }}
      />
      
      {/* Browse buttons */}
      <div className="flex gap-3 mb-6 flex-col sm:flex-row">
        {/* Scan folder button */}
        <button
          onClick={handleScanFolder}
          disabled={scanning}
          data-testid="browse-folder-btn"
          className="flex-1 p-4 rounded-2xl flex items-center gap-4 transition-all hover:scale-[1.01] active:scale-[0.99]"
          style={{ 
            background: 'linear-gradient(135deg, rgba(0, 255, 170, 0.15), rgba(255, 0, 255, 0.08))',
            border: '1px solid rgba(0, 255, 170, 0.3)',
            boxShadow: '0 0 20px rgba(0, 255, 170, 0.1)',
          }}
        >
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg, #00FFAA, #00CC88)' }}
          >
            {scanning ? (
              <Spinner size={24} className="text-[#0A0A0F] animate-spin" />
            ) : (
              <FolderOpen weight="fill" size={24} className="text-[#0A0A0F]" />
            )}
          </div>
          <div className="text-left flex-1">
            <p className="text-white font-rajdhani font-bold text-base">
              {scanning ? "SCAN EN COURS..." : "SCANNER UN DOSSIER"}
            </p>
            <p className="text-[#8A8A9A] text-xs font-rajdhani">
              {scanning 
                ? `${scanProgress.current} / ${scanProgress.total} fichiers`
                : "Scanne un dossier et ses sous-dossiers"
              }
            </p>
          </div>
        </button>
        
        {/* Pick files button */}
        <button
          onClick={handlePickFiles}
          disabled={scanning}
          data-testid="browse-files-btn"
          className="flex-1 p-4 rounded-2xl flex items-center gap-4 transition-all hover:scale-[1.01] active:scale-[0.99]"
          style={{ 
            background: 'linear-gradient(135deg, rgba(255, 0, 255, 0.12), rgba(0, 255, 170, 0.06))',
            border: '1px solid rgba(255, 0, 255, 0.3)',
            boxShadow: '0 0 15px rgba(255, 0, 255, 0.08)',
          }}
        >
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg, #FF00FF, #CC00CC)' }}
          >
            <MusicNoteSimple weight="fill" size={24} className="text-white" />
          </div>
          <div className="text-left flex-1">
            <p className="text-white font-rajdhani font-bold text-base">CHOISIR DES FICHIERS</p>
            <p className="text-[#8A8A9A] text-xs font-rajdhani">MP3, FLAC, WAV, M4A, OGG, AAC</p>
          </div>
        </button>
      </div>
      
      {/* Scan progress bar */}
      {scanning && scanProgress.total > 0 && (
        <div className="mb-4 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(0, 255, 170, 0.1)' }}>
          <div 
            className="h-full rounded-full transition-all duration-300"
            style={{ 
              width: `${(scanProgress.current / scanProgress.total) * 100}%`,
              background: 'linear-gradient(90deg, #00FFAA, #FF00FF)'
            }}
          />
        </div>
      )}
      
      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setActiveTab("all")}
          data-testid="tab-all"
          className="px-4 py-2 rounded-full text-sm font-rajdhani font-semibold"
          style={{ 
            backgroundColor: activeTab === "all" ? '#00FFAA' : '#1A1A25',
            color: activeTab === "all" ? '#0A0A0F' : '#8A8A9A'
          }}
        >
          ALL TRACKS ({tracks.length})
        </button>
        <button
          onClick={() => setActiveTab("local")}
          data-testid="tab-local"
          className="px-4 py-2 rounded-full text-sm font-rajdhani font-semibold flex items-center gap-2"
          style={{ 
            backgroundColor: activeTab === "local" ? '#00FFAA' : '#1A1A25',
            color: activeTab === "local" ? '#0A0A0F' : '#8A8A9A'
          }}
        >
          <MusicNoteSimple weight="fill" size={14} /> MES FICHIERS ({localTracks.length})
        </button>
        <button
          onClick={() => { setActiveTab("favorites"); fetchFavorites(); }}
          data-testid="tab-favorites"
          className="px-4 py-2 rounded-full text-sm font-rajdhani font-semibold flex items-center gap-2"
          style={{ 
            backgroundColor: activeTab === "favorites" ? '#FF00FF' : '#1A1A25',
            color: activeTab === "favorites" ? 'white' : '#8A8A9A'
          }}
        >
          <Heart weight="fill" size={14} /> FAVORITES
        </button>
      </div>
      
      {/* Track list */}
      {displayTracks.length === 0 ? (
        <div className="text-center py-12">
          {activeTab === "local" ? (
            <>
              <FolderOpen size={48} className="mx-auto mb-4" style={{ color: '#1A1A25' }} />
              <p className="text-[#8A8A9A] font-rajdhani mb-2">Aucun fichier local</p>
              <p className="text-[#8A8A9A]/60 text-sm font-rajdhani">Utilisez les boutons ci-dessus pour ajouter vos musiques</p>
            </>
          ) : activeTab === "favorites" ? (
            <>
              <Heart size={48} className="mx-auto mb-4" style={{ color: '#1A1A25' }} />
              <p className="text-[#8A8A9A] font-rajdhani">Aucun favori</p>
            </>
          ) : (
            <>
              <MusicNote size={48} className="mx-auto mb-4" style={{ color: '#1A1A25' }} />
              <p className="text-[#8A8A9A] font-rajdhani">Aucun morceau</p>
            </>
          )}
        </div>
      ) : (
        <div className="neon-card">
          {displayTracks.map((track, index) => (
            <TrackItem key={track.id} track={track} index={index} onPlay={onPlayTrack} />
          ))}
        </div>
      )}
    </div>
  );
};

// AI Playlist Screen
const AIPlaylistScreen = ({ onPlayTrack }) => {
  const [mood, setMood] = useState("");
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generatedPlaylist, setGeneratedPlaylist] = useState(null);
  const [error, setError] = useState(null);
  
  const availableGenres = ["Electronic", "Hip-Hop", "Jazz", "Synthwave", "Indie", "Lo-Fi", "Pop", "Funk", "Ambient"];
  const moods = ["Happy", "Relaxed", "Energetic", "Melancholic", "Focused", "Party"];
  
  const generatePlaylist = async () => {
    if (!mood) { setError("Please select a mood"); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post(`${API}/ai/generate-playlist`, { mood, genres, description: null });
      setGeneratedPlaylist(res.data);
    } catch (err) {
      setError("Failed to generate playlist");
    }
    setLoading(false);
  };
  
  return (
    <div className="pb-[180px] lg:pb-24">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FF00FF, #00FFAA)' }}>
          <Brain weight="fill" size={20} className="text-white" />
        </div>
        <h1 className="text-3xl font-orbitron font-bold tracking-wider neon-gradient">AI PLAYLIST</h1>
      </div>
      <p className="text-[#8A8A9A] text-sm font-rajdhani mb-6">L'IA crée des playlists intelligentes à partir de votre bibliothèque</p>
      
      {generatedPlaylist ? (
        <div>
          <button onClick={() => setGeneratedPlaylist(null)} className="flex items-center gap-2 mb-6 font-rajdhani text-[#00FFAA]">
            <CaretLeft size={20} /> Create Another
          </button>
          <div className="ai-card p-6 mb-6">
            <div className="flex items-start gap-4">
              <img src={generatedPlaylist.cover_url} alt="" className="w-24 h-24 rounded-xl object-cover" />
              <div>
                <p className="text-xs uppercase tracking-wider font-rajdhani mb-1 text-[#FF00FF]">AI GENERATED</p>
                <h2 className="text-white text-xl font-orbitron font-bold">{generatedPlaylist.name}</h2>
                <p className="text-[#8A8A9A] text-sm font-rajdhani mt-1">{generatedPlaylist.description}</p>
              </div>
            </div>
          </div>
          <div className="neon-card">
            {generatedPlaylist.track_details?.map((track, index) => (
              <TrackItem key={track.id} track={track} index={index} onPlay={onPlayTrack} />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            <label className="text-[#8A8A9A] text-xs uppercase tracking-wider font-rajdhani mb-3 block">Select your mood</label>
            <div className="flex flex-wrap gap-2">
              {moods.map((m) => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  className="px-4 py-2 rounded-full text-sm font-rajdhani font-medium"
                  style={{ 
                    backgroundColor: mood === m ? '#FF00FF' : '#1A1A25',
                    color: mood === m ? 'white' : '#8A8A9A',
                    border: `1px solid ${mood === m ? '#FF00FF' : 'rgba(255, 0, 255, 0.2)'}`
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <label className="text-[#8A8A9A] text-xs uppercase tracking-wider font-rajdhani mb-3 block">Preferred genres (optional)</label>
            <div className="flex flex-wrap gap-2">
              {availableGenres.map((g) => (
                <button
                  key={g}
                  onClick={() => setGenres(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g])}
                  className="px-4 py-2 rounded-full text-sm font-rajdhani font-medium"
                  style={{ 
                    backgroundColor: genres.includes(g) ? 'rgba(0, 255, 170, 0.2)' : '#1A1A25',
                    color: genres.includes(g) ? '#00FFAA' : '#8A8A9A',
                    border: `1px solid ${genres.includes(g) ? '#00FFAA' : 'rgba(0, 255, 170, 0.2)'}`
                  }}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          
          {error && <p className="text-[#FF00FF] text-sm font-rajdhani">{error}</p>}
          
          <button
            onClick={generatePlaylist}
            disabled={loading}
            className="w-full py-4 rounded-xl font-orbitron font-bold text-lg"
            style={{ background: 'linear-gradient(135deg, #FF00FF, #00FFAA)', color: 'white' }}
          >
            {loading ? "GENERATING..." : "GENERATE PLAYLIST"}
          </button>
        </div>
      )}
    </div>
  );
};

// Bottom Navigation
const BottomNav = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: "home", icon: House, label: "HOME" },
    { id: "search", icon: MagnifyingGlass, label: "SEARCH" },
    { id: "library", icon: Playlist, label: "LIBRARY" },
    { id: "ai", icon: Brain, label: "AI" },
  ];
  
  return (
    <nav 
      data-testid="bottom-navigation"
      className="fixed bottom-0 left-0 w-full z-[100] glass-neon lg:hidden"
      style={{ backgroundColor: 'rgba(10, 10, 15, 0.95)', borderTop: '1px solid rgba(0, 255, 170, 0.2)', paddingBottom: 'max(env(safe-area-inset-bottom, 16px), 16px)' }}
    >
      <div className="flex items-center justify-around py-3">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            data-testid={`nav-${id}`}
            className="flex flex-col items-center gap-1 py-2 px-4"
            style={{ color: activeTab === id ? (id === 'ai' ? '#FF00FF' : '#00FFAA') : '#8A8A9A' }}
          >
            <Icon weight={activeTab === id ? "fill" : "regular"} size={24} />
            <span className="text-xs font-rajdhani font-semibold">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

// Main App
function App() {
  const [tracks, setTracks] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [activeTab, setActiveTab] = useState("home");
  const [showFullPlayer, setShowFullPlayer] = useState(false);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smooth: true, smoothTouch: true });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tracksRes, playlistsRes] = await Promise.all([
          axios.get(`${API}/tracks`),
          axios.get(`${API}/playlists`)
        ]);
        setTracks(tracksRes.data);
        setPlaylists(playlistsRes.data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0A0A0F' }}>
        <div className="text-center">
          <h1 className="text-4xl font-orbitron font-black tracking-wider mb-4 neon-gradient logo-glow">{APP_NAME}</h1>
          <div className="w-12 h-12 border-2 border-[#00FFAA]/30 border-t-[#00FFAA] rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }
  
  return (
    <PremiumProvider>
      <AudioProvider>
        <AppContent 
          tracks={tracks}
          playlists={playlists}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          showFullPlayer={showFullPlayer}
          setShowFullPlayer={setShowFullPlayer}
        />
      </AudioProvider>
    </PremiumProvider>
  );
}

const AppContent = ({ tracks, playlists, activeTab, setActiveTab, showFullPlayer, setShowFullPlayer }) => {
  const { playTrack, currentTrack } = useAudio();
  const { showPurchaseScreen, setShowPurchaseScreen } = usePremium();
  const [localTracks, setLocalTracks] = useState([]);
  
  const handlePlayTrack = (track) => { playTrack(track); };
  
  const sidebarTabs = [
    { id: "home", icon: House, label: "HOME" },
    { id: "search", icon: MagnifyingGlass, label: "SEARCH" },
    { id: "library", icon: Playlist, label: "LIBRARY" },
    { id: "ai", icon: Brain, label: "AI STUDIO" },
  ];
  
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0A0A0F' }}>
      {showPurchaseScreen && <PurchaseScreen onClose={() => setShowPurchaseScreen(false)} />}
      
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-[240px] flex-col py-6 z-[100]" style={{ background: 'linear-gradient(180deg, #0A0A0F 0%, #12121A 100%)', borderRight: '1px solid rgba(0, 255, 170, 0.15)' }}>
        <div className="px-6 mb-8">
          <h1 className="text-xl font-orbitron font-black tracking-wider neon-gradient">{APP_NAME}</h1>
          <p className="text-[#8A8A9A] text-[10px] font-rajdhani mt-1 tracking-wider">AI-Powered Music</p>
        </div>
        <nav className="flex-1 px-3">
          {sidebarTabs.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              data-testid={`sidebar-${id}`}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 transition-all text-left"
              style={{ 
                backgroundColor: activeTab === id ? 'rgba(0, 255, 170, 0.1)' : 'transparent',
                color: activeTab === id ? (id === 'ai' ? '#FF00FF' : '#00FFAA') : '#8A8A9A',
                borderLeft: activeTab === id ? '3px solid' : '3px solid transparent',
                borderColor: activeTab === id ? (id === 'ai' ? '#FF00FF' : '#00FFAA') : 'transparent',
              }}
            >
              <Icon weight={activeTab === id ? "fill" : "regular"} size={20} />
              <span className="text-sm font-rajdhani font-semibold">{label}</span>
            </button>
          ))}
        </nav>
        <div className="px-3 mt-auto">
          <div className="mx-3 mb-4 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(0, 255, 170, 0.3), transparent)' }} />
          <p className="px-4 text-[10px] text-[#8A8A9A]/50 font-rajdhani">v1.0 — NIDALUM</p>
        </div>
      </aside>
      
      <div className="lg:ml-[240px]">
        <main className="px-4 pt-6 lg:px-8 lg:pt-8 lg:max-w-[1200px]">
          {activeTab === "home" && <HomeScreen tracks={tracks} playlists={playlists} onPlayTrack={handlePlayTrack} />}
          {activeTab === "search" && <SearchScreen onPlayTrack={handlePlayTrack} />}
          {activeTab === "library" && <LibraryScreen tracks={tracks} localTracks={localTracks} setLocalTracks={setLocalTracks} onPlayTrack={handlePlayTrack} />}
          {activeTab === "ai" && <AIPlaylistScreen onPlayTrack={handlePlayTrack} />}
        </main>
      </div>
      
      {currentTrack && !showFullPlayer && <MiniPlayer onExpand={() => setShowFullPlayer(true)} />}
      {showFullPlayer && <FullScreenPlayer onClose={() => setShowFullPlayer(false)} tracks={tracks} />}
      {!showFullPlayer && !showPurchaseScreen && <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />}
    </div>
  );
};

export default App;
