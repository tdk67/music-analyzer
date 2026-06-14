import React, { createContext, useContext, useState } from 'react';
import { analyzeAudioWithLLM, resampleAudioBuffer, audioBufferToWav, arrayBufferToBase64 } from '../utils/openRouter';
import type { SongBlueprint, StructureSection, LyricLine } from '../utils/openRouter';
import { detectBpm } from '../utils/beatDetector';

interface AppContextType {
  apiKey: string;
  selectedModel: string;
  rawFile: File | null;
  fileName: string | null;
  fileSize: number | null;
  audioUrl: string | null;
  audioBuffer: AudioBuffer | null;
  localBpm: number | null;
  refinedBpm: number | null;
  refinedKey: string | null;
  analysisResult: SongBlueprint | null;
  isAnalyzing: boolean;
  decodingStatus: 'idle' | 'decoding' | 'decoded' | 'error';
  analysisError: string | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  zoom: number;
  volume: number;
  
  setApiKey: (key: string) => void;
  setSelectedModel: (model: string) => void;
  handleFileUpload: (file: File) => Promise<void>;
  runLlmentAnalysis: () => Promise<void>;
  clearFile: () => void;
  setRefinedBpm: (bpm: number) => void;
  setRefinedKey: (key: string) => void;
  setAnalysisResult: (result: SongBlueprint | null) => void;
  updateStructureSection: (index: number, updated: Partial<StructureSection>) => void;
  deleteStructureSection: (index: number) => void;
  addStructureSection: (section: StructureSection) => void;
  updateLyricLine: (index: number, updated: Partial<LyricLine>) => void;
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (dur: number) => void;
  setZoom: (zoom: number) => void;
  setVolume: (vol: number) => void;
  seekTo: (time: number) => void;
  // A ref-like callback to communicate seeks to WaveSurfer
  wavesurferSeekCallback: ((time: number) => void) | null;
  setWavesurferSeekCallback: (callback: ((time: number) => void) | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [apiKey, setApiKeyInternal] = useState<string>(() => localStorage.getItem('openrouter_api_key') || '');
  const [selectedModel, setSelectedModelInternal] = useState<string>(() => localStorage.getItem('openrouter_selected_model') || 'google/gemini-3.5-flash');
  
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  
  const [localBpm, setLocalBpm] = useState<number | null>(null);
  const [refinedBpm, setRefinedBpmInternal] = useState<number | null>(null);
  const [refinedKey, setRefinedKeyInternal] = useState<string | null>(null);
  
  const [analysisResult, setAnalysisResultInternal] = useState<SongBlueprint | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [decodingStatus, setDecodingStatus] = useState<'idle' | 'decoding' | 'decoded' | 'error'>('idle');
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  
  // Playback sync
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(30);
  const [volume, setVolume] = useState<number>(0.8);
  const [wavesurferSeekCallback, setWavesurferSeekCallback] = useState<((time: number) => void) | null>(null);

  // Sync API settings to localStorage
  const setApiKey = (key: string) => {
    setApiKeyInternal(key);
    localStorage.setItem('openrouter_api_key', key);
  };

  const setSelectedModel = (model: string) => {
    setSelectedModelInternal(model);
    localStorage.setItem('openrouter_selected_model', model);
  };

  const setRefinedBpm = (bpm: number) => {
    setRefinedBpmInternal(bpm);
    if (analysisResult) {
      setAnalysisResultInternal({
        ...analysisResult,
        refinedBpm: bpm
      });
    }
  };

  const setRefinedKey = (key: string) => {
    setRefinedKeyInternal(key);
    if (analysisResult) {
      setAnalysisResultInternal({
        ...analysisResult,
        key: key
      });
    }
  };

  const setAnalysisResult = (result: SongBlueprint | null) => {
    setAnalysisResultInternal(result);
    if (result) {
      setRefinedBpmInternal(result.refinedBpm);
      setRefinedKeyInternal(result.key);
    }
  };

  // Handle local file upload & decoding
  const handleFileUpload = async (file: File) => {
    clearFile();
    setRawFile(file);
    setFileName(file.name);
    setFileSize(file.size);
    setDecodingStatus('decoding');
    
    try {
      // Create local URL for playback
      const url = URL.createObjectURL(file);
      setAudioUrl(url);
      
      // Decode audio for DSP analysis
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const arrayBuffer = await file.arrayBuffer();
      const decodedBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      
      setAudioBuffer(decodedBuffer);
      setDuration(decodedBuffer.duration);
      setDecodingStatus('decoded');
      
      // Run local DSP beat detection in the background
      const detected = await detectBpm(decodedBuffer);
      setLocalBpm(detected);
      
      // Pre-populate refined BPM with local result if no LLM run yet
      setRefinedBpmInternal(detected);
    } catch (error) {
      console.error('Error loading audio:', error);
      setDecodingStatus('error');
    }
  };

  // Run LLM Analysis on the uploaded file
  const runLlmentAnalysis = async () => {
    if (!rawFile || !apiKey) {
      setAnalysisError('Missing API key or audio file.');
      return;
    }
    
    setIsAnalyzing(true);
    setAnalysisError(null);
    
    try {
      if (!audioBuffer) {
        throw new Error('Audio data has not been decoded into memory yet.');
      }
      
      // Resample decoded AudioBuffer to 16kHz Mono to heavily compress request body
      const resampled = await resampleAudioBuffer(audioBuffer, 16000);
      const wavArrayBuffer = audioBufferToWav(resampled);
      const base64 = arrayBufferToBase64(wavArrayBuffer);
      
      const blueprint = await analyzeAudioWithLLM(
        base64,
        'audio/wav', // Encoded payload is always a standard WAV
        apiKey,
        selectedModel
      );
      
      setAnalysisResult(blueprint);
    } catch (err: any) {
      console.error('LLM Analysis Error:', err);
      setAnalysisError(err.message || 'An error occurred during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Reset file states
  const clearFile = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setRawFile(null);
    setFileName(null);
    setFileSize(null);
    setAudioUrl(null);
    setAudioBuffer(null);
    setLocalBpm(null);
    setRefinedBpmInternal(null);
    setRefinedKeyInternal(null);
    setAnalysisResultInternal(null);
    setAnalysisError(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setDecodingStatus('idle');
  };

  // Modify analysis results manually
  const updateStructureSection = (index: number, updated: Partial<StructureSection>) => {
    if (!analysisResult) return;
    
    const updatedStructure = [...analysisResult.structure];
    updatedStructure[index] = {
      ...updatedStructure[index],
      ...updated
    };
    
    // Sort by timestamp
    updatedStructure.sort((a, b) => a.time - b.time);
    
    setAnalysisResultInternal({
      ...analysisResult,
      structure: updatedStructure
    });
  };

  const deleteStructureSection = (index: number) => {
    if (!analysisResult) return;
    
    const updatedStructure = analysisResult.structure.filter((_, idx) => idx !== index);
    
    setAnalysisResultInternal({
      ...analysisResult,
      structure: updatedStructure
    });
  };

  const addStructureSection = (section: StructureSection) => {
    if (!analysisResult) return;
    
    const updatedStructure = [...analysisResult.structure, section];
    updatedStructure.sort((a, b) => a.time - b.time);
    
    setAnalysisResultInternal({
      ...analysisResult,
      structure: updatedStructure
    });
  };

  const updateLyricLine = (index: number, updated: Partial<LyricLine>) => {
    if (!analysisResult) return;
    
    const updatedLyrics = [...analysisResult.lyrics];
    updatedLyrics[index] = {
      ...updatedLyrics[index],
      ...updated
    };
    
    updatedLyrics.sort((a, b) => a.time - b.time);
    
    setAnalysisResultInternal({
      ...analysisResult,
      lyrics: updatedLyrics
    });
  };

  const seekTo = (time: number) => {
    setCurrentTime(time);
    if (wavesurferSeekCallback) {
      wavesurferSeekCallback(time);
    }
  };

  return (
    <AppContext.Provider
      value={{
        apiKey,
        selectedModel,
        rawFile,
        fileName,
        fileSize,
        audioUrl,
        audioBuffer,
        localBpm,
        refinedBpm,
        refinedKey,
        analysisResult,
        isAnalyzing,
        decodingStatus,
        analysisError,
        isPlaying,
        currentTime,
        duration,
        zoom,
        volume,
        wavesurferSeekCallback,
        
        setApiKey,
        setSelectedModel,
        handleFileUpload,
        runLlmentAnalysis,
        clearFile,
        setRefinedBpm,
        setRefinedKey,
        setAnalysisResult,
        updateStructureSection,
        deleteStructureSection,
        addStructureSection,
        updateLyricLine,
        setIsPlaying,
        setCurrentTime,
        setDuration,
        setZoom,
        setVolume,
        seekTo,
        setWavesurferSeekCallback
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
