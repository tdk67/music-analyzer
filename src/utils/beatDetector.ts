/**
 * Simple client-side BPM detector using OfflineAudioContext
 */
export async function detectBpm(audioBuffer: AudioBuffer): Promise<number> {
  const sampleRate = audioBuffer.sampleRate;
  const duration = audioBuffer.duration;
  
  // We can limit analysis to the first 60 seconds of the song to speed up calculation
  const maxSeconds = Math.min(duration, 60);
  const length = Math.round(maxSeconds * sampleRate);
  
  // Create offline context
  const offlineCtx = new OfflineAudioContext(1, length, sampleRate);
  
  // Create buffer source
  const source = offlineCtx.createBufferSource();
  
  // Create a sub-buffer containing only the first 60 seconds (or full length if shorter)
  // to avoid copying the entire audio array if it's very long
  const sliceBuffer = offlineCtx.createBuffer(1, length, sampleRate);
  const originalChannelData = audioBuffer.getChannelData(0);
  const sliceChannelData = sliceBuffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    sliceChannelData[i] = originalChannelData[i];
  }
  
  source.buffer = sliceBuffer;
  
  // Biquad filter to isolate the low frequencies (kick drum)
  const filter = offlineCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 150; // Hz
  
  // Connect graph
  source.connect(filter);
  filter.connect(offlineCtx.destination);
  
  // Start rendering
  source.start(0);
  const renderedBuffer = await offlineCtx.startRendering();
  const data = renderedBuffer.getChannelData(0);
  
  // Find the maximum peak value
  let maxPeak = 0;
  for (let i = 0; i < data.length; i++) {
    const absVal = Math.abs(data[i]);
    if (absVal > maxPeak) {
      maxPeak = absVal;
    }
  }
  
  // Peak detection with a threshold (e.g. 80% of max peak, min threshold of 0.05)
  const threshold = Math.max(maxPeak * 0.75, 0.02);
  const minDistanceSamples = Math.round(0.3 * sampleRate); // 300ms window (max 200 BPM)
  
  const peaks: number[] = [];
  let i = 0;
  while (i < data.length) {
    if (Math.abs(data[i]) > threshold) {
      peaks.push(i / sampleRate);
      i += minDistanceSamples;
    } else {
      i++;
    }
  }
  
  if (peaks.length < 2) {
    return 120; // Default fallback
  }
  
  // Calculate intervals (in seconds) and convert them to BPM
  const intervals: number[] = [];
  for (let j = 1; j < peaks.length; j++) {
    const interval = peaks[j] - peaks[j - 1];
    intervals.push(interval);
  }
  
  // Create a histogram of BPMs (rounded to nearest integer)
  const bpmCounts: { [key: number]: number } = {};
  intervals.forEach(interval => {
    let bpm = Math.round(60 / interval);
    if (!bpm || isNaN(bpm) || bpm === Infinity) return;
    
    // Standardize to normal range (e.g. 60-180)
    while (bpm < 60) bpm *= 2;
    while (bpm > 180) bpm /= 2;
    bpm = Math.round(bpm);
    
    bpmCounts[bpm] = (bpmCounts[bpm] || 0) + 1;
  });
  
  // Find the mode (most common BPM)
  let maxCount = 0;
  let detectedBpm = 120;
  
  Object.keys(bpmCounts).forEach(bpmStr => {
    const bpm = parseInt(bpmStr, 10);
    const count = bpmCounts[bpm];
    
    // Count neighboring BPMs (within +/- 1) to smooth out slight detection offsets
    let clusterCount = count;
    if (bpmCounts[bpm - 1]) clusterCount += bpmCounts[bpm - 1] * 0.5;
    if (bpmCounts[bpm + 1]) clusterCount += bpmCounts[bpm + 1] * 0.5;
    
    if (clusterCount > maxCount) {
      maxCount = clusterCount;
      detectedBpm = bpm;
    }
  });
  
  return detectedBpm;
}
