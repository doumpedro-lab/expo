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
  X,
  CaretLeft,
  MusicNote,
  SpeakerHigh,
  SpeakerLow,
  SpeakerNone,
  Sliders,
  Waveform,
} from "@phosphor-icons/react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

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
  bass_boost: { name: "Bass Boost", gains: [6, 5, 4, 2, 0, 0, 0, 0, 0, 0] },
  treble_boost: { name: "Treble Boost", gains: [0, 0, 0, 0, 0, 1, 2, 4, 5, 6] },
  vocal: { name: "Vocal", gains: [-2, -1, 0, 2, 4, 4, 3, 1, 0, -1] },
  rock: { name: "Rock", gains: [4, 3, 1, 0, -1, 0, 2, 3, 4, 4] },
  pop: { name: "Pop", gains: [-1, 0, 2, 4, 4, 2, 0, -1, -1, -1] },
  jazz: { name: "Jazz", gains: [3, 2, 1, 2, -1, -1, 0, 1, 2, 3] },
  classical: { name: "Classical", gains: [4, 3, 2, 1, -1, -1, 0, 2, 3, 4] },
  electronic: { name: "Electronic", gains: [4, 3, 1, 0, -2, 0, 1, 3, 4, 4] },
  hip_hop: { name: "Hip-Hop", gains: [5, 4, 2, 1, 0, -1, 0, 1, 2, 2] },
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

  // Initialize Web Audio API
  const initAudioContext = useCallback(() => {
    if (audioContextRef.current) return;
    
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioContextRef.current = new AudioCtx();
    
    // Create source node from audio element
    sourceNodeRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
    
    // Create gain node for volume
    gainNodeRef.current = audioContextRef.current.createGain();
    gainNodeRef.current.gain.value = volume;
    
    // Create analyser for visualization
    analyserRef.current = audioContextRef.current.createAnalyser();
    analyserRef.current.fftSize = 64;
    
    // Create EQ filters (10-band parametric equalizer)
    eqFiltersRef.current = EQ_BANDS.map((band, index) => {
      const filter = audioContextRef.current.createBiquadFilter();
      filter.type = index === 0 ? "lowshelf" : index === EQ_BANDS.length - 1 ? "highshelf" : "peaking";
      filter.frequency.value = band.freq;
      filter.Q.value = 1.4; // Quality factor
      filter.gain.value = eqGains[index];
      return filter;
    });
    
    // Connect nodes: source -> filters -> gain -> analyser -> destination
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

  // Update EQ filter gains when changed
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

  // Analyser animation loop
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
    
    // Initialize audio context on first play (requires user interaction)
    initAudioContext();
    
    // Resume audio context if suspended
    if (audioContextRef.current?.state === "suspended") {
      audioContextRef.current.resume();
    }
    
    // Stop current audio before playing new one
    audio.pause();
    audio.currentTime = 0;
    
    // Set new source and play
    audio.src = track.audio_url;
    audio.volume = 1; // Volume controlled by gain node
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
    
    // Resume audio context if needed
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
    playTrack,
    togglePlayPause,
    seek,
    changeVolume,
    setCurrentTrack,
    setEqBandGain,
    applyPreset,
    toggleEq,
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
    setEqBandGain, 
    applyPreset, 
    toggleEq 
  } = useAudio();
  
  return (
    <div className="fixed inset-0 z-50 bg-zinc-950 flex flex-col" data-testid="equalizer-screen">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <button 
          data-testid="close-equalizer"
          onClick={onClose}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors"
        >
          <CaretLeft size={24} className="text-zinc-50" />
        </button>
        <div className="flex items-center gap-2">
          <Waveform size={20} className="text-emerald-400" />
          <p className="text-zinc-50 font-outfit font-semibold">Equalizer</p>
        </div>
        <button
          data-testid="eq-toggle"
          onClick={toggleEq}
          className={`px-3 py-1.5 rounded-full text-xs font-manrope font-medium transition-colors ${
            isEqEnabled 
              ? "bg-emerald-500 text-zinc-950" 
              : "bg-zinc-800 text-zinc-400"
          }`}
        >
          {isEqEnabled ? "ON" : "OFF"}
        </button>
      </div>
      
      {/* Visualizer */}
      <div className="px-4 pt-4">
        <div className="h-16 flex items-end justify-around gap-1 bg-zinc-900/50 rounded-xl p-2">
          {Array.from({ length: 16 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 bg-gradient-to-t from-emerald-500 to-emerald-300 rounded-t transition-all duration-75"
              style={{ 
                height: `${Math.max(4, (analyserData[i * 2] || 0) / 255 * 100)}%`,
                opacity: isEqEnabled ? 1 : 0.3
              }}
            />
          ))}
        </div>
      </div>
      
      {/* Presets */}
      <div className="px-4 pt-6">
        <p className="text-zinc-400 text-xs uppercase tracking-[0.2em] font-manrope mb-3">Presets</p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(EQ_PRESETS).map(([key, preset]) => (
            <button
              key={key}
              data-testid={`preset-${key}`}
              onClick={() => applyPreset(key)}
              className={`px-3 py-1.5 rounded-full text-sm font-manrope transition-all ${
                currentPreset === key
                  ? "bg-emerald-500 text-zinc-950 font-medium"
                  : "bg-zinc-900/60 border border-white/10 text-zinc-400 hover:text-zinc-50 hover:bg-white/5"
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>
      
      {/* EQ Bands */}
      <div className="flex-1 px-2 pt-6 pb-4 overflow-hidden">
        <p className="text-zinc-400 text-xs uppercase tracking-[0.2em] font-manrope mb-4 px-2">Manual Adjustment</p>
        
        {/* dB Scale on left */}
        <div className="flex h-[280px]">
          <div className="flex flex-col justify-between text-zinc-600 text-[10px] font-manrope pr-2 py-2">
            <span>+12</span>
            <span>+6</span>
            <span>0</span>
            <span>-6</span>
            <span>-12</span>
          </div>
          
          {/* EQ Sliders */}
          <div className="flex-1 flex items-stretch justify-between">
            {EQ_BANDS.map((band, index) => (
              <div key={band.freq} className="flex flex-col items-center w-[9%]">
                {/* Gain value */}
                <span className={`text-xs font-manrope font-medium mb-2 ${
                  eqGains[index] > 0 ? "text-emerald-400" : eqGains[index] < 0 ? "text-red-400" : "text-zinc-500"
                }`}>
                  {eqGains[index] > 0 ? "+" : ""}{eqGains[index]}
                </span>
                
                {/* Slider container */}
                <div className="flex-1 relative flex flex-col items-center w-full">
                  {/* Background track */}
                  <div className="absolute inset-x-0 top-0 bottom-0 flex justify-center">
                    <div className="w-1 h-full bg-zinc-800 rounded-full">
                      {/* Zero line marker */}
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-0.5 bg-zinc-600" />
                    </div>
                  </div>
                  
                  {/* Active fill */}
                  <div className="absolute inset-x-0 flex justify-center pointer-events-none">
                    <div 
                      className="w-1 bg-emerald-500 rounded-full transition-all"
                      style={{
                        position: 'absolute',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        top: eqGains[index] >= 0 ? `${50 - (eqGains[index] / 12 * 50)}%` : '50%',
                        bottom: eqGains[index] < 0 ? `${50 + (eqGains[index] / 12 * 50)}%` : '50%',
                        opacity: isEqEnabled ? 1 : 0.3
                      }}
                    />
                  </div>
                  
                  {/* Range input */}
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
                    aria-label={`${band.label} Hz equalizer band`}
                  />
                </div>
                
                {/* Frequency label */}
                <span className="text-zinc-500 text-[10px] font-manrope mt-2">{band.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Reset button */}
      <div className="px-4 pb-6">
        <button
          data-testid="reset-eq"
          onClick={() => applyPreset("flat")}
          className="w-full py-3 rounded-xl bg-zinc-900/60 border border-white/10 text-zinc-400 font-manrope text-sm hover:bg-white/5 transition-colors"
        >
          Reset to Flat
        </button>
      </div>
    </div>
  );
};

// Lyrics Display Component (improved)
const LyricsDisplay = ({ lyrics, currentTime, isLoading }) => {
  const lyricsRef = useRef(null);
  
  // Parse lyrics into lines with timing (if available)
  const parsedLyrics = lyrics ? lyrics.split('\n').map((line, index) => ({
    text: line,
    index,
    isSection: line.startsWith('[') && line.endsWith(']'),
  })) : [];
  
  return (
    <div 
      ref={lyricsRef}
      className="w-full h-full overflow-y-auto scrollbar-thin px-2"
      data-testid="lyrics-display"
    >
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-full">
          <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mb-4" />
          <p className="text-zinc-400 font-manrope">Loading lyrics...</p>
        </div>
      ) : parsedLyrics.length > 0 ? (
        <div className="space-y-3 py-4">
          {parsedLyrics.map((line, index) => (
            <p 
              key={index}
              className={`transition-all duration-300 ${
                line.isSection 
                  ? "text-emerald-400 text-sm font-outfit font-semibold mt-6 mb-2" 
                  : line.text.trim() === ""
                    ? "h-4"
                    : "text-zinc-300 text-base font-manrope leading-relaxed"
              }`}
            >
              {line.text}
            </p>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <TextAa size={48} className="text-zinc-700 mb-4" />
          <p className="text-zinc-400 font-manrope">No lyrics available</p>
          <p className="text-zinc-500 text-sm font-manrope mt-2">Lyrics for this track haven't been added yet</p>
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
    <div 
      data-testid="mini-player"
      className="fixed bottom-[88px] left-0 w-full z-40 px-3"
    >
      <div 
        className="backdrop-blur-2xl bg-zinc-900/80 border border-white/10 rounded-2xl p-3 shadow-[0_8px_32px_rgba(0,0,0,0.4)] cursor-pointer"
        onClick={onExpand}
      >
        <div className="flex items-center gap-3">
          <img 
            src={currentTrack.cover_url} 
            alt={currentTrack.title}
            className="w-12 h-12 rounded-xl object-cover"
          />
          <div className="flex-1 min-w-0">
            <p className="text-zinc-50 font-medium text-sm truncate font-outfit">{currentTrack.title}</p>
            <p className="text-zinc-400 text-xs truncate font-manrope">{currentTrack.artist}</p>
          </div>
          <button
            data-testid="mini-player-play-pause"
            onClick={(e) => {
              e.stopPropagation();
              togglePlayPause();
            }}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-emerald-500 text-zinc-950 active:scale-95 transition-transform"
          >
            {isPlaying ? <Pause weight="fill" size={20} /> : <Play weight="fill" size={20} />}
          </button>
        </div>
        <div className="mt-2 h-1 bg-zinc-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-emerald-500 transition-all duration-100"
            style={{ width: `${progress}%` }}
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
      // Pre-fetch lyrics when track changes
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
    setLyrics(null); // Reset lyrics for new track
  };
  
  const playPrevious = () => {
    if (!tracks || !currentTrack) return;
    const currentIndex = tracks.findIndex(t => t.id === currentTrack.id);
    const prevIndex = (currentIndex - 1 + tracks.length) % tracks.length;
    playTrack(tracks[prevIndex]);
    setLyrics(null); // Reset lyrics for new track
  };
  
  if (!currentTrack) return null;
  
  // Show full equalizer screen
  if (showEqualizer) {
    return <Equalizer onClose={() => setShowEqualizer(false)} />;
  }
  
  const progress = duration ? (currentTime / duration) * 100 : 0;
  
  const VolumeIcon = volume === 0 ? SpeakerNone : volume < 0.5 ? SpeakerLow : SpeakerHigh;
  
  return (
    <div className="fixed inset-0 z-50 bg-zinc-950 flex flex-col" data-testid="full-screen-player">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <button 
          data-testid="close-player"
          onClick={onClose}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors"
        >
          <CaretLeft size={24} className="text-zinc-50" />
        </button>
        <p className="text-zinc-400 text-xs uppercase tracking-[0.2em] font-manrope">Now Playing</p>
        <button
          data-testid="open-equalizer"
          onClick={toggleEqualizerView}
          className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${
            isEqEnabled ? "text-emerald-400" : "text-zinc-400 hover:text-zinc-50"
          }`}
        >
          <Sliders size={20} />
        </button>
      </div>
      
      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 overflow-hidden">
        {showLyrics ? (
          <div className="w-full h-full max-h-[55vh]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-emerald-400 text-lg font-outfit font-semibold">Lyrics</h3>
              <p className="text-zinc-500 text-sm font-manrope">{currentTrack.title}</p>
            </div>
            <LyricsDisplay 
              lyrics={lyrics} 
              currentTime={currentTime} 
              isLoading={loadingLyrics} 
            />
          </div>
        ) : (
          <>
            <img 
              src={currentTrack.cover_url}
              alt={currentTrack.title}
              className="w-full max-w-[280px] aspect-square rounded-3xl object-cover shadow-[0_20px_60px_rgba(0,0,0,0.5)]"
            />
            <div className="mt-8 text-center w-full">
              <h2 className="text-zinc-50 text-2xl font-outfit font-bold tracking-tight truncate">
                {currentTrack.title}
              </h2>
              <p className="text-zinc-400 font-manrope mt-1">{currentTrack.artist}</p>
              <p className="text-zinc-500 text-sm font-manrope mt-1">{currentTrack.album}</p>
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
            className="w-full h-1 bg-zinc-700 rounded-full appearance-none cursor-pointer accent-emerald-500"
            data-testid="progress-slider"
          />
          <div className="flex justify-between mt-2 text-xs text-zinc-400 font-manrope">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
        
        {/* Main controls */}
        <div className="flex items-center justify-center gap-8 mb-6">
          <button 
            data-testid="previous-button"
            onClick={playPrevious}
            className="w-12 h-12 flex items-center justify-center text-zinc-50 active:scale-95 transition-transform"
          >
            <SkipBack weight="fill" size={28} />
          </button>
          <button
            data-testid="play-pause-button"
            onClick={togglePlayPause}
            className="w-16 h-16 flex items-center justify-center rounded-full bg-emerald-500 text-zinc-950 active:scale-95 transition-transform"
          >
            {isPlaying ? <Pause weight="fill" size={32} /> : <Play weight="fill" size={32} />}
          </button>
          <button 
            data-testid="next-button"
            onClick={playNext}
            className="w-12 h-12 flex items-center justify-center text-zinc-50 active:scale-95 transition-transform"
          >
            <SkipForward weight="fill" size={28} />
          </button>
        </div>
        
        {/* Secondary controls */}
        <div className="flex items-center justify-between">
          <button
            data-testid="favorite-button"
            onClick={toggleFavorite}
            className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${
              isFavorite ? "text-emerald-400" : "text-zinc-400 hover:text-zinc-50"
            }`}
          >
            <Heart weight={isFavorite ? "fill" : "regular"} size={24} />
          </button>
          
          <div className="flex items-center gap-2 flex-1 mx-4">
            <VolumeIcon size={20} className="text-zinc-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => changeVolume(parseFloat(e.target.value))}
              className="flex-1 h-1 bg-zinc-700 rounded-full appearance-none cursor-pointer accent-emerald-500"
              data-testid="volume-slider"
            />
          </div>
          
          <button
            data-testid="lyrics-toggle"
            onClick={toggleLyrics}
            className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${
              showLyrics ? "text-emerald-400" : "text-zinc-400 hover:text-zinc-50"
            }`}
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
      className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group"
    >
      <span className="w-6 text-zinc-500 text-sm font-manrope">{index + 1}</span>
      <img 
        src={track.cover_url} 
        alt={track.title}
        className="w-12 h-12 rounded-lg object-cover"
      />
      <div className="flex-1 min-w-0">
        <p className="text-zinc-50 font-medium text-sm truncate font-outfit">{track.title}</p>
        <p className="text-zinc-400 text-xs truncate font-manrope">{track.artist}</p>
      </div>
      <span className="text-zinc-500 text-sm font-manrope">{formatTime(track.duration)}</span>
      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
        <Play weight="fill" size={20} className="text-emerald-400" />
      </div>
    </div>
  );
};

// Home Screen
const HomeScreen = ({ tracks, playlists, onPlayTrack }) => {
  return (
    <div className="pb-[180px]">
      <h1 className="text-zinc-50 text-3xl font-outfit font-bold tracking-tight mb-6">
        Welcome Back
      </h1>
      
      {/* Recently Added */}
      <section className="mb-8">
        <h2 className="text-zinc-50 text-xl font-outfit font-semibold mb-4">Recently Added</h2>
        <div className="grid grid-cols-2 gap-4">
          {tracks.slice(0, 4).map((track) => (
            <div 
              key={track.id}
              data-testid={`home-track-${track.id}`}
              onClick={() => onPlayTrack(track)}
              className="backdrop-blur-xl bg-zinc-900/60 border border-white/10 rounded-2xl p-3 cursor-pointer hover:bg-white/5 transition-colors"
            >
              <img 
                src={track.cover_url}
                alt={track.title}
                className="w-full aspect-square rounded-xl object-cover mb-3"
              />
              <p className="text-zinc-50 font-medium text-sm truncate font-outfit">{track.title}</p>
              <p className="text-zinc-400 text-xs truncate font-manrope">{track.artist}</p>
            </div>
          ))}
        </div>
      </section>
      
      {/* Playlists */}
      <section className="mb-8">
        <h2 className="text-zinc-50 text-xl font-outfit font-semibold mb-4">Your Playlists</h2>
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {playlists.map((playlist) => (
            <div 
              key={playlist.id}
              data-testid={`playlist-card-${playlist.id}`}
              className="flex-shrink-0 w-40"
            >
              <div className="backdrop-blur-xl bg-zinc-900/60 border border-white/10 rounded-2xl p-3">
                <img 
                  src={playlist.cover_url}
                  alt={playlist.name}
                  className="w-full aspect-square rounded-xl object-cover mb-3"
                />
                <p className="text-zinc-50 font-medium text-sm truncate font-outfit">{playlist.name}</p>
                <p className="text-zinc-400 text-xs truncate font-manrope">{playlist.tracks?.length || 0} tracks</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      
      {/* All Tracks */}
      <section>
        <h2 className="text-zinc-50 text-xl font-outfit font-semibold mb-4">All Tracks</h2>
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-white/10 rounded-2xl">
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
      <h1 className="text-zinc-50 text-3xl font-outfit font-bold tracking-tight mb-6">
        Search
      </h1>
      
      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative">
          <MagnifyingGlass size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tracks, artists, albums..."
            className="w-full bg-zinc-900/60 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-zinc-50 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50 font-manrope"
            data-testid="search-input"
          />
        </div>
      </form>
      
      {loading ? (
        <div className="text-center py-8">
          <p className="text-zinc-400">Searching...</p>
        </div>
      ) : results.length > 0 ? (
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-white/10 rounded-2xl">
          {results.map((track, index) => (
            <TrackItem key={track.id} track={track} index={index} onPlay={onPlayTrack} />
          ))}
        </div>
      ) : query && (
        <div className="text-center py-8">
          <MusicNote size={48} className="text-zinc-600 mx-auto mb-4" />
          <p className="text-zinc-400">No results found</p>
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
      <h1 className="text-zinc-50 text-3xl font-outfit font-bold tracking-tight mb-6">
        Library
      </h1>
      
      <div className="flex gap-2 mb-6">
        <button
          data-testid="tab-all"
          onClick={() => setActiveTab("all")}
          className={`px-4 py-2 rounded-full text-sm font-manrope transition-colors ${
            activeTab === "all" 
              ? "bg-emerald-500 text-zinc-950" 
              : "bg-zinc-900/60 text-zinc-400 hover:text-zinc-50"
          }`}
        >
          All Tracks
        </button>
        <button
          data-testid="tab-favorites"
          onClick={() => { setActiveTab("favorites"); fetchFavorites(); }}
          className={`px-4 py-2 rounded-full text-sm font-manrope transition-colors ${
            activeTab === "favorites" 
              ? "bg-emerald-500 text-zinc-950" 
              : "bg-zinc-900/60 text-zinc-400 hover:text-zinc-50"
          }`}
        >
          Favorites
        </button>
      </div>
      
      {displayTracks.length === 0 ? (
        <div className="text-center py-12">
          <Heart size={48} className="text-zinc-600 mx-auto mb-4" />
          <p className="text-zinc-400">No favorites yet</p>
          <p className="text-zinc-500 text-sm mt-2">Tap the heart icon while playing to add favorites</p>
        </div>
      ) : (
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-white/10 rounded-2xl">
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
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
          <Sparkle weight="fill" size={20} className="text-zinc-950" />
        </div>
        <h1 className="text-zinc-50 text-3xl font-outfit font-bold tracking-tight">
          AI Playlist
        </h1>
      </div>
      
      {generatedPlaylist ? (
        <div>
          <button
            onClick={() => setGeneratedPlaylist(null)}
            className="flex items-center gap-2 text-emerald-400 mb-6 font-manrope"
            data-testid="back-to-generator"
          >
            <CaretLeft size={20} /> Create Another
          </button>
          
          <div className="backdrop-blur-xl bg-gradient-to-br from-zinc-900/80 to-emerald-950/30 border border-emerald-500/20 rounded-2xl p-6 mb-6">
            <div className="flex items-start gap-4">
              <img 
                src={generatedPlaylist.cover_url}
                alt={generatedPlaylist.name}
                className="w-24 h-24 rounded-xl object-cover"
              />
              <div>
                <p className="text-emerald-400 text-xs uppercase tracking-[0.2em] font-manrope mb-1">AI Generated</p>
                <h2 className="text-zinc-50 text-xl font-outfit font-bold">{generatedPlaylist.name}</h2>
                <p className="text-zinc-400 text-sm font-manrope mt-1">{generatedPlaylist.description}</p>
              </div>
            </div>
          </div>
          
          <div className="backdrop-blur-xl bg-zinc-900/60 border border-white/10 rounded-2xl">
            {generatedPlaylist.track_details?.map((track, index) => (
              <TrackItem key={track.id} track={track} index={index} onPlay={onPlayTrack} />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Mood Selection */}
          <div>
            <label className="text-zinc-400 text-xs uppercase tracking-[0.2em] font-manrope mb-3 block">
              Select your mood
            </label>
            <div className="flex flex-wrap gap-2">
              {moods.map((m) => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  data-testid={`mood-${m.toLowerCase()}`}
                  className={`px-4 py-2 rounded-full text-sm font-manrope transition-all ${
                    mood === m 
                      ? "bg-emerald-500 text-zinc-950 font-medium" 
                      : "bg-zinc-900/60 border border-white/10 text-zinc-400 hover:text-zinc-50 hover:bg-white/5"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          
          {/* Genre Selection */}
          <div>
            <label className="text-zinc-400 text-xs uppercase tracking-[0.2em] font-manrope mb-3 block">
              Preferred genres (optional)
            </label>
            <div className="flex flex-wrap gap-2">
              {availableGenres.map((g) => (
                <button
                  key={g}
                  onClick={() => toggleGenre(g)}
                  data-testid={`genre-${g.toLowerCase()}`}
                  className={`px-4 py-2 rounded-full text-sm font-manrope transition-all ${
                    genres.includes(g)
                      ? "bg-emerald-500/20 border border-emerald-500/50 text-emerald-400" 
                      : "bg-zinc-900/60 border border-white/10 text-zinc-400 hover:text-zinc-50"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          
          {/* Description */}
          <div>
            <label className="text-zinc-400 text-xs uppercase tracking-[0.2em] font-manrope mb-3 block">
              Additional preferences (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="E.g., Perfect for a late night coding session..."
              className="w-full bg-zinc-900/60 border border-white/10 rounded-xl py-3 px-4 text-zinc-50 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50 font-manrope resize-none h-24"
              data-testid="ai-description-input"
            />
          </div>
          
          {error && (
            <p className="text-red-400 text-sm font-manrope">{error}</p>
          )}
          
          <button
            onClick={generatePlaylist}
            disabled={loading}
            data-testid="generate-playlist-button"
            className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-zinc-950 font-outfit font-semibold text-lg active:scale-[0.98] transition-transform disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />
                Generating...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Sparkle weight="fill" size={20} />
                Generate Playlist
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
    { id: "home", icon: House, label: "Home" },
    { id: "search", icon: MagnifyingGlass, label: "Search" },
    { id: "library", icon: Playlist, label: "Library" },
    { id: "ai", icon: Sparkle, label: "AI" },
  ];
  
  return (
    <nav 
      data-testid="bottom-navigation"
      className="fixed left-0 w-full z-[100] backdrop-blur-2xl bg-zinc-950/95 border-t border-white/10"
      style={{ 
        bottom: 'max(env(safe-area-inset-bottom, 16px), 16px)',
        paddingBottom: '16px'
      }}
    >
      <div className="flex items-center justify-around py-3">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            data-testid={`nav-${id}`}
            className={`flex flex-col items-center gap-1 py-2 px-4 transition-colors ${
              activeTab === id ? "text-emerald-400" : "text-zinc-500"
            }`}
          >
            <Icon weight={activeTab === id ? "fill" : "regular"} size={24} />
            <span className="text-xs font-manrope">{label}</span>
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
  
  const handlePlayTrack = (track) => {
    // This will be called with context from AudioProvider
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <MusicNote size={48} className="text-emerald-500 mx-auto mb-4 animate-pulse" />
          <p className="text-zinc-400 font-manrope">Loading your music...</p>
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
    <div className="min-h-screen bg-zinc-950">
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
