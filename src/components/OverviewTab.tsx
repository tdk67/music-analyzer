import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Edit2, Check, X, Tag, ListMusic, Music, Award, BookOpen, Sparkles, Copy } from 'lucide-react';

export const OverviewTab: React.FC = () => {
  const {
    fileName,
    localBpm,
    refinedBpm,
    refinedKey,
    analysisResult,
    setRefinedBpm,
    setRefinedKey
  } = useApp();

  const [isEditingBpm, setIsEditingBpm] = useState(false);
  const [bpmInput, setBpmInput] = useState(refinedBpm?.toString() || '');
  
  const [isEditingKey, setIsEditingKey] = useState(false);
  const [keyInput, setKeyInput] = useState(refinedKey || '');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const saveBpm = () => {
    const parsed = parseInt(bpmInput, 10);
    if (!isNaN(parsed) && parsed > 0) {
      setRefinedBpm(parsed);
      setIsEditingBpm(false);
    }
  };

  const saveKey = () => {
    if (keyInput.trim()) {
      setRefinedKey(keyInput.trim());
      setIsEditingKey(false);
    }
  };


  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="grid-2">
        {/* Left Column: Key & BPM */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-card meta-info-card">
            <h2 className="meta-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award size={18} style={{ color: 'var(--accent-purple)' }} />
              Rhythm & Key
            </h2>
            
            <div className="meta-list">
              {/* Key Row */}
              <div className="meta-item" style={{ alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                <span className="meta-label">Musical Key</span>
                {isEditingKey ? (
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="text"
                      className="form-input"
                      value={keyInput}
                      onChange={(e) => setKeyInput(e.target.value)}
                      style={{ width: '120px', padding: '4px 8px' }}
                      placeholder="e.g. A Minor"
                    />
                    <button className="btn btn-secondary btn-icon btn-sm" onClick={saveKey} style={{ borderRadius: '6px' }}>
                      <Check size={14} />
                    </button>
                    <button className="btn btn-danger btn-icon btn-sm" onClick={() => setIsEditingKey(false)} style={{ borderRadius: '6px' }}>
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span className="meta-value" style={{ fontSize: '16px', color: 'var(--accent-purple)', fontWeight: '700' }}>
                      {refinedKey || 'N/A'}
                    </span>
                    <button
                      onClick={() => {
                        setKeyInput(refinedKey || '');
                        setIsEditingKey(true);
                      }}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                      title="Edit Key"
                    >
                      <Edit2 size={13} />
                    </button>
                  </div>
                )}
              </div>

              {/* BPM Row */}
              <div className="meta-item" style={{ alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                <span className="meta-label">Refined Tempo (BPM)</span>
                {isEditingBpm ? (
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="number"
                      className="form-input"
                      value={bpmInput}
                      onChange={(e) => setBpmInput(e.target.value)}
                      style={{ width: '120px', padding: '4px 8px' }}
                      placeholder="e.g. 120"
                    />
                    <button className="btn btn-secondary btn-icon btn-sm" onClick={saveBpm} style={{ borderRadius: '6px' }}>
                      <Check size={14} />
                    </button>
                    <button className="btn btn-danger btn-icon btn-sm" onClick={() => setIsEditingBpm(false)} style={{ borderRadius: '6px' }}>
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span className="meta-value" style={{ fontSize: '16px', color: 'var(--accent-purple)', fontWeight: '700' }}>
                      {refinedBpm ? `${refinedBpm} BPM` : 'N/A'}
                    </span>
                    <button
                      onClick={() => {
                        setBpmInput(refinedBpm?.toString() || '');
                        setIsEditingBpm(true);
                      }}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                      title="Edit BPM"
                    >
                      <Edit2 size={13} />
                    </button>
                  </div>
                )}
              </div>

              {/* Local BPM Row */}
              <div className="meta-item" style={{ padding: '8px 0' }}>
                <span className="meta-label">Local DSP BPM</span>
                <span className="meta-value" style={{ color: 'var(--accent-cyan)' }}>
                  {localBpm ? `${localBpm} BPM` : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Source File Info */}
          <div className="glass-card meta-info-card">
            <h2 className="meta-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Music size={18} style={{ color: 'var(--accent-blue)' }} />
              File Analysis Context
            </h2>
            <div className="meta-list">
              <div className="meta-item">
                <span className="meta-label">Source File</span>
                <span className="meta-value" style={{ wordBreak: 'break-all', maxWidth: '180px', textAlign: 'right' }}>
                  {fileName}
                </span>
              </div>
              {analysisResult && (
                <>
                  <div className="meta-item">
                    <span className="meta-label">Track Content</span>
                    <span className="meta-value">
                      {analysisResult.isInstrumental && (!analysisResult.lyrics || analysisResult.lyrics.length === 0) ? (
                        <span className="badge-section badge-outro">
                          Instrumental (No Vocals)
                        </span>
                      ) : (
                        <span className="badge-section badge-verse">
                          Vocal Track (Lyrics Synced)
                        </span>
                      )}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Genres & Instruments */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {analysisResult && (
            <>
              {/* Genres & Styles Card */}
              <div className="glass-card meta-info-card">
                <h2 className="meta-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Tag size={18} style={{ color: 'var(--accent-cyan)' }} />
                  Genres & Musical Style
                </h2>
                
                <div className="tag-container" style={{ marginTop: '12px' }}>
                  {analysisResult.genres.map((genre, idx) => (
                    <span key={idx} className="tag tag-accent" style={{ fontSize: '13px', padding: '6px 14px' }}>
                      {genre}
                    </span>
                  ))}
                </div>
              </div>

              {/* Dominant Instruments Card */}
              <div className="glass-card meta-info-card">
                <h2 className="meta-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ListMusic size={18} style={{ color: 'var(--accent-emerald)' }} />
                  Dominant Instruments
                </h2>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
                  {analysisResult.instruments.map((instrument, idx) => (
                    <div key={idx} className="tag-list-item">
                      <div className="dot dot-emerald" />
                      <span>{instrument}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Full Width Bottom Column: Lyric Meaning & AI Generation Prompt */}
      {analysisResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Lyric Meaning & Analysis Card */}
          {analysisResult.lyricAnalysis && (
            <div className="glass-card meta-info-card">
              <h2 className="meta-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)' }}>
                <BookOpen size={18} />
                Thematic Lyric Analysis & Song Meaning
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6', marginTop: '10px', whiteSpace: 'pre-wrap' }}>
                {analysisResult.lyricAnalysis}
              </p>
            </div>
          )}

          {/* AI Song Generator Prompt Card */}
          {analysisResult.musicGeneratorPrompt && (
            <div className="glass-card meta-info-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h2 className="meta-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-purple)', margin: 0 }}>
                    <Sparkles size={18} />
                    AI Song Generator Prompt
                  </h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '4px' }}>
                    Copy this prompt directly into Suno, Udio, or other music AI tools to replicate this track's blueprint.
                  </p>
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    navigator.clipboard.writeText(analysisResult.musicGeneratorPrompt || '');
                    setCopiedPrompt(true);
                    setTimeout(() => setCopiedPrompt(false), 2000);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  {copiedPrompt ? (
                    <>
                      <Check size={13} style={{ color: 'var(--accent-emerald)' }} /> Copied
                    </>
                  ) : (
                    <>
                      <Copy size={13} /> Copy Prompt
                    </>
                  )}
                </button>
              </div>
              <div 
                style={{ 
                  background: 'rgba(0, 0, 0, 0.25)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: '10px', 
                  padding: '16px', 
                  marginTop: '12px', 
                  fontSize: '13px', 
                  lineHeight: '1.5',
                  fontFamily: 'monospace', 
                  color: 'var(--text-primary)',
                  whiteSpace: 'pre-wrap',
                  borderLeft: '3px solid var(--accent-purple)'
                }}
              >
                {analysisResult.musicGeneratorPrompt}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
