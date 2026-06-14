# Song Blueprint Analyzer

**Song Blueprint Analyzer** is a lightweight, serverless browser-based application that lets users upload an audio file (MP3 or WAV) and receive a comprehensive, structured musicological "blueprint" of that track in seconds. 

The application is built entirely as a client-side Single Page Application (SPA), ensuring complete privacy. No audio files or keys are stored on a server. It decodes and analyzes audio in-memory, performing local tempo estimation using Web Audio DSP, and integrates with **OpenRouter** using a "Bring-Your-Own-Key" (BYOK) model to execute in-depth structural, lyrical, instrument, and mood deconstruction.

---

## The Core Concept

Manually analyzing the "DNA" of a song—such as estimating the BPM, identifying the musical key, timestamping the transitions (Intro, Verse, Chorus, Bridge, Outro), transcribing lyrics, and mapping dynamic tension—typically requires trained ears and a patchwork of paid utilities. 

This app consolidates these steps into a single, seamless, client-side experience:
1.  **Local Audio Decoding**: The browser decodes audio files using the Web Audio API into floating-point PCM buffers.
2.  **DSP Beat Detection**: The decoded audio is low-pass filtered at 150Hz to isolate low-end kicks, and peak-to-peak interval analysis estimates the tempo (BPM) instantly.
3.  **Multimodal LLM Deconstruction**: The audio is base64-encoded and sent straight to a multimodal AI model (such as `google/gemini-3.5-flash`) via OpenRouter, utilizing the `input_audio` block type. Gemini "hears" the track to identify the key, refine the BPM, tag genres, map dominant instruments, segment structural boundaries, transcribe synchronized lyrics, and output a dynamic energy timeline.
4.  **Defensive JSON Parsing**: The app enforces a strict JSON schema and cleans markdown wraps from the response to cleanly populate interactive visual panels.
5.  **Interactive Playback Controls**: Navigating the song map or clicking a lyric line jumps the playhead to that exact timestamp on an interactive WaveSurfer.js timeline.

---

## Technology Stack

*   **Frontend SPA**: React 19, Vite, TypeScript
*   **Audio Visualizer**: WaveSurfer.js (waveform generation and playhead tracking)
*   **Data Charting**: Recharts (energy-over-time area chart)
*   **DSP Engine**: Web Audio API (`OfflineAudioContext`, `BiquadFilterNode`)
*   **Visual System**: Vanilla CSS (cyber-dark grid layout, glassmorphic blur filters, custom scrollbars, and active-lyric highlight animations)
*   **API Gateway**: OpenRouter completions endpoint

---

## Installation

Ensure you have [Node.js](https://nodejs.org/) (v18 or higher) installed on your system.

1.  **Clone or Open the Project Directory**:
    Navigate to the project root directory where the source code is located:
    ```bash
    cd MusicAnalyzer
    ```

2.  **Install Dependencies**:
    Install React, Vite, WaveSurfer.js, Recharts, Lucide Icons, and TypeScript types:
    ```bash
    npm install
    ```

---

## Usage

1.  **Start the Local Development Server**:
    Run the Vite bundler in watch/development mode:
    ```bash
    npm run dev
    ```
    This will serve the application at: **`http://localhost:5173/`**

2.  **Open in Web Browser**:
    Visit [http://localhost:5173/](http://localhost:5173/) to launch the app.

3.  **Configure API Integrations**:
    *   Find the **OpenRouter Integration (BYOK)** panel on the dashboard.
    *   Input your OpenRouter API Key (`sk-or-v1-...`).
    *   Choose a compatible multimodal model from the dropdown. `google/gemini-3.5-flash` is selected by default as it is the latest, fastest, and most accurate model for audio analysis.
    *   Click **Save API Configuration** (this is saved in your browser's local storage and is never uploaded anywhere else).

4.  **Upload an Audio File**:
    *   Drag and drop an `.mp3` or `.wav` file (max 100MB) into the upload zone, or click to browse files.
    *   The browser will decode the audio. The local DSP beat detector will run and display a **Local DSP BPM** estimate instantly.

5.  **Analyze Song Blueprint**:
    *   Click the **Analyze Song Blueprint** button.
    *   The app will encode the audio to base64, submit it directly to OpenRouter, and parse the JSON report.
    *   The tabbed results dashboard will appear automatically.

---

## Dashboard Tab Walkthrough

*   **Overview**: Displays file parameters, genres, dominant instrument cards, and Key/BPM summaries. You can click the Edit (pencil) icons to manually correct the Key or BPM if the AI's estimation is slightly off.
*   **Timeline & Structure**: Renders a WaveSurfer waveform player. Below the waveform is a custom colored timeline bar showing song sections. Click any segment block on the timeline or row in the table to jump the audio player to that section. Click **Add Section** or the Edit/Delete icons to manually alter the song map.
*   **Vocal Transcription**: Shows lyrics synchronized with playback. As the song plays, the current active line highlights and auto-scrolls into view. Click any line to seek playback. (If the song is instrumental, the app displays a fallback message).
*   **Mood & Dynamics**: Displays an emotional mood summary alongside a dynamic energy contour area chart over time.
*   **Export Report**: Copy or download the compiled report as a formatted Markdown text file or a structured JSON schema file.

---

## Testing Verification

### Automated Type Checks
To verify that all TypeScript module links and types compile cleanly, run the project compiler:
```bash
npm run build
```
The output should compile without errors and create bundles in the `/dist` directory.
