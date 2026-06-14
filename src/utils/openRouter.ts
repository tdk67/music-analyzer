/**
 * Utility functions for interacting with OpenRouter API
 */

export interface EnergyPoint {
  time: number;
  energy: number;
}

export interface StructureSection {
  time: number;
  sectionName: string;
  notes: string;
}

export interface LyricLine {
  time: number;
  text: string;
}

export interface SongBlueprint {
  key: string;
  refinedBpm: number;
  genres: string[];
  instruments: string[];
  moodDescription: string;
  lyricAnalysis?: string;
  musicGeneratorPrompt?: string;
  energyCurve: EnergyPoint[];
  structure: StructureSection[];
  isInstrumental: boolean;
  lyrics: LyricLine[];
}

/**
 * Converts a file object to a base64 string
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const commaIndex = result.indexOf(',');
      if (commaIndex !== -1) {
        resolve(result.substring(commaIndex + 1));
      } else {
        resolve(result);
      }
    };
    reader.onerror = error => reject(error);
  });
}

/**
 * Formats a file size in bytes to a human-readable string
 */
export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function cleanJsonResponse(responseString: string): string {
  const firstBrace = responseString.indexOf('{');
  const lastBrace = responseString.lastIndexOf('}');
  
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return responseString.substring(firstBrace, lastBrace + 1);
  }
  
  return responseString.trim();
}

/**
 * Performs analysis of the audio file using OpenRouter
 */
export async function analyzeAudioWithLLM(
  base64Audio: string,
  fileType: string,
  apiKey: string,
  model = 'google/gemini-3.5-flash'
): Promise<SongBlueprint> {
  // Extract format from fileType (e.g. 'audio/mp3' or 'audio/mpeg' -> 'mp3')
  let format = 'mp3';
  if (fileType.includes('wav')) {
    format = 'wav';
  } else if (fileType.includes('flac')) {
    format = 'flac';
  } else if (fileType.includes('ogg')) {
    format = 'ogg';
  } else if (fileType.includes('m4a')) {
    format = 'm4a';
  }

  const systemPrompt = `You are an elite musicologist, professional record producer, and sound engineer.
Your task is to analyze the attached audio file. Perform an in-depth listening analysis to map out the key, BPM, genres, instrumentation, song structure, lyrics, mood, and dynamics.

You MUST return your analysis strictly as a single JSON object. No conversational intro or outro text, no explanation, just the raw JSON.
The JSON object must strictly match the following TypeScript schema:

{
  "key": "string (e.g., 'C Major', 'A Minor', 'E-flat Major')",
  "refinedBpm": number (integer, e.g. 120),
  "genres": ["string" (list of 2-4 primary/secondary musical genres)],
  "instruments": ["string" (list of identified dominant instruments, synths, drums, percussion, organ, piano, etc.)],
  "moodDescription": "string (1-2 sentences summarizing the mood, emotional temperature, and aesthetic style)",
  "lyricAnalysis": "string (detailed analysis of the song meaning, narrative themes, and humor/sarcasm/irony, including detecting comedic references like mimicking a carefree beach style with ironic complaints about a heatwave)",
  "musicGeneratorPrompt": "string (a highly detailed, descriptive style and arrangement prompt designed for AI music engines like Suno or Udio to recreate this track. Outline specific genre tags, tempo, detailed instrumentation such as offbeat skank guitars or organ bubbles, vocal delivery attributes like relaxed male vocals or layered chorus harmonies, and overall ironic/relaxed mood)",
  "energyCurve": [
    { "time": number (seconds), "energy": number (0-100) }
  ],
  "structure": [
    { "time": number (seconds), "sectionName": "string (e.g. Intro, Verse 1, Pre-Chorus, Chorus, Guitar Solo, Outro)", "notes": "string (production cues, instrument entries/exits, intensity level change)" }
  ],
  "isInstrumental": boolean,
  "lyrics": [
    { "time": number (seconds), "text": "string (the transcribed lyric line)" }
  ]
}

Guidelines for analysis:
1. key: Estimate the musical key based on the melodic structure.
2. refinedBpm: Listen to the beat and provide the estimated tempo.
3. energyCurve: Generate a series of 5 to 15 key points tracking the song's tension and energy peaks over time (in seconds).
4. structure: Pinpoint precise timestamps (in seconds) for when each section starts.
5. isInstrumental: Set to true if the song is entirely instrumental (has no singing/voice, e.g. classical organ, synthesizer themes). If isInstrumental is true, you MUST not include any vocal descriptors (like 'vocals', 'lead vocals', 'singing') in the 'instruments' list, and the 'lyrics' list must be empty.
6. lyricAnalysis: Explain the underlying meaning of the song, analyzing its story, sarcasm, irony, comedy, and cultural/musical references. 
7. musicGeneratorPrompt: Synthesize an optimized text-to-music AI generator prompt that describes the exact style, instrumentation, vocal characteristics, tempo, and mood so that someone could input it one-by-one into a generator (like Suno/Udio) to recreate this exact song.
8. lyrics: Transcribe the vocals line-by-line with the approximate time they start. If the song is instrumental, return an empty array.
9. Return raw JSON. Defensive code will parse the result, but ensuring clean JSON formatting is critical.`;

  const maxAttempts = 3;
  let lastError: any = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(`Running LLM analysis (Attempt ${attempt}/${maxAttempts})...`);
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://github.com/google/antigravity',
          'X-Title': 'Song Blueprint Analyzer'
        },
        body: JSON.stringify({
          model: model,
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: 'Perform an in-depth analysis of this track and return the detailed JSON report.'
                },
                {
                  type: 'input_audio',
                  input_audio: {
                    data: base64Audio,
                    format: format
                  }
                }
              ]
            }
          ],
          response_format: {
            type: 'json_object'
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const errMsg = errData.error?.message || response.statusText || 'Unknown OpenRouter Error';
        throw new Error(`OpenRouter API Error: ${errMsg} (Status ${response.status})`);
      }

      const result = await response.json();
      
      // Explicitly check for error payloads inside the JSON body (e.g., rate limits, balance errors)
      if (result.error) {
        const errMsg = result.error.message || 'Unknown OpenRouter Error';
        const errCode = result.error.code ? ` (Code ${result.error.code})` : '';
        throw new Error(`OpenRouter API Error: ${errMsg}${errCode}`);
      }

      if (!result.choices || result.choices.length === 0) {
        console.warn('Unexpected OpenRouter Response Body:', result);
        throw new Error('OpenRouter API returned a response with no completion choices.');
      }

      const rawContent = result.choices[0]?.message?.content;
      
      if (!rawContent) {
        throw new Error('OpenRouter returned an empty message content response.');
      }

      const cleanedContent = cleanJsonResponse(rawContent);
      let parsedData: SongBlueprint;
      
      try {
        parsedData = JSON.parse(cleanedContent);
      } catch (parseErr: any) {
        console.warn(`Attempt ${attempt}: Failed to parse JSON content from LLM.`, rawContent);
        throw new Error(`JSON Syntax Error: ${parseErr.message}`);
      }

      // Validate the parsed data has basic required fields to ensure it matches the schema
      if (!parsedData.key || typeof parsedData.refinedBpm !== 'number' || !Array.isArray(parsedData.structure)) {
        console.warn(`Attempt ${attempt}: LLM JSON data did not match SongBlueprint schema.`, cleanedContent);
        throw new Error('The LLM response parsed as JSON but is missing required blueprint fields (key, refinedBpm, or structure).');
      }

      // Sanitize consistency: if the AI transcribed lyrics or returned vocal instruments, it is NOT an instrumental track.
      const hasLyrics = Array.isArray(parsedData.lyrics) && parsedData.lyrics.length > 0;
      const hasVocalInstruments = Array.isArray(parsedData.instruments) && parsedData.instruments.some(inst => {
        const lower = inst.toLowerCase();
        return lower.includes('vocal') || lower.includes('singing') || lower.includes('voice') || lower.includes('choir') || lower.includes('sing ');
      });
      
      if (hasLyrics || hasVocalInstruments) {
        parsedData.isInstrumental = false;
      }

      // Conversely, if the track is indeed classified as instrumental, ensure lyrics list is empty
      if (parsedData.isInstrumental) {
        parsedData.lyrics = [];
      }

      // Ensure fallbacks for lyricAnalysis and musicGeneratorPrompt
      parsedData.lyricAnalysis = parsedData.lyricAnalysis || '';
      parsedData.musicGeneratorPrompt = parsedData.musicGeneratorPrompt || '';

      return parsedData;
    } catch (error: any) {
      console.error(`Attempt ${attempt} failed:`, error);
      lastError = error;

      // If it's an explicit API issue (not a parsing issue), abort retries immediately to raise it to the user.
      const isApiError = error.message && error.message.includes('OpenRouter API Error');
      if (isApiError) {
        throw error;
      }

      // Abort if we ran out of attempts
      if (attempt === maxAttempts) {
        throw error;
      }

      // Wait 500ms before retrying to let things settle
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  throw lastError || new Error('Failed to analyze audio after multiple attempts.');
}

/**
 * Resamples an AudioBuffer to 16000Hz mono using OfflineAudioContext
 */
export async function resampleAudioBuffer(
  audioBuffer: AudioBuffer,
  targetSampleRate = 16000
): Promise<AudioBuffer> {
  const numChannels = 1; // Mono
  const duration = audioBuffer.duration;
  const length = Math.round(duration * targetSampleRate);
  
  const offlineCtx = new OfflineAudioContext(numChannels, length, targetSampleRate);
  
  const source = offlineCtx.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(offlineCtx.destination);
  source.start(0);
  
  return await offlineCtx.startRendering();
}

/**
 * Encodes a mono AudioBuffer to a 16-bit PCM WAV ArrayBuffer
 */
export function audioBufferToWav(buffer: AudioBuffer): ArrayBuffer {
  const sampleRate = buffer.sampleRate;
  const samples = buffer.getChannelData(0); // Mono
  const length = samples.length * 2;
  const arrayBuffer = new ArrayBuffer(44 + length);
  const view = new DataView(arrayBuffer);

  // Helper to write ASCII strings
  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  /* RIFF identifier */
  writeString(0, 'RIFF');
  /* file length */
  view.setUint32(4, 36 + length, true);
  /* RIFF type */
  writeString(8, 'WAVE');
  /* format chunk identifier */
  writeString(12, 'fmt ');
  /* format chunk length */
  view.setUint32(16, 16, true);
  /* sample format (raw) */
  view.setUint16(20, 1, true); // PCM = 1
  /* channel count */
  view.setUint16(22, 1, true); // Mono = 1
  /* sample rate */
  view.setUint32(24, sampleRate, true);
  /* byte rate (sample rate * block align) */
  view.setUint32(28, sampleRate * 2, true);
  /* block align (channel count * bytes per sample) */
  view.setUint16(32, 2, true);
  /* bits per sample */
  view.setUint16(34, 16, true);
  /* data chunk identifier */
  writeString(36, 'data');
  /* data chunk length */
  view.setUint32(40, length, true);

  // Write PCM audio samples (Float32 to Int16)
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    offset += 2;
  }

  return arrayBuffer;
}

/**
 * Converts an ArrayBuffer to a base64 string safely without stack overflows
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const len = bytes.byteLength;
  const chunkSize = 8192;
  
  for (let i = 0; i < len; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    let chunkString = '';
    for (let j = 0; j < chunk.length; j++) {
      chunkString += String.fromCharCode(chunk[j]);
    }
    binary += chunkString;
  }
  
  return btoa(binary);
}

