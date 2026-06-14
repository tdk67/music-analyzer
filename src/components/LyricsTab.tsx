import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Music, Eye, VolumeX } from 'lucide-react';

export const LyricsTab: React.FC = () => {
  const { analysisResult, currentTime, seekTo } = useApp();
  const activeLineRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse time to MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Find the index of the active lyric line
  const getActiveLineIndex = () => {
    if (!analysisResult || !analysisResult.lyrics || analysisResult.lyrics.length === 0) {
      return -1;
    }
    
    const lyrics = analysisResult.lyrics;
    let activeIdx = -1;
    
    for (let i = 0; i < lyrics.length; i++) {
      if (lyrics[i].time <= currentTime) {
        activeIdx = i;
      } else {
        break; // since lyrics are sorted by time, we can stop
      }
    }
    
    return activeIdx;
  };

  const activeIndex = getActiveLineIndex();

  // Scroll active lyric line into view smoothly
  useEffect(() => {
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      });
    }
  }, [activeIndex]);

  if (!analysisResult) {
    return (
      <div className="glass-card meta-info-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px', gap: '12px' }}>
        <Music size={32} style={{ color: 'var(--text-muted)' }} />
        <p style={{ color: 'var(--text-secondary)' }}>No analysis data. Run AI analysis first.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {analysisResult.isInstrumental && (!analysisResult.lyrics || analysisResult.lyrics.length === 0) ? (
        // Instrumental View
        <div className="glass-card meta-info-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 24px', gap: '16px', textAlign: 'center' }}>
          <div 
            style={{ 
              width: '56px', 
              height: '56px', 
              borderRadius: '50%', 
              background: 'rgba(244, 63, 94, 0.1)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'var(--accent-rose)',
              border: '1px solid rgba(244, 63, 94, 0.2)'
            }}
          >
            <VolumeX size={26} />
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Instrumental Track</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '380px' }}>
              The multimodal AI analyzed this song and classified it as an instrumental track. No lyrics or vocal transcripts are available.
            </p>
          </div>
        </div>
      ) : (
        // Synchronized Lyrics View
        <div className="glass-card meta-info-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
            <h2 className="meta-title" style={{ margin: 0 }}>Vocal Transcription</h2>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Click any line to seek player
            </span>
          </div>

          {analysisResult.lyrics && analysisResult.lyrics.length > 0 ? (
            <div ref={containerRef} className="lyrics-container">
              {analysisResult.lyrics.map((line, idx) => {
                const isActive = idx === activeIndex;
                
                return (
                  <div
                    key={idx}
                    ref={isActive ? activeLineRef : null}
                    className={`lyric-line ${isActive ? 'active' : ''}`}
                    onClick={() => seekTo(line.time)}
                  >
                    <div className="lyric-time">
                      {formatTime(line.time)}
                    </div>
                    <div className="lyric-text">
                      {line.text}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '36px 0', gap: '8px' }}>
              <Eye size={32} style={{ color: 'var(--text-muted)' }} />
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>No lyrics transcribed for this track.</p>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
