import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Upload, Music, AlertTriangle, Sparkles, RefreshCw } from 'lucide-react';
import { formatBytes } from '../utils/openRouter';

export const FileUploader: React.FC = () => {
  const {
    apiKey,
    fileName,
    fileSize,
    localBpm,
    decodingStatus,
    isAnalyzing,
    analysisError,
    handleFileUpload,
    runLlmentAnalysis,
    clearFile
  } = useApp();

  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      await validateAndProcessFile(file);
    }
  };

  const onFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      await validateAndProcessFile(file);
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const validateAndProcessFile = async (file: File) => {
    // Check type: mp3 or wav
    const validTypes = ['audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/wave'];
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (!validTypes.includes(file.type) && extension !== 'mp3' && extension !== 'wav') {
      alert('Invalid file format. Please upload an MP3 or WAV file.');
      return;
    }

    // Capped at 100MB
    const maxSizeBytes = 100 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      alert('File size exceeds the 100MB limit. Please compress your track or use an MP3 file.');
      return;
    }

    await handleFileUpload(file);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {!fileName ? (
        // Empty Drop Zone
        <div
          className={`glass-card uploader-card ${isDragging ? 'dragging' : ''}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={triggerFileInput}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={onFileSelect}
            accept=".mp3,audio/mpeg,.wav,audio/wav"
            style={{ display: 'none' }}
          />
          <div className="uploader-icon">
            <Upload size={32} />
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
              Upload your audio track
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              Drag and drop an .mp3 or .wav file here, or click to browse
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '12px' }}>
              Supported formats: MP3, WAV (Max 100MB)
            </p>
          </div>
        </div>
      ) : (
        // File Loaded View
        <div className="glass-card meta-info-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '8px',
                background: 'rgba(59, 130, 246, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-blue)',
                border: '1px solid rgba(59, 130, 246, 0.2)'
              }}
            >
              <Music size={24} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', wordBreak: 'break-all' }}>{fileName}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                {fileSize ? formatBytes(fileSize) : ''}
              </p>
            </div>
            <button
              className="btn btn-danger btn-sm"
              onClick={clearFile}
              disabled={decodingStatus === 'decoding' || isAnalyzing}
            >
              Remove
            </button>
          </div>

          {/* Decoding Status Indicator */}
          {decodingStatus === 'decoding' && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '24px',
                gap: '12px'
              }}
            >
              <div className="loader">
                <div></div>
                <div></div>
                <div></div>
                <div></div>
              </div>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Decoding audio and generating waveform in-memory...
              </p>
            </div>
          )}

          {/* Decoded Stats & Action panel */}
          {decodingStatus === 'decoded' && (
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255, 255, 255, 0.02)', padding: '12px', borderRadius: '8px' }}>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>LOCAL BEAT DETECTION</p>
                  <p style={{ fontSize: '18px', fontWeight: '700', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {localBpm ? `${localBpm} BPM` : 'Detecting...'}
                  </p>
                </div>
                {localBpm && (
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', textAlign: 'right' }}>
                    Calculated via client-side DSP
                  </span>
                )}
              </div>

              {!apiKey ? (
                // Warn about missing OpenRouter key
                <div className="alert-banner">
                  <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                  <div>
                    <strong>OpenRouter API Key required.</strong> To perform a deep song deconstruction (genres, instruments, sections, and lyrics), please enter your API key in the Settings panel.
                  </div>
                </div>
              ) : (
                // Let's run analysis!
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {analysisError && (
                    <div className="alert-banner" style={{ background: 'rgba(244, 63, 94, 0.1)', borderColor: 'rgba(244, 63, 94, 0.2)', color: 'var(--accent-rose)' }}>
                      <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                      <div>
                        <strong>Analysis Failed:</strong> {analysisError}
                      </div>
                    </div>
                  )}

                  <button
                    className="btn btn-primary"
                    onClick={runLlmentAnalysis}
                    disabled={isAnalyzing}
                    style={{ justifyContent: 'center', padding: '14px 20px', fontSize: '15px' }}
                  >
                    {isAnalyzing ? (
                      <>
                        <RefreshCw size={18} className="spin" style={{ animation: 'spin 2s linear infinite' }} />
                        Analyzing track via OpenRouter AI...
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} />
                        Analyze Song Blueprint
                      </>
                    )}
                  </button>

                  {isAnalyzing && (
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>
                      Sending audio file directly to multimodal Gemini model. This may take 20–40 seconds depending on network speed and track length.
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
      
      {/* Dynamic spinner animation for keyframes */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
