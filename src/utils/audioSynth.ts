import { MusicTrack } from '../types/routine';

export const BUILTIN_TRACKS: MusicTrack[] = [
  {
    id: 'builtin-cyber-pulse',
    title: 'Neon Arena Pulse',
    artist: 'SITHU Audio · Synthwave',
    durationSec: 32,
    isBuiltin: true,
    builtinPreset: 'cyber-pulse',
  },
  {
    id: 'builtin-night-drift',
    title: 'Midnight Focus Lo-Fi',
    artist: 'SITHU Audio · Chill Beat',
    durationSec: 32,
    isBuiltin: true,
    builtinPreset: 'night-drift',
  },
  {
    id: 'builtin-boss-arena',
    title: 'Boss Raid Bassline',
    artist: 'SITHU Audio · Dark Electro',
    durationSec: 32,
    isBuiltin: true,
    builtinPreset: 'boss-arena',
  },
];

function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

export function generateBuiltinTrackBlobUrl(
  preset: 'cyber-pulse' | 'night-drift' | 'boss-arena'
): string {
  const sampleRate = 22050;
  const durationSec = 32;
  const numSamples = sampleRate * durationSec;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  // RIFF header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, numSamples * 2, true);

  const scales: Record<typeof preset, number[]> = {
    'cyber-pulse': [110, 130.81, 146.83, 164.81, 196, 220, 261.63, 293.66],
    'night-drift': [130.81, 164.81, 196, 246.94, 261.63, 196, 164.81, 146.83],
    'boss-arena': [82.41, 98, 110, 123.47, 146.83, 164.81, 110, 82.41],
  };

  const bpm = preset === 'night-drift' ? 90 : preset === 'cyber-pulse' ? 120 : 135;
  const beatSec = 60 / bpm;
  const notes = scales[preset];

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const beatPos = t / beatSec;
    const step = Math.floor(beatPos * 2);
    const stepFrac = (beatPos * 2) - step;

    const noteFreq = notes[step % notes.length];
    const bassFreq = notes[Math.floor(step / 4) % notes.length] * 0.5;

    // Envelope per 8th-note
    const env = Math.exp(-stepFrac * (preset === 'night-drift' ? 3.5 : 5.0));

    // Kick on every beat
    const kickFrac = beatPos - Math.floor(beatPos);
    const kickFreq = 120 * Math.exp(-kickFrac * 18) + 42;
    const kickEnv = Math.exp(-kickFrac * 10);
    const kick = Math.sin(2 * Math.PI * kickFreq * kickFrac * beatSec) * kickEnv * 0.35;

    // Lead synth
    let lead = 0;
    if (preset === 'night-drift') {
      lead = Math.sin(2 * Math.PI * noteFreq * 2 * t) * env * 0.22;
    } else if (preset === 'cyber-pulse') {
      // Soft saw-like harmonic blend
      lead =
        (Math.sin(2 * Math.PI * noteFreq * 2 * t) * 0.65 +
          Math.sin(2 * Math.PI * noteFreq * 4 * t) * 0.25) *
        env *
        0.22;
    } else {
      // Punchy square-ish bass + arp
      const sq = Math.sin(2 * Math.PI * noteFreq * 2 * t) >= 0 ? 1 : -1;
      lead = sq * env * 0.14 + Math.sin(2 * Math.PI * bassFreq * t) * 0.24;
    }

    const pad = Math.sin(2 * Math.PI * bassFreq * t) * 0.18;
    const sample = Math.max(-0.92, Math.min(0.92, kick + lead + pad));
    view.setInt16(44 + i * 2, Math.round(sample * 32767), true);
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}
