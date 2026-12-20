// Di atas derau ruangan biasa, di bawah suara bicara pelan.
export const VOICE_RMS = 0.02;

// Kekuatan suara (RMS 0..1) dari sampel analyser yang sedang terbaca.
export function measureRms(
  analyser: AnalyserNode,
  samples: Uint8Array<ArrayBuffer>,
): number {
  analyser.getByteTimeDomainData(samples);
  let sumOfSquares = 0;
  for (const sample of samples) {
    const centered = (sample - 128) / 128;
    sumOfSquares += centered * centered;
  }
  return Math.sqrt(sumOfSquares / samples.length);
}
