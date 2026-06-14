import React, { useState } from 'react';
import { FileUploader } from './FileUploader';
import { SettingsPanel } from './SettingsPanel';
import { 
  Sparkles, 
  HelpCircle, 
  Music, 
  FileText, 
  Activity, 
  Play, 
  X,
  Phone,
  MapPin,
  Scale
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const [showImpressum, setShowImpressum] = useState(false);
  const [activeLightboxImage, setActiveLightboxImage] = useState<string | null>(null);

  const features = [
    {
      title: 'Rhythm & Key Overview',
      desc: 'Calculate local BPM via browser DSP, refine tempos, and detect key signatures, genre tags, and dominant instruments.',
      img: './screenshots/media__1781473024687.png',
      caption: 'overview & ai prompt generator!'
    },
    {
      title: 'Timeline & Song Structure Map',
      desc: 'Interact with WaveSurfer.js waveform visualizers synced with hand-drawn-style colored song section timelines.',
      img: './screenshots/media__1781473024507.png',
      caption: 'colored structural song timeline!'
    },
    {
      title: 'Synced Vocal Highlighting',
      desc: 'Read through German, English, or Hungarian vocals synchronized karaoke-style with automatic scrolling and click-to-seek alignment.',
      img: './screenshots/media__1781473024475.png',
      caption: 'line-by-line vocal highlighters!'
    },
    {
      title: 'Dynamic Energy Contour',
      desc: 'Observe the rise, fall, and rest sections of your song plotted as a smooth dynamic intensity curve.',
      img: './screenshots/media__1781473024661.png',
      caption: 'visualizing track energy curves!'
    },
    {
      title: 'Markdown Report Export',
      desc: 'Gather your full analysis report (including lyric analysis, AI recreation prompt, and timelines) in a single-click Markdown file.',
      img: './screenshots/media__1781473024550.png',
      caption: 'one-click markdown downloads!'
    }
  ];

  return (
    <div className="blueprint-bg" style={{ minHeight: '100vh', padding: '36px 16px', display: 'flex', flexDirection: 'column', gap: '48px', borderRadius: '16px', border: '1px solid var(--border-color)', margin: '0 auto', maxWidth: '1200px', width: '100%' }}>
      
      {/* Hero Section */}
      <section style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', maxWidth: '800px', margin: '0 auto' }}>
        <div 
          className="sketchy-border sketchy-font" 
          style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px', 
            padding: '4px 16px', 
            fontSize: '14px', 
            background: 'rgba(99, 102, 241, 0.1)', 
            color: 'var(--accent-cyan)',
            transform: 'rotate(-1.5deg)'
          }}
        >
          <Sparkles size={14} /> MULTIMODAL AUDIO DECONSTRUCTOR
        </div>
        
        <h1 
          className="sketchy-font" 
          style={{ 
            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', 
            fontWeight: '800', 
            margin: '12px 0 0 0',
            lineHeight: '1.1',
            background: 'linear-gradient(135deg, #ffffff 30%, #3b82f6 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          Song Blueprint
        </h1>
        
        <p className="handwritten-font" style={{ transform: 'rotate(-0.5deg)', marginTop: '-8px' }}>
          Deconstruct song structure, tempos, and vocals with client-side DSP and Multimodal AI.
        </p>

        {/* Hand drawn sketch element */}
        <div style={{ color: 'var(--accent-blue)', opacity: 0.7, margin: '8px 0' }}>
          <svg width="220" height="15" viewBox="0 0 220 15" fill="none">
            <path d="M5 10 C 60 2, 120 12, 215 5 C 160 8, 80 2, 10 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </section>

      {/* Immediate Call-to-Action Upload & API Config Block */}
      <section style={{ width: '100%', maxWidth: '960px', margin: '0 auto' }}>
        <div className="sketchy-border sketchy-border-purple" style={{ padding: '28px', background: 'rgba(20, 26, 42, 0.75)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-purple)' }} />
            <h3 className="sketchy-font" style={{ fontSize: '18px', margin: 0 }}>GET STARTED Blueprint Workspace</h3>
          </div>
          
          <div className="grid-2">
            <FileUploader />
            <SettingsPanel />
          </div>
        </div>
      </section>

      {/* Main Concept and Video Block */}
      <section className="grid-2" style={{ maxWidth: '960px', margin: '0 auto', width: '100%', gap: '32px', alignItems: 'center' }}>
        
        {/* Pitch / Narrative */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HelpCircle size={22} style={{ color: 'var(--accent-cyan)' }} />
            <h2 className="sketchy-font" style={{ fontSize: '24px', margin: 0 }}>The Concept</h2>
          </div>
          
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: '1.6' }}>
            <strong>Song Blueprint</strong> is a pure browser-based workstation designed for musicologists, DJs, and record producers. By fusing client-side audio decoding with advanced AI, you can generate comprehensive deconstruction reports for any track.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <div className="btn-sketchy btn-sketchy-cyan btn-icon" style={{ width: '28px', height: '28px', flexShrink: 0 }}><Music size={13} /></div>
              <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                <strong>No Server Uploads</strong>: Audio is decoded locally in-memory. Your audio never leaves your device.
              </span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <div className="btn-sketchy btn-sketchy-cyan btn-icon" style={{ width: '28px', height: '28px', flexShrink: 0 }}><Activity size={13} /></div>
              <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                <strong>Local DSP Detection</strong>: Isolated transient peaks calculate precise local tempo instantly.
              </span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <div className="btn-sketchy btn-sketchy-cyan btn-icon" style={{ width: '28px', height: '28px', flexShrink: 0 }}><FileText size={13} /></div>
              <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                <strong>Reconstruction Prompt</strong>: Outputs specialized prompt tags you can feed into Suno/Udio to recreate the style.
              </span>
            </div>
          </div>
        </div>

        {/* Video Player */}
        <div className="sketchy-border sketchy-border-cyan" style={{ padding: '20px', background: 'rgba(30, 41, 59, 0.45)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Play size={16} style={{ color: 'var(--accent-cyan)' }} />
            <h3 className="sketchy-font" style={{ fontSize: '16px', margin: 0 }}>Watch the Demo Video</h3>
          </div>
          
          <div 
            style={{ 
              width: '100%', 
              aspectRatio: '16 / 9', 
              background: '#090d16', 
              border: '2px solid rgba(255,255,255,0.12)', 
              borderRadius: '10px',
              overflow: 'hidden',
              position: 'relative'
            }}
          >
            <video 
              src="./blueprint-demo.mp4" 
              controls 
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              poster="./screenshots/media__1781473024507.png"
            >
              <div 
                style={{ 
                  padding: '20px', 
                  textAlign: 'center', 
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  gap: '8px'
                }}
              >
                <p>Your browser does not support the video tag.</p>
                <p style={{ fontSize: '12px' }}>Please place the video file at <code>public/blueprint-demo.mp4</code></p>
              </div>
            </video>
          </div>
        </div>
      </section>

      {/* Sketchy line separator */}
      <hr className="sketchy-hr" style={{ maxWidth: '960px', margin: '0 auto', width: '100%' }} />

      {/* Show What It Can Do (Feature Grid with Polaroid frames) */}
      <section style={{ maxWidth: '960px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '36px' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 className="sketchy-font" style={{ fontSize: '28px', margin: '0 0 8px 0' }}>Explore the AI Output Blueprint</h2>
          <p className="handwritten-font" style={{ color: 'var(--accent-cyan)' }}>Handwritten notes on the 5 visual panels</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '64px', marginTop: '16px' }}>
          {features.map((feat, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <div 
                key={idx} 
                style={{ 
                  display: 'flex', 
                  flexDirection: isEven ? 'row' : 'row-reverse', 
                  alignItems: 'center', 
                  gap: '40px',
                  flexWrap: 'wrap'
                }}
              >
                {/* Text Desc */}
                <div style={{ flex: '1 1 350px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div className="btn-sketchy btn-icon sketchy-font" style={{ width: '28px', height: '28px', fontSize: '13px' }}>{idx + 1}</div>
                    <h3 className="sketchy-font" style={{ fontSize: '20px', margin: 0, color: 'var(--text-primary)' }}>{feat.title}</h3>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14.5px', lineHeight: '1.6', margin: 0 }}>
                    {feat.desc}
                  </p>
                </div>

                {/* Polaroid Frame */}
                <div style={{ flex: '1 1 420px', maxWidth: '520px' }}>
                  <div 
                    className="polaroid-frame"
                    onClick={() => setActiveLightboxImage(feat.img)}
                    style={{ cursor: 'pointer' }}
                    title="Click to zoom screenshot"
                  >
                    <div className="polaroid-image-container">
                      <img src={feat.img} alt={feat.title} />
                    </div>
                    <div className="polaroid-caption">
                      &bull; {feat.caption} &bull;
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Footer legal bar */}
      <footer style={{ marginTop: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '24px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
          Song Blueprint Analyzer &bull; Developed client-side. No cookies, no trackers.
        </p>
        
        <button 
          onClick={() => setShowImpressum(true)}
          style={{ 
            background: 'none', 
            border: 'none', 
            color: 'var(--accent-cyan)', 
            textDecoration: 'underline', 
            cursor: 'pointer', 
            fontSize: '13px',
            fontFamily: 'var(--font-sketchy)'
          }}
        >
          Impressum & Legal Disclaimer
        </button>
      </footer>

      {/* Impressum Modal overlay */}
      {showImpressum && (
        <div className="modal-overlay" onClick={() => setShowImpressum(false)}>
          <div className="sketchy-modal-content" onClick={(e) => e.stopPropagation()}>
            
            <div className="modal-header" style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Scale size={18} style={{ color: 'var(--accent-purple)' }} />
                <h2 className="sketchy-font" style={{ fontSize: '20px', margin: 0 }}>Impressum & Legal Notice</h2>
              </div>
              <button 
                onClick={() => setShowImpressum(false)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                title="Close Modal"
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '14px', lineHeight: '1.5' }}>
              
              <div>
                <h4 className="sketchy-font" style={{ color: 'var(--accent-cyan)', marginBottom: '6px', fontSize: '15px' }}>Operator Info</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', color: 'var(--text-primary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><strong>Tamas Deak</strong></div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                    <MapPin size={14} style={{ color: 'var(--text-muted)', marginTop: '3px' }} />
                    <span>Wetzlarer Str 4<br />63128 Dietzenbach, Germany</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                    <Phone size={14} style={{ color: 'var(--text-muted)' }} />
                    <span>+49 15202592239</span>
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '16px' }}>
                <h4 className="sketchy-font" style={{ color: 'var(--accent-purple)', marginBottom: '6px', fontSize: '15px' }}>Disclaimer</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0 }}>
                  This application is provided 'as is' without any warranties. The creators are not liable for any direct or indirect consequences, damages, or losses resulting from the use of this app. Use of this service, including the provision of API keys, is entirely at the user's own risk.
                </p>
              </div>

            </div>

            <div className="modal-footer" style={{ marginTop: '24px' }}>
              <button 
                className="btn btn-sketchy btn-sm" 
                onClick={() => setShowImpressum(false)}
                style={{ padding: '6px 16px' }}
              >
                Close Blueprint
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Screenshot Lightbox Modal Overlay */}
      {activeLightboxImage && (
        <div 
          className="modal-overlay" 
          onClick={() => setActiveLightboxImage(null)}
          style={{ zIndex: 200, background: 'rgba(0, 0, 0, 0.85)', padding: '24px' }}
        >
          <div 
            style={{ 
              position: 'relative', 
              maxWidth: '1000px', 
              width: '100%', 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              gap: '12px' 
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              className="btn btn-sketchy btn-icon" 
              onClick={() => setActiveLightboxImage(null)}
              style={{ 
                position: 'absolute', 
                top: '-50px', 
                right: '0', 
                width: '36px', 
                height: '36px',
                color: 'white',
                border: '2px solid white'
              }}
              title="Close Fullscreen"
            >
              <X size={18} />
            </button>
            
            <img 
              src={activeLightboxImage} 
              alt="Screenshot Preview" 
              className="sketchy-border"
              style={{ 
                maxWidth: '100%', 
                maxHeight: '80vh', 
                objectFit: 'contain',
                boxShadow: '0 0 40px rgba(59, 130, 246, 0.4)',
                background: '#0a0d16'
              }} 
            />
            
            <p className="handwritten-font" style={{ color: 'var(--accent-cyan)', margin: 0, fontSize: '22px' }}>
              Click anywhere outside the image to close blueprint
            </p>
          </div>
        </div>
      )}

    </div>
  );
};
