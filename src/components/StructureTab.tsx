import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Play, Pause, Volume2, ZoomIn, ZoomOut, Plus, Trash2, Edit3, Save, X, Info } from 'lucide-react';
import WaveSurfer from 'wavesurfer.js';
import type { StructureSection } from '../utils/openRouter';

export const StructureTab: React.FC = () => {
  const {
    audioUrl,
    analysisResult,
    isPlaying,
    currentTime,
    duration,
    zoom,
    volume,
    setIsPlaying,
    setCurrentTime,
    setDuration,
    setZoom,
    setVolume,
    seekTo,
    setWavesurferSeekCallback,
    addStructureSection,
    updateStructureSection,
    deleteStructureSection
  } = useApp();

  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const isReadyRef = useRef(false);

  // Modal State for editing/adding sections
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null); // null means adding a new section
  const [secName, setSecName] = useState('');
  const [secTime, setSecTime] = useState(0);
  const [secNotes, setSecNotes] = useState('');

  useEffect(() => {
    if (!waveformRef.current || !audioUrl) return;

    // Create WaveSurfer instance
    const ws = WaveSurfer.create({
      container: waveformRef.current,
      waveColor: 'rgba(99, 102, 241, 0.2)',
      progressColor: '#8b5cf6',
      cursorColor: '#06b6d4',
      cursorWidth: 2,
      barWidth: 2,
      barGap: 2,
      barRadius: 2,
      height: 90,
      normalize: true,
      url: audioUrl,
      minPxPerSec: zoom
    });

    wavesurferRef.current = ws;

    // Connect state listeners
    ws.on('audioprocess', (time) => {
      setCurrentTime(time);
    });

    ws.on('play', () => setIsPlaying(true));
    ws.on('pause', () => setIsPlaying(false));
    
    ws.on('ready', (dur) => {
      setDuration(dur);
      ws.setVolume(volume);
      isReadyRef.current = true;
      try {
        ws.zoom(zoom);
      } catch (err) {
        console.error(err);
      }
    });

    ws.on('click', () => {
      // Small timeout to allow playhead position update
      setTimeout(() => {
        setCurrentTime(ws.getCurrentTime());
      }, 50);
    });

    // Provide seek capability to context
    setWavesurferSeekCallback(() => (time: number) => {
      if (ws) {
        ws.setTime(time);
        setCurrentTime(time);
      }
    });

    return () => {
      ws.destroy();
      setWavesurferSeekCallback(null);
      isReadyRef.current = false;
    };
  }, [audioUrl]);

  // Handle Zoom change
  useEffect(() => {
    if (wavesurferRef.current && isReadyRef.current) {
      try {
        wavesurferRef.current.zoom(zoom);
      } catch (err) {
        console.error(err);
      }
    }
  }, [zoom]);

  // Handle Volume change
  useEffect(() => {
    if (wavesurferRef.current && isReadyRef.current) {
      try {
        wavesurferRef.current.setVolume(volume);
      } catch (err) {
        console.error(err);
      }
    }
  }, [volume]);

  const togglePlayPause = () => {
    if (wavesurferRef.current) {
      wavesurferRef.current.playPause();
    }
  };

  const getSectionBadgeClass = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('intro')) return 'badge-intro';
    if (n.includes('verse')) return 'badge-verse';
    if (n.includes('pre-chorus') || n.includes('prechorus')) return 'badge-pre-chorus';
    if (n.includes('chorus')) return 'badge-chorus';
    if (n.includes('bridge')) return 'badge-bridge';
    if (n.includes('outro')) return 'badge-outro';
    if (n.includes('solo') || n.includes('instrumental')) return 'badge-solo';
    return '';
  };

  // Convert time float to MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Open modal for editing existing section
  const openEditModal = (index: number, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent jumping playhead
    if (!analysisResult) return;
    const section = analysisResult.structure[index];
    setEditingIndex(index);
    setSecName(section.sectionName);
    setSecTime(section.time);
    setSecNotes(section.notes);
    setModalOpen(true);
  };

  // Open modal for adding a new section
  const openAddModal = () => {
    setEditingIndex(null);
    setSecName('');
    // Default start time to current playhead
    setSecTime(Math.round(currentTime));
    setSecNotes('');
    setModalOpen(true);
  };

  const handleModalSave = () => {
    if (!secName.trim()) {
      alert('Section Name is required');
      return;
    }

    const payload: StructureSection = {
      time: Number(secTime),
      sectionName: secName.trim(),
      notes: secNotes.trim()
    };

    if (editingIndex !== null) {
      updateStructureSection(editingIndex, payload);
    } else {
      addStructureSection(payload);
    }

    setModalOpen(false);
  };

  const handleSectionDelete = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this structural section?')) {
      deleteStructureSection(index);
    }
  };

  // Render Visual Timeline Blocks
  const renderTimelineBlocks = () => {
    if (!analysisResult || !analysisResult.structure || analysisResult.structure.length === 0 || duration === 0) {
      return null;
    }

    const sections = analysisResult.structure;
    return (
      <div 
        style={{ 
          position: 'relative',
          width: '100%', 
          height: '28px', 
          background: 'rgba(255,255,255,0.02)',
          borderRadius: '8px', 
          overflow: 'hidden', 
          marginTop: '12px',
          border: '1px solid var(--border-color)',
          display: 'flex'
        }}
      >
        {sections.map((section, idx) => {
          const startTime = section.time;
          const endTime = idx < sections.length - 1 ? sections[idx + 1].time : duration;
          const sectionDuration = Math.max(0, endTime - startTime);
          const percentWidth = (sectionDuration / duration) * 100;
          
          // Generate a custom theme based on section name
          const badgeClass = getSectionBadgeClass(section.sectionName);
          let bgStyle = 'rgba(255,255,255,0.05)';
          let borderLeftStyle = '2px solid rgba(255,255,255,0.2)';
          
          if (badgeClass === 'badge-intro') { bgStyle = 'rgba(59, 130, 246, 0.15)'; borderLeftStyle = '3px solid #60a5fa'; }
          else if (badgeClass === 'badge-verse') { bgStyle = 'rgba(16, 185, 129, 0.15)'; borderLeftStyle = '3px solid #34d399'; }
          else if (badgeClass === 'badge-pre-chorus') { bgStyle = 'rgba(245, 158, 11, 0.15)'; borderLeftStyle = '3px solid #fbbf24'; }
          else if (badgeClass === 'badge-chorus') { bgStyle = 'rgba(139, 92, 246, 0.15)'; borderLeftStyle = '3px solid #c084fc'; }
          else if (badgeClass === 'badge-bridge') { bgStyle = 'rgba(236, 72, 153, 0.15)'; borderLeftStyle = '3px solid #f472b6'; }
          else if (badgeClass === 'badge-outro') { bgStyle = 'rgba(107, 114, 128, 0.15)'; borderLeftStyle = '3px solid #9ca3af'; }
          else if (badgeClass === 'badge-solo') { bgStyle = 'rgba(217, 70, 239, 0.15)'; borderLeftStyle = '3px solid #e879f9'; }

          const isActive = currentTime >= startTime && currentTime < endTime;

          return (
            <div
              key={idx}
              onClick={() => seekTo(startTime)}
              style={{
                width: `${percentWidth}%`,
                height: '100%',
                background: bgStyle,
                borderLeft: borderLeftStyle,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                fontWeight: 600,
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                padding: '0 4px',
                transition: 'filter var(--transition-fast)',
                filter: isActive ? 'brightness(1.3) contrast(1.1)' : 'none',
                boxShadow: isActive ? 'inset 0 0 10px rgba(255,255,255,0.1)' : 'none'
              }}
              title={`${section.sectionName} (${formatTime(startTime)} - ${formatTime(endTime)})`}
            >
              {section.sectionName}
            </div>
          );
        })}
        
        {/* Playhead indicator overlay */}
        <div
          style={{
            position: 'absolute',
            left: `${(currentTime / duration) * 100}%`,
            top: 0,
            bottom: 0,
            width: '2px',
            backgroundColor: '#06b6d4',
            boxShadow: '0 0 8px #06b6d4',
            pointerEvents: 'none',
            zIndex: 10,
            transition: 'left 0.1s linear'
          }}
        />
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Waveform Player Box */}
      <div className="glass-card player-container">
        {/* Playback Waveform */}
        <div ref={waveformRef} style={{ width: '100%', background: 'rgba(0,0,0,0.15)', borderRadius: '8px', padding: '8px 0' }} />
        
        {/* Structural Overlays */}
        {renderTimelineBlocks()}

        {/* Player Controls */}
        <div className="player-controls">
          <div className="player-controls-left">
            <button className="btn btn-primary btn-icon" onClick={togglePlayPause} style={{ width: '46px', height: '46px' }}>
              {isPlaying ? <Pause size={20} /> : <Play size={20} style={{ marginLeft: '2px' }} />}
            </button>
            
            <div className="time-display">
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{formatTime(currentTime)}</span>
              <span style={{ color: 'var(--text-muted)' }}> / {formatTime(duration)}</span>
            </div>
          </div>

          <div className="player-controls-right">
            {/* Zoom Slider */}
            <div className="zoom-slider-container">
              <ZoomOut size={14} style={{ color: 'var(--text-secondary)' }} />
              <input
                type="range"
                className="player-slider"
                min="10"
                max="120"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
              />
              <ZoomIn size={14} style={{ color: 'var(--text-secondary)' }} />
            </div>

            {/* Volume Control */}
            <div className="volume-slider-container">
              <Volume2 size={16} style={{ color: 'var(--text-secondary)' }} />
              <input
                type="range"
                className="player-slider"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Blueprint Structure List */}
      <div className="glass-card meta-info-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 className="meta-title" style={{ margin: 0 }}>Song Structure Blueprint</h2>
          <button className="btn btn-secondary btn-sm" onClick={openAddModal}>
            <Plus size={14} /> Add Section
          </button>
        </div>

        {analysisResult && analysisResult.structure && analysisResult.structure.length > 0 ? (
          <table className="structure-table">
            <thead>
              <tr>
                <th style={{ width: '90px' }}>Timestamp</th>
                <th style={{ width: '150px' }}>Section</th>
                <th>Cues & Notes</th>
                <th style={{ width: '90px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {analysisResult.structure.map((section, idx) => {
                const startTime = section.time;
                const endTime = idx < analysisResult.structure.length - 1 ? analysisResult.structure[idx + 1].time : duration;
                const isActive = currentTime >= startTime && currentTime < endTime;

                return (
                  <tr 
                    key={idx} 
                    className={`structure-row ${isActive ? 'active' : ''}`}
                    onClick={() => seekTo(startTime)}
                  >
                    <td style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--accent-cyan)' }}>
                      {formatTime(startTime)}
                    </td>
                    <td>
                      <span className={`badge-section ${getSectionBadgeClass(section.sectionName)}`}>
                        {section.sectionName}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {section.notes}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button 
                          className="btn btn-secondary btn-icon btn-sm"
                          style={{ width: '28px', height: '28px', borderRadius: '6px' }}
                          onClick={(e) => openEditModal(idx, e)}
                          title="Edit Section"
                        >
                          <Edit3 size={12} />
                        </button>
                        <button 
                          className="btn btn-danger btn-icon btn-sm"
                          style={{ width: '28px', height: '28px', borderRadius: '6px' }}
                          onClick={(e) => handleSectionDelete(idx, e)}
                          title="Delete Section"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '36px 0', gap: '8px' }}>
            <Info size={32} style={{ color: 'var(--text-muted)' }} />
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>No song structure parsed yet. Run AI Analysis to generate a song blueprint.</p>
          </div>
        )}
      </div>

      {/* Editor Modal */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>
                {editingIndex !== null ? 'Modify Section Properties' : 'Create New Section'}
              </h3>
              <button 
                onClick={() => setModalOpen(false)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="form-group">
              <label className="form-label" htmlFor="sec-name-input">Section Name</label>
              <input
                id="sec-name-input"
                type="text"
                className="form-input"
                placeholder="e.g. Chorus 2, Guitar Solo"
                value={secName}
                onChange={(e) => setSecName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="sec-time-input">Start Time (seconds)</label>
              <input
                id="sec-time-input"
                type="number"
                min="0"
                max={Math.ceil(duration)}
                className="form-input"
                value={secTime}
                onChange={(e) => setSecTime(Number(e.target.value))}
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Equivalent to: {formatTime(secTime)}
              </span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="sec-notes-input">Cues & Production Notes</label>
              <textarea
                id="sec-notes-input"
                className="form-input"
                style={{ resize: 'vertical', minHeight: '80px' }}
                placeholder="Enter instrumentation cues, vocal entries, mood changes..."
                value={secNotes}
                onChange={(e) => setSecNotes(e.target.value)}
              />
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleModalSave}>
                <Save size={14} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
