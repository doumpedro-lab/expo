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
} from "@phosphor-icons/react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// App name
const APP_NAME = "NIDALUM";

// Equalizer frequency bands (like Poweramp)
const EQ_BANDS = [
  { freq: 31, label: "31" },
  { freq: 62, label: "62" },
  { freq: 125, label: "125" },
  { freq: 250, label: "250" },
  { freq: 500, label: "500" },
  { freq: 1000, label: "1K" },
  { freq: 2000, label: "2K" },
  { freq: 4000, label: "4K" },
  { freq: 8000, label: "8K" },
  { freq: 16000, label: "16K" },
];

// Preset equalizer settings
const EQ_PRESETS = {
  flat: { name: "Flat", gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  bass_boost: { name: "Bass+", gains: [6, 5, 4, 2, 0, 0, 0, 0, 0, 0] },
  treble_boost: { name: "Treble+", gains: [0, 0, 0, 0, 0, 1, 2, 4, 5, 6] },
  vocal: { name: "Vocal", gains: [-2, -1, 0, 2, 4, 4, 3, 1, 0, -1] },
  rock: { name: "Rock", gains: [4, 3, 1, 0, -1, 0, 2, 3, 4, 4] },
  pop: { name: "Pop", gains: [-1, 0, 2, 4, 4, 2, 0, -1, -1, -1] },
  jazz: { name: "Jazz", gains: [3, 2, 1, 2, -1, -1, 0, 1, 2, 3] },
  classical: { name: "Classical", gains: [4, 3, 2, 1, -1, -1, 0, 2, 3, 4] },
  electronic: { name: "Electronic", gains: [4, 3, 1, 0, -2, 0, 1, 3, 4, 4] },
  hip_hop: { name: "Hip-Hop", gains: [5, 4, 2, 1, 0, -1, 0, 1, 2, 2] },
};

// AI DSP Modes
const AI_DSP_MODES = [
  { id: "adaptive", name: "Adaptive", description: "Ajuste le son selon le genre musical" },
  { id: "night", name: "Night Mode", description: "Réduit les basses pour écoute nocturne" },
  { id: "clarity", name: "Clarity+", description: "Améliore la clarté des voix" },
  { id: "immersive", name: "Immersive", description: "Son surround virtuel" },
];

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
  const analyserRef = useRef(null);
  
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

  // Initialize Web Audio API
  const initAudioContext = useCallback(() => {
    if (audioContextRef.current) return;
    
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioContextRef.current = new AudioCtx();
    
    sourceNodeRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
    gainNodeRef.current = audioContextRef.current.createGain();
    gainNodeRef.current.gain.value = volume;
    
    analyserRef.current = audioContextRef.current.createAnalyser();
    analyserRef.current.fftSize = 64;
    
    eqFiltersRef.current = EQ_BANDS.map((band, index) => {
      const filter = audioContextRef.current.createBiquadFilter();
      filter.type = index === 0 ? "lowshelf" : index === EQ_BANDS.length - 1 ? "highshelf" : "peaking";
      filter.frequency.value = band.freq;
      filter.Q.value = 1.4;
      filter.gain.value = eqGains[index];
      return filter;
    });
    
    let lastNode = sourceNodeRef.current;
    eqFiltersRef.current.forEach(filter => {
      lastNode.connect(filter);
      lastNode = filter;
    });
    lastNode.connect(gainNodeRef.current);
    gainNodeRef.current.connect(analyserRef.current);
    analyserRef.current.connect(audioContextRef.current.destination);
  }, [volume, eqGains]);

  useEffect(() => {
    const audio = audioRef.current;
    
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);
    
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);
    
    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, []);

  useEffect(() => {
    if (eqFiltersRef.current.length > 0 && isEqEnabled) {
      eqFiltersRef.current.forEach((filter, index) => {
        filter.gain.value = eqGains[index];
      });
    } else if (eqFiltersRef.current.length > 0) {
      eqFiltersRef.current.forEach(filter => {
        filter.gain.value = 0;
      });
    }
  }, [eqGains, isEqEnabled]);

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
    
    initAudioContext();
    
    if (audioContextRef.current?.state === "suspended") {
      audioContextRef.current.resume();
    }
    
    // IMPORTANT: Stop current audio before playing new one
    audio.pause();
    audio.currentTime = 0;
    
    audio.src = track.audio_url;
    audio.volume = 1;
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume;
    }
    setCurrentTrack(track);
    
    audio.play().then(() => {
      setIsPlaying(true);
    }).catch((err) => {
      console.error("Playback error:", err);
    });
  }, [volume, initAudioContext]);

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    
    if (audioContextRef.current?.state === "suspended") {
      audioContextRef.current.resume();
    }
    
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(console.error);
    }
  }, [isPlaying]);

  const seek = useCallback((time) => {
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  }, []);

  const changeVolume = useCallback((vol) => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = vol;
    } else {
      audioRef.current.volume = vol;
    }
    setVolume(vol);
  }, []);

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
    playTrack,
    togglePlayPause,
    seek,
    changeVolume,
    setCurrentTrack,
    setEqBandGain,
    applyPreset,
    toggleEq,
    setAiDspMode,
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

// Equalizer Component (like Poweramp)
const Equalizer = ({ onClose }) => {
  const { 
    eqGains, 
    currentPreset, 
    isEqEnabled, 
    analyserData,
    aiDspMode,
    setEqBandGain, 
    applyPreset, 
    toggleEq,
    setAiDspMode,
  } = useAudio();
  
  const [showAiDsp, setShowAiDsp] = useState(false);
  
  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ backgroundColor: '#0A0A0F' }} data-testid="equalizer-screen">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#00FFAA]/20">
        <button 
          data-testid="close-equalizer"
          onClick={onClose}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors"
        >
          <CaretLeft size={24} className="text-[#00FFAA]" />
        </button>
        <div className="flex items-center gap-2">
          <Waveform size={20} className="text-[#FF00FF]" />
          <p className="text-white font-orbitron font-semibold tracking-wider">EQUALIZER</p>
        </div>
        <button
          data-testid="eq-toggle"
          onClick={toggleEq}
          className={`px-3 py-1.5 rounded-full text-xs font-rajdhani font-semibold transition-all ${
            isEqEnabled 
              ? "bg-[#00FFAA] text-[#0A0A0F]" 
              : "bg-[#1A1A25] text-[#8A8A9A] border border-[#8A8A9A]/30"
          }`}
          style={isEqEnabled ? { boxShadow: '0 0 15px rgba(0, 255, 170, 0.5)' } : {}}
        >
          {isEqEnabled ? "ON" : "OFF"}
        </button>
      </div>
      
      {/* Visualizer */}
      <div className="px-4 pt-4">
        <div className="h-20 flex items-end justify-around gap-1 rounded-xl p-3" style={{ backgroundColor: '#12121A', border: '1px solid rgba(0, 255, 170, 0.1)' }}>
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 rounded-t transition-all duration-75"
              style={{ 
                height: `${Math.max(8, (analyserData[i] || 0) / 255 * 100)}%`,
                background: `linear-gradient(to top, #00FFAA, #FF00FF)`,
                opacity: isEqEnabled ? 1 : 0.3,
                boxShadow: isEqEnabled ? '0 0 10px rgba(0, 255, 170, 0.5)' : 'none'
              }}
            />
          ))}
        </div>
      </div>
      
      {/* Tab Switch */}
      <div className="px-4 pt-4 flex gap-2">
        <button
          onClick={() => setShowAiDsp(false)}
          className={`flex-1 py-2 rounded-lg font-rajdhani font-semibold transition-all ${
            !showAiDsp ? "bg-[#00FFAA] text-[#0A0A0F]" : "bg-[#1A1A25] text-[#8A8A9A]"
          }`}
          style={!showAiDsp ? { boxShadow: '0 0 15px rgba(0, 255, 170, 0.4)' } : {}}
        >
          MANUAL EQ
        </button>
        <button
          onClick={() => setShowAiDsp(true)}
          className={`flex-1 py-2 rounded-lg font-rajdhani font-semibold transition-all flex items-center justify-center gap-2 ${
            showAiDsp ? "bg-[#FF00FF] text-white" : "bg-[#1A1A25] text-[#8A8A9A]"
          }`}
          style={showAiDsp ? { boxShadow: '0 0 15px rgba(255, 0, 255, 0.4)' } : {}}
        >
          <Brain size={16} /> AI DSP
        </button>
      </div>
      
      {showAiDsp ? (
        /* AI DSP Modes */
        <div className="flex-1 px-4 pt-6 pb-4 overflow-auto">
          <p className="text-[#8A8A9A] text-xs uppercase tracking-[0.2em] font-rajdhani mb-4">
            ADAPTIVE DSP - Ajustement en temps réel par IA
          </p>
          <div className="space-y-3">
            {AI_DSP_MODES.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setAiDspMode(mode.id)}
                data-testid={`ai-dsp-${mode.id}`}
                className={`w-full p-4 rounded-xl text-left transition-all ${
                  aiDspMode === mode.id 
                    ? "border-[#FF00FF]" 
                    : "border-[#1A1A25] hover:border-[#FF00FF]/50"
                }`}
                style={{ 
                  backgroundColor: '#12121A',
                  border: `1px solid ${aiDspMode === mode.id ? '#FF00FF' : 'rgba(255, 0, 255, 0.2)'}`,
                  boxShadow: aiDspMode === mode.id ? '0 0 20px rgba(255, 0, 255, 0.3)' : 'none'
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-white font-rajdhani font-semibold">{mode.name}</span>
                  {aiDspMode === mode.id && (
                    <span className="px-2 py-1 rounded text-xs bg-[#FF00FF] text-white font-rajdhani">ACTIVE</span>
                  )}
                </div>
                <p className="text-[#8A8A9A] text-sm mt-1 font-rajdhani">{mode.description}</p>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Presets */}
          <div className="px-4 pt-4">
            <p className="text-[#8A8A9A] text-xs uppercase tracking-[0.2em] font-rajdhani mb-3">PRESETS</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(EQ_PRESETS).map(([key, preset]) => (
                <button
                  key={key}
                  data-testid={`preset-${key}`}
                  onClick={() => applyPreset(key)}
                  className={`px-3 py-1.5 rounded-full text-sm font-rajdhani font-medium transition-all ${
                    currentPreset === key
                      ? "text-[#0A0A0F]"
                      : "text-[#8A8A9A] hover:text-white"
                  }`}
                  style={{ 
                    backgroundColor: currentPreset === key ? '#00FFAA' : '#1A1A25',
                    border: `1px solid ${currentPreset === key ? '#00FFAA' : 'rgba(0, 255, 170, 0.2)'}`,
                    boxShadow: currentPreset === key ? '0 0 15px rgba(0, 255, 170, 0.5)' : 'none'
                  }}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
          
          {/* EQ Bands */}
          <div className="flex-1 px-2 pt-4 pb-4 overflow-hidden">
            <div className="flex h-[240px]">
              <div className="flex flex-col justify-between text-[#8A8A9A] text-[10px] font-rajdhani pr-2 py-2">
                <span>+12</span>
                <span>+6</span>
                <span>0</span>
                <span>-6</span>
                <span>-12</span>
              </div>
              
              <div className="flex-1 flex items-stretch justify-between">
                {EQ_BANDS.map((band, index) => (
                  <div key={band.freq} className="flex flex-col items-center w-[9%]">
                    <span className={`text-xs font-rajdhani font-medium mb-2 ${
                      eqGains[index] > 0 ? "text-[#00FFAA]" : eqGains[index] < 0 ? "text-[#FF00FF]" : "text-[#8A8A9A]"
                    }`}>
                      {eqGains[index] > 0 ? "+" : ""}{eqGains[index]}
                    </span>
                    
                    <div className="flex-1 relative flex flex-col items-center w-full">
                      <div className="absolute inset-x-0 top-0 bottom-0 flex justify-center">
                        <div className="w-1 h-full rounded-full" style={{ backgroundColor: 'rgba(0, 255, 170, 0.2)' }}>
                          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-0.5" style={{ backgroundColor: '#FF00FF' }} />
                        </div>
                      </div>
                      
                      <div className="absolute inset-x-0 flex justify-center pointer-events-none">
                        <div 
                          className="w-1 rounded-full transition-all"
                          style={{
                            position: 'absolute',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            top: eqGains[index] >= 0 ? `${50 - (eqGains[index] / 12 * 50)}%` : '50%',
                            bottom: eqGains[index] < 0 ? `${50 + (eqGains[index] / 12 * 50)}%` : '50%',
                            backgroundColor: '#00FFAA',
                            boxShadow: '0 0 10px rgba(0, 255, 170, 0.5)',
                            opacity: isEqEnabled ? 1 : 0.3
                          }}
                        />
                      </div>
                      
                      <input
                        type="range"
                        min="-12"
                        max="12"
                        step="1"
                        value={eqGains[index]}
                        onChange={(e) => setEqBandGain(index, parseInt(e.target.value))}
                        disabled={!isEqEnabled}
                        className="eq-slider"
                        data-testid={`eq-band-${band.freq}`}
                      />
                    </div>
                    
                    <span className="text-[#8A8A9A] text-[10px] font-rajdhani mt-2">{band.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
      
      {/* Reset button */}
      <div className="px-4 pb-6">
        <button
          data-testid="reset-eq"
          onClick={() => applyPreset("flat")}
          className="w-full py-3 rounded-xl font-rajdhani font-semibold text-[#8A8A9A] hover:text-white transition-colors"
          style={{ backgroundColor: '#1A1A25', border: '1px solid rgba(0, 255, 170, 0.2)' }}
        >
          RESET TO FLAT
        </button>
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
  const { currentTrack, isPlaying, togglePlayPause, currentTime, duration } = useAudio();
  
  if (!currentTrack) return null;
  
  const progress = duration ? (currentTime / duration) * 100 : 0;
  
  return (
    <div data-testid="mini-player" className="fixed bottom-[88px] left-0 w-full z-40 px-3">
      <div 
        className="rounded-2xl p-3 cursor-pointer glass-neon"
        onClick={onExpand}
        style={{ backgroundColor: 'rgba(10, 10, 15, 0.9)', border: '1px solid rgba(0, 255, 170, 0.3)' }}
      >
        <div className="flex items-center gap-3">
          <img 
            src={currentTrack.cover_url} 
            alt={currentTrack.title}
            className="w-12 h-12 rounded-xl object-cover"
            style={{ boxShadow: '0 0 15px rgba(0, 255, 170, 0.3)' }}
          />
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm truncate font-rajdhani">{currentTrack.title}</p>
            <p className="text-[#8A8A9A] text-xs truncate font-rajdhani">{currentTrack.artist}</p>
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
  } = useAudio();
  
  const [showLyrics, setShowLyrics] = useState(false);
  const [showEqualizer, setShowEqualizer] = useState(false);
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
      console.error(err);
      setLyrics(null);
    }
    setLoadingLyrics(false);
  };
  
  const toggleLyrics = () => {
    setShowLyrics(!showLyrics);
    setShowEqualizer(false);
  };
  
  const toggleEqualizerView = () => {
    setShowEqualizer(!showEqualizer);
    setShowLyrics(false);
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
  
  if (showEqualizer) {
    return <Equalizer onClose={() => setShowEqualizer(false)} />;
  }
  
  const progress = duration ? (currentTime / duration) * 100 : 0;
  const VolumeIcon = volume === 0 ? SpeakerNone : volume < 0.5 ? SpeakerLow : SpeakerHigh;
  
  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ backgroundColor: '#0A0A0F' }} data-testid="full-screen-player">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <button 
          data-testid="close-player"
          onClick={onClose}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors"
        >
          <CaretLeft size={24} className="text-[#00FFAA]" />
        </button>
        <p className="text-[#8A8A9A] text-xs uppercase tracking-[0.2em] font-orbitron">NOW PLAYING</p>
        <button
          data-testid="open-equalizer"
          onClick={toggleEqualizerView}
          className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${
            isEqEnabled ? "text-[#00FFAA]" : "text-[#8A8A9A]"
          }`}
          style={isEqEnabled ? { textShadow: '0 0 10px rgba(0, 255, 170, 0.5)' } : {}}
        >
          <Sliders size={20} />
        </button>
      </div>
      
      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 overflow-hidden">
        {showLyrics ? (
          <div className="w-full h-full max-h-[55vh]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-orbitron font-semibold" style={{ color: '#FF00FF', textShadow: '0 0 10px rgba(255, 0, 255, 0.5)' }}>LYRICS</h3>
              <p className="text-[#8A8A9A] text-sm font-rajdhani">{currentTrack.title}</p>
            </div>
            <LyricsDisplay lyrics={lyrics} isLoading={loadingLyrics} />
          </div>
        ) : (
          <>
            <div className="relative">
              <img 
                src={currentTrack.cover_url}
                alt={currentTrack.title}
                className="w-full max-w-[280px] aspect-square rounded-3xl object-cover"
                style={{ boxShadow: '0 0 40px rgba(0, 255, 170, 0.3), 0 0 80px rgba(255, 0, 255, 0.2)' }}
              />
              <div className="absolute inset-0 rounded-3xl" style={{ 
                background: 'linear-gradient(180deg, transparent 60%, rgba(10, 10, 15, 0.8) 100%)',
                pointerEvents: 'none'
              }} />
            </div>
            <div className="mt-8 text-center w-full">
              <h2 className="text-white text-2xl font-orbitron font-bold tracking-tight truncate" style={{ textShadow: '0 0 20px rgba(0, 255, 170, 0.3)' }}>
                {currentTrack.title}
              </h2>
              <p className="text-[#8A8A9A] font-rajdhani mt-1">{currentTrack.artist}</p>
              <p className="text-[#FF00FF] text-sm font-rajdhani mt-1">{currentTrack.album}</p>
            </div>
          </>
        )}
      </div>
      
      {/* Controls */}
      <div className="px-6 pb-10">
        {/* Progress bar */}
        <div className="mb-4">
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={(e) => seek(parseFloat(e.target.value))}
            className="w-full h-1 rounded-full appearance-none cursor-pointer"
            data-testid="progress-slider"
            style={{ background: `linear-gradient(to right, #00FFAA ${progress}%, rgba(0, 255, 170, 0.2) ${progress}%)` }}
          />
          <div className="flex justify-between mt-2 text-xs text-[#8A8A9A] font-rajdhani">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
        
        {/* Main controls */}
        <div className="flex items-center justify-center gap-8 mb-6">
          <button 
            data-testid="previous-button"
            onClick={playPrevious}
            className="w-12 h-12 flex items-center justify-center text-white active:scale-95 transition-transform hover:text-[#00FFAA]"
          >
            <SkipBack weight="fill" size={28} />
          </button>
          <button
            data-testid="play-pause-button"
            onClick={togglePlayPause}
            className="w-16 h-16 flex items-center justify-center rounded-full active:scale-95 transition-transform"
            style={{ 
              background: 'linear-gradient(135deg, #00FFAA, #00CC88)',
              boxShadow: '0 0 30px rgba(0, 255, 170, 0.6)'
            }}
          >
            {isPlaying ? <Pause weight="fill" size={32} className="text-[#0A0A0F]" /> : <Play weight="fill" size={32} className="text-[#0A0A0F]" />}
          </button>
          <button 
            data-testid="next-button"
            onClick={playNext}
            className="w-12 h-12 flex items-center justify-center text-white active:scale-95 transition-transform hover:text-[#00FFAA]"
          >
            <SkipForward weight="fill" size={28} />
          </button>
        </div>
        
        {/* Secondary controls */}
        <div className="flex items-center justify-between">
          <button
            data-testid="favorite-button"
            onClick={toggleFavorite}
            className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors`}
            style={isFavorite ? { color: '#FF00FF', textShadow: '0 0 15px rgba(255, 0, 255, 0.7)' } : { color: '#8A8A9A' }}
          >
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
              data-testid="volume-slider"
            />
          </div>
          
          <button
            data-testid="lyrics-toggle"
            onClick={toggleLyrics}
            className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors`}
            style={showLyrics ? { color: '#00FFAA', textShadow: '0 0 15px rgba(0, 255, 170, 0.7)' } : { color: '#8A8A9A' }}
          >
            <TextAa size={24} />
          </button>
        </div>
      </div>
    </div>
  );
};

// Track Item Component
const TrackItem = ({ track, index, onPlay }) => {
  return (
    <div 
      data-testid={`track-item-${track.id}`}
      onClick={() => onPlay(track)}
      className="flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer group"
      style={{ backgroundColor: 'transparent' }}
      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 255, 170, 0.05)'}
      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
    >
      <span className="w-6 text-[#8A8A9A] text-sm font-rajdhani">{index + 1}</span>
      <img 
        src={track.cover_url} 
        alt={track.title}
        className="w-12 h-12 rounded-lg object-cover"
        style={{ boxShadow: '0 0 10px rgba(0, 255, 170, 0.2)' }}
      />
      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold text-sm truncate font-rajdhani">{track.title}</p>
        <p className="text-[#8A8A9A] text-xs truncate font-rajdhani">{track.artist}</p>
      </div>
      <span className="text-[#8A8A9A] text-sm font-rajdhani">{formatTime(track.duration)}</span>
      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
        <Play weight="fill" size={20} className="text-[#00FFAA]" />
      </div>
    </div>
  );
};

// Home Screen
const HomeScreen = ({ tracks, playlists, onPlayTrack }) => {
  return (
    <div className="pb-[180px]">
      {/* Header with logo */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-orbitron font-black tracking-wider neon-gradient">{APP_NAME}</h1>
          <p className="text-[#8A8A9A] text-sm font-rajdhani mt-1">AI-Powered Music Experience</p>
        </div>
        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ 
          background: 'linear-gradient(135deg, rgba(0, 255, 170, 0.2), rgba(255, 0, 255, 0.2))',
          border: '1px solid rgba(0, 255, 170, 0.3)'
        }}>
          <Robot size={24} className="text-[#00FFAA]" />
        </div>
      </div>
      
      {/* AI Features Banner */}
      <div className="mb-6 p-4 rounded-2xl ai-card">
        <div className="flex items-center gap-3 mb-3">
          <Brain size={24} className="text-[#FF00FF]" />
          <span className="font-orbitron font-bold text-white">AI FEATURES</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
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
        <div className="grid grid-cols-2 gap-4">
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
      
      {/* Playlists */}
      <section className="mb-8">
        <h2 className="text-white text-xl font-orbitron font-semibold mb-4">PLAYLISTS</h2>
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {playlists.map((playlist) => (
            <div 
              key={playlist.id}
              data-testid={`playlist-card-${playlist.id}`}
              className="flex-shrink-0 w-40"
            >
              <div className="neon-card p-3">
                <img 
                  src={playlist.cover_url}
                  alt={playlist.name}
                  className="w-full aspect-square rounded-xl object-cover mb-3"
                />
                <p className="text-white font-semibold text-sm truncate font-rajdhani">{playlist.name}</p>
                <p className="text-[#8A8A9A] text-xs truncate font-rajdhani">{playlist.tracks?.length || 0} tracks</p>
              </div>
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
    <div className="pb-[180px]">
      <h1 className="text-3xl font-orbitron font-bold tracking-wider mb-6 neon-gradient">SEARCH</h1>
      
      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative">
          <MagnifyingGlass size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#00FFAA]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tracks, artists, albums..."
            className="w-full rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-[#8A8A9A] focus:outline-none font-rajdhani"
            style={{ 
              backgroundColor: '#12121A', 
              border: '1px solid rgba(0, 255, 170, 0.3)',
              boxShadow: 'inset 0 0 20px rgba(0, 255, 170, 0.05)'
            }}
            data-testid="search-input"
          />
        </div>
      </form>
      
      {loading ? (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-2 border-[#00FFAA]/30 border-t-[#00FFAA] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#8A8A9A] font-rajdhani">Searching...</p>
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
const LibraryScreen = ({ tracks, onPlayTrack }) => {
  const [favorites, setFavorites] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  
  useEffect(() => {
    fetchFavorites();
  }, []);
  
  const fetchFavorites = async () => {
    try {
      const res = await axios.get(`${API}/favorites`);
      setFavorites(res.data.tracks);
    } catch (err) {
      console.error(err);
    }
  };
  
  const displayTracks = activeTab === "favorites" ? favorites : tracks;
  
  return (
    <div className="pb-[180px]">
      <h1 className="text-3xl font-orbitron font-bold tracking-wider mb-6 neon-gradient">LIBRARY</h1>
      
      <div className="flex gap-2 mb-6">
        <button
          data-testid="tab-all"
          onClick={() => setActiveTab("all")}
          className={`px-4 py-2 rounded-full text-sm font-rajdhani font-semibold transition-all`}
          style={{ 
            backgroundColor: activeTab === "all" ? '#00FFAA' : '#1A1A25',
            color: activeTab === "all" ? '#0A0A0F' : '#8A8A9A',
            boxShadow: activeTab === "all" ? '0 0 15px rgba(0, 255, 170, 0.5)' : 'none'
          }}
        >
          ALL TRACKS
        </button>
        <button
          data-testid="tab-favorites"
          onClick={() => { setActiveTab("favorites"); fetchFavorites(); }}
          className={`px-4 py-2 rounded-full text-sm font-rajdhani font-semibold transition-all flex items-center gap-2`}
          style={{ 
            backgroundColor: activeTab === "favorites" ? '#FF00FF' : '#1A1A25',
            color: activeTab === "favorites" ? 'white' : '#8A8A9A',
            boxShadow: activeTab === "favorites" ? '0 0 15px rgba(255, 0, 255, 0.5)' : 'none'
          }}
        >
          <Heart weight="fill" size={14} /> FAVORITES
        </button>
      </div>
      
      {displayTracks.length === 0 ? (
        <div className="text-center py-12">
          <Heart size={48} className="text-[#1A1A25] mx-auto mb-4" />
          <p className="text-[#8A8A9A] font-rajdhani">No favorites yet</p>
          <p className="text-[#8A8A9A]/60 text-sm mt-2 font-rajdhani">Tap the heart icon while playing to add favorites</p>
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
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedPlaylist, setGeneratedPlaylist] = useState(null);
  const [error, setError] = useState(null);
  
  const availableGenres = ["Electronic", "Hip-Hop", "Jazz", "Synthwave", "Indie", "Lo-Fi", "Pop", "Funk", "Ambient"];
  const moods = ["Happy", "Relaxed", "Energetic", "Melancholic", "Focused", "Party"];
  
  const toggleGenre = (genre) => {
    setGenres(prev => 
      prev.includes(genre) 
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };
  
  const generatePlaylist = async () => {
    if (!mood) {
      setError("Please select a mood");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const res = await axios.post(`${API}/ai/generate-playlist`, {
        mood,
        genres,
        description: description || null
      });
      setGeneratedPlaylist(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to generate playlist. Please try again.");
    }
    setLoading(false);
  };
  
  return (
    <div className="pb-[180px]">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ 
          background: 'linear-gradient(135deg, #FF00FF, #00FFAA)',
          boxShadow: '0 0 20px rgba(255, 0, 255, 0.5)'
        }}>
          <Brain weight="fill" size={20} className="text-white" />
        </div>
        <h1 className="text-3xl font-orbitron font-bold tracking-wider neon-gradient">AI PLAYLIST</h1>
      </div>
      <p className="text-[#8A8A9A] text-sm font-rajdhani mb-6">
        L'IA crée des playlists intelligentes à partir de votre bibliothèque
      </p>
      
      {generatedPlaylist ? (
        <div>
          <button
            onClick={() => setGeneratedPlaylist(null)}
            className="flex items-center gap-2 mb-6 font-rajdhani"
            style={{ color: '#00FFAA' }}
            data-testid="back-to-generator"
          >
            <CaretLeft size={20} /> Create Another
          </button>
          
          <div className="ai-card p-6 mb-6">
            <div className="flex items-start gap-4">
              <img 
                src={generatedPlaylist.cover_url}
                alt={generatedPlaylist.name}
                className="w-24 h-24 rounded-xl object-cover"
                style={{ boxShadow: '0 0 20px rgba(255, 0, 255, 0.4)' }}
              />
              <div>
                <p className="text-xs uppercase tracking-[0.2em] font-rajdhani mb-1" style={{ color: '#FF00FF' }}>AI GENERATED</p>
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
          {/* Mood Selection */}
          <div>
            <label className="text-[#8A8A9A] text-xs uppercase tracking-[0.2em] font-rajdhani mb-3 block">
              Select your mood
            </label>
            <div className="flex flex-wrap gap-2">
              {moods.map((m) => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  data-testid={`mood-${m.toLowerCase()}`}
                  className="px-4 py-2 rounded-full text-sm font-rajdhani font-medium transition-all"
                  style={{ 
                    backgroundColor: mood === m ? '#FF00FF' : '#1A1A25',
                    color: mood === m ? 'white' : '#8A8A9A',
                    border: `1px solid ${mood === m ? '#FF00FF' : 'rgba(255, 0, 255, 0.2)'}`,
                    boxShadow: mood === m ? '0 0 15px rgba(255, 0, 255, 0.5)' : 'none'
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          
          {/* Genre Selection */}
          <div>
            <label className="text-[#8A8A9A] text-xs uppercase tracking-[0.2em] font-rajdhani mb-3 block">
              Preferred genres (optional)
            </label>
            <div className="flex flex-wrap gap-2">
              {availableGenres.map((g) => (
                <button
                  key={g}
                  onClick={() => toggleGenre(g)}
                  data-testid={`genre-${g.toLowerCase()}`}
                  className="px-4 py-2 rounded-full text-sm font-rajdhani font-medium transition-all"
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
          
          {/* Description */}
          <div>
            <label className="text-[#8A8A9A] text-xs uppercase tracking-[0.2em] font-rajdhani mb-3 block">
              Additional preferences (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="E.g., Perfect for a late night coding session..."
              className="w-full rounded-xl py-3 px-4 text-white placeholder:text-[#8A8A9A]/50 focus:outline-none font-rajdhani resize-none h-24"
              style={{ 
                backgroundColor: '#12121A', 
                border: '1px solid rgba(0, 255, 170, 0.2)'
              }}
              data-testid="ai-description-input"
            />
          </div>
          
          {error && (
            <p className="text-[#FF00FF] text-sm font-rajdhani">{error}</p>
          )}
          
          <button
            onClick={generatePlaylist}
            disabled={loading}
            data-testid="generate-playlist-button"
            className="w-full py-4 rounded-xl font-orbitron font-bold text-lg active:scale-[0.98] transition-transform disabled:opacity-50"
            style={{ 
              background: 'linear-gradient(135deg, #FF00FF, #00FFAA)',
              color: 'white',
              boxShadow: '0 0 30px rgba(255, 0, 255, 0.4)'
            }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                GENERATING...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Sparkle weight="fill" size={20} />
                GENERATE PLAYLIST
              </span>
            )}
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
      className="fixed bottom-0 left-0 w-full z-[100] glass-neon"
      style={{ 
        backgroundColor: 'rgba(10, 10, 15, 0.95)',
        borderTop: '1px solid rgba(0, 255, 170, 0.2)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 16px), 16px)'
      }}
    >
      <div className="flex items-center justify-around py-3">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            data-testid={`nav-${id}`}
            className="flex flex-col items-center gap-1 py-2 px-4 transition-all"
            style={{ 
              color: activeTab === id ? (id === 'ai' ? '#FF00FF' : '#00FFAA') : '#8A8A9A',
              textShadow: activeTab === id ? `0 0 10px ${id === 'ai' ? 'rgba(255, 0, 255, 0.7)' : 'rgba(0, 255, 170, 0.7)'}` : 'none'
            }}
          >
            <Icon weight={activeTab === id ? "fill" : "regular"} size={24} />
            <span className="text-xs font-rajdhani font-semibold">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

// Main App Component
function App() {
  const [tracks, setTracks] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [activeTab, setActiveTab] = useState("home");
  const [showFullPlayer, setShowFullPlayer] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Initialize smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      smoothTouch: true,
    });
    
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    
    return () => lenis.destroy();
  }, []);
  
  // Fetch data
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
        console.error("Failed to fetch data:", err);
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
          <div className="w-12 h-12 border-2 border-[#00FFAA]/30 border-t-[#00FFAA] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#8A8A9A] font-rajdhani">Loading your music...</p>
        </div>
      </div>
    );
  }
  
  return (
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
  );
}

// Separate component to use audio context
const AppContent = ({ tracks, playlists, activeTab, setActiveTab, showFullPlayer, setShowFullPlayer }) => {
  const { playTrack, currentTrack } = useAudio();
  
  const handlePlayTrack = (track) => {
    playTrack(track);
  };
  
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0A0A0F' }}>
      <main className="px-4 pt-6">
        {activeTab === "home" && (
          <HomeScreen tracks={tracks} playlists={playlists} onPlayTrack={handlePlayTrack} />
        )}
        {activeTab === "search" && (
          <SearchScreen onPlayTrack={handlePlayTrack} />
        )}
        {activeTab === "library" && (
          <LibraryScreen tracks={tracks} onPlayTrack={handlePlayTrack} />
        )}
        {activeTab === "ai" && (
          <AIPlaylistScreen onPlayTrack={handlePlayTrack} />
        )}
      </main>
      
      {currentTrack && !showFullPlayer && (
        <MiniPlayer onExpand={() => setShowFullPlayer(true)} />
      )}
      
      {showFullPlayer && (
        <FullScreenPlayer 
          onClose={() => setShowFullPlayer(false)} 
          tracks={tracks}
        />
      )}
      
      {!showFullPlayer && (
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      )}
    </div>
  );
};

export default App;
