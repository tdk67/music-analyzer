import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Copy, Download, Check, FileText } from 'lucide-react';
import { formatBytes } from '../utils/openRouter';

export const ExportTab: React.FC = () => {
  const { analysisResult, fileName, fileSize, refinedBpm, refinedKey } = useApp();
  const [copyMdSuccess, setCopyMdSuccess] = useState(false);

  // Parse time to MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const getMarkdownReport = () => {
    if (!analysisResult) return '';

    const structureTable = analysisResult.structure
      .map((sec) => `| ${formatTime(sec.time)} | ${sec.sectionName} | ${sec.notes} |`)
      .join('\n');

    const lyricsText = analysisResult.isInstrumental && (!analysisResult.lyrics || analysisResult.lyrics.length === 0)
      ? '*No lyrics (instrumental track)*'
      : analysisResult.lyrics
          .map((line) => `[${formatTime(line.time)}] ${line.text}`)
          .join('\n');

    const lyricAnalysisSection = analysisResult.lyricAnalysis
      ? `\n## Thematic Lyric Analysis & Song Meaning\n${analysisResult.lyricAnalysis}\n`
      : '';

    const generatorPromptSection = analysisResult.musicGeneratorPrompt
      ? `\n## AI Song Generator Prompt\n\`\`\`text\n${analysisResult.musicGeneratorPrompt}\n\`\`\`\n`
      : '';

    return `# Song Analysis Blueprint: ${fileName || 'Audio Track'}

## 1. Overview
- **Analyzed Key**: ${refinedKey || 'N/A'}
- **Analyzed Tempo**: ${refinedBpm ? `${refinedBpm} BPM` : 'N/A'}
- **Genres / Styles**: ${analysisResult.genres.join(', ')}
- **File Size**: ${fileSize ? formatBytes(fileSize) : 'N/A'}

## 2. Dominant Instruments
${analysisResult.instruments.map((inst) => `- ${inst}`).join('\n')}

## 3. Mood & Dynamic Contour
${analysisResult.moodDescription}
${lyricAnalysisSection}${generatorPromptSection}
## 4. Song Structure Map
| Start Time | Section Name | Notes & Production Cues |
| :--- | :--- | :--- |
${structureTable}

## 5. Vocal Transcript
${lyricsText}

---
*Report generated via Song Blueprint Analyzer AI.*
`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopyMdSuccess(true);
    setTimeout(() => setCopyMdSuccess(false), 2000);
  };

  const downloadFile = (content: string, mimeType: string, extension: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    // Clean file name
    const baseName = fileName ? fileName.substring(0, fileName.lastIndexOf('.')) : 'song';
    
    // Create YYYYMMDD_HHMMSS timestamp
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    
    link.href = url;
    link.download = `${baseName.replace(/\s+/g, '_')}_blueprint_${timestamp}.${extension}`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const markdownContent = getMarkdownReport();

  return (
    <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
      {/* Markdown Report card */}
      <div className="glass-card meta-info-card export-panel" style={{ width: '100%', maxWidth: '800px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 className="meta-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <FileText size={18} style={{ color: 'var(--accent-purple)' }} />
              Markdown Report Blueprint
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
              Perfect for documentation, blogs, or pasting directly into music production journals.
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => copyToClipboard(markdownContent)}
              style={{ justifyContent: 'center' }}
            >
              {copyMdSuccess ? (
                <>
                  <Check size={14} style={{ color: 'var(--accent-emerald)' }} /> Copied!
                </>
              ) : (
                <>
                  <Copy size={14} /> Copy Report
                </>
              )}
            </button>
            
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => downloadFile(markdownContent, 'text/markdown', 'md')}
              style={{ justifyContent: 'center', background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-blue))', boxShadow: 'var(--shadow-glow-purple)' }}
            >
              <Download size={14} /> Download File
            </button>
          </div>
        </div>
        
        <div className="raw-data-preview" style={{ maxHeight: '600px', marginTop: '16px' }}>
          {markdownContent}
        </div>
      </div>
    </div>
  );
};
