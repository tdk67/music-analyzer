import React from 'react';
import { useApp } from '../context/AppContext';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Smile, Zap, Activity } from 'lucide-react';

export const MoodTab: React.FC = () => {
  const { analysisResult } = useApp();

  // Convert seconds to MM:SS for the chart X-axis
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Custom chart tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div 
          style={{ 
            background: 'var(--bg-secondary)', 
            border: '1px solid var(--border-color)', 
            padding: '10px 14px', 
            borderRadius: '8px',
            boxShadow: 'var(--shadow-lg)'
          }}
        >
          <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
            Time: <strong style={{ color: 'var(--text-primary)' }}>{formatTime(data.time)}</strong>
          </p>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#a78bfa', fontWeight: 'bold' }}>
            Energy: {data.energy}%
          </p>
        </div>
      );
    }
    return null;
  };

  if (!analysisResult) return null;

  const { moodDescription, energyCurve } = analysisResult;

  return (
    <div className="grid-2">
      {/* Left Column: Mood Description */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="glass-card meta-info-card" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 className="meta-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <Smile size={18} style={{ color: 'var(--accent-purple)' }} />
            Mood & Vibe Summary
          </h2>
          
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
            <p style={{ fontSize: '15px', color: 'var(--text-primary)', lineHeight: 1.6 }}>
              {moodDescription || "No mood description generated."}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
            <div className="tag-list-item">
              <div className="dot dot-purple" />
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                <strong>Vibe classification:</strong> Synthesized from acoustic signals and lyric markers.
              </span>
            </div>
            <div className="tag-list-item">
              <div className="dot dot-blue" />
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                <strong>Dynamic contour:</strong> Maps the build-ups, drops, and acoustic rest sections.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Recharts Energy Graph */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="glass-card meta-info-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 className="meta-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <Zap size={18} style={{ color: 'var(--accent-cyan)' }} />
            Energy Dynamics Timeline
          </h2>

          <div style={{ height: '240px', width: '100%', marginTop: '12px' }}>
            {energyCurve && energyCurve.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={energyCurve}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
                  <XAxis 
                    dataKey="time" 
                    tickFormatter={formatTime} 
                    stroke="var(--text-muted)" 
                    fontSize={11}
                  />
                  <YAxis 
                    domain={[0, 100]} 
                    stroke="var(--text-muted)" 
                    fontSize={11}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="energy" 
                    stroke="#8b5cf6" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorEnergy)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '8px' }}>
                <Activity size={32} style={{ color: 'var(--text-muted)' }} />
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>No energy data to plot.</p>
              </div>
            )}
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
            X-Axis: Song timeline (MM:SS) • Y-Axis: Estimated intensity (0 - 100%)
          </span>
        </div>
      </div>

    </div>
  );
};
