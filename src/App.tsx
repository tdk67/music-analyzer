import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LandingPage } from './components/LandingPage';
import { OverviewTab } from './components/OverviewTab';
import { StructureTab } from './components/StructureTab';
import { LyricsTab } from './components/LyricsTab';
import { MoodTab } from './components/MoodTab';
import { ExportTab } from './components/ExportTab';
import {
  Sparkles,
  LayoutDashboard,
  Sliders,
  Music2,
  Smile,
  Share2,
  FolderOpen
} from 'lucide-react';

type TabId = 'overview' | 'structure' | 'lyrics' | 'mood' | 'export';

function MainApp() {
  const { 
    fileName, 
    analysisResult, 
    clearFile,
    isAnalyzing
  } = useApp();
  
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  const tabs = [
    { id: 'overview', name: 'Overview', icon: <LayoutDashboard size={16} /> },
    { id: 'structure', name: 'Timeline & Structure', icon: <Sliders size={16} /> },
    { id: 'lyrics', name: 'Vocal Transcription', icon: <Music2 size={16} /> },
    { id: 'mood', name: 'Mood & Dynamics', icon: <Smile size={16} /> },
    { id: 'export', name: 'Export Report', icon: <Share2 size={16} /> }
  ] as const;

  return (
    <div className="app-container">
      {/* Premium Header */}
      <header className="app-header">
        <div className="app-logo">
          <div className="app-logo-icon">
            <Sparkles size={20} />
          </div>
          <div>
            <h1 className="app-logo-text">Song Blueprint</h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '-2px' }}>
              Multimodal Audio Deconstructor
            </p>
          </div>
        </div>

        {fileName && (
          <button 
            className="btn btn-secondary btn-sm"
            onClick={clearFile}
            disabled={isAnalyzing}
          >
            <FolderOpen size={14} /> Analyze New Track
          </button>
        )}
      </header>

      {/* Main Content Area */}
      {!analysisResult ? (
        <LandingPage />
      ) : (
        // Results Dashboard Screen
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Navigation Tabs Header */}
          <div className="glass-card" style={{ padding: '0 16px', borderRadius: '12px' }}>
            <div className="tabs-header">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id as TabId)}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  {tab.icon}
                  {tab.name}
                </button>
              ))}
            </div>
          </div>

          {/* Active Tab Panel */}
          <div className="tab-content">
            {activeTab === 'overview' && <OverviewTab />}
            {activeTab === 'structure' && <StructureTab />}
            {activeTab === 'lyrics' && <LyricsTab />}
            {activeTab === 'mood' && <MoodTab />}
            {activeTab === 'export' && <ExportTab />}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer style={{ marginTop: '48px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', textAlign: 'center' }}>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          Song Blueprint Analyzer • Developed entirely client-side for absolute privacy. No audio files are saved.
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
