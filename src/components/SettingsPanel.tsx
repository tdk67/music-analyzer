import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Key, Cpu, Eye, EyeOff, Check, HelpCircle } from 'lucide-react';

export const SettingsPanel: React.FC = () => {
  const { apiKey, setApiKey, selectedModel, setSelectedModel } = useApp();
  const [keyInput, setKeyInput] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setApiKey(keyInput);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const models = [
    { id: 'google/gemini-3.5-flash', name: 'Gemini 3.5 Flash (Recommended - Latest & Fastest)' },
    { id: 'google/gemini-2.5-flash', name: 'Gemini 2.5 Flash' },
    { id: 'google/gemini-2.5-pro', name: 'Gemini 2.5 Pro (High Analytical Accuracy)' },
  ];

  return (
    <div className="glass-card meta-info-card">
      <h2 className="meta-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Key size={18} className="dot-purple" style={{ color: 'var(--accent-purple)' }} />
        OpenRouter Integration (BYOK)
      </h2>
      
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="form-group">
          <label className="form-label" htmlFor="api-key-input">OpenRouter API Key</label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              id="api-key-input"
              type={showKey ? 'text' : 'password'}
              className="form-input"
              placeholder="sk-or-v1-..."
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              style={{ paddingRight: '40px' }}
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              style={{
                position: 'absolute',
                right: '10px',
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title={showKey ? "Hide API Key" : "Show API Key"}
            >
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Your key is stored locally in your browser and sent directly to OpenRouter.
          </span>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="model-select">Multimodal AI Model</label>
          <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
            <select
              id="model-select"
              className="form-input"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              style={{ appearance: 'none', background: 'var(--bg-input)' }}
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <Cpu
              size={16}
              style={{
                position: 'absolute',
                right: '14px',
                color: 'var(--text-muted)',
                pointerEvents: 'none'
              }}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: '4px' }}>
          {isSaved ? (
            <>
              <Check size={16} /> Saved Successfully
            </>
          ) : (
            'Save API Configuration'
          )}
        </button>
      </form>

      <div className="info-box" style={{ marginTop: '20px' }}>
        <div className="info-box-title">
          <HelpCircle size={14} /> How it works
        </div>
        <div className="info-box-content">
          1. Supply your OpenRouter API Key.<br />
          2. Drag & drop an MP3/WAV file. The app immediately estimates tempo client-side using Web Audio DSP.<br />
          3. Click "Analyze Song Blueprint" to encode the audio in base64 and request an in-depth analysis from Gemini.
        </div>
      </div>
    </div>
  );
};
