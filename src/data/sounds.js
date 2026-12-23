// Dźwięki generowane w kodzie (src/audio.js), bez plików.
// Każdy to lista nut: wave – kształt fali, from/to – częstotliwość na początku i końcu (Hz),
// at – opóźnienie, duration – długość (sekundy), volume – głośność od 0 do 1.
// minGap: ten sam dźwięk nie zagra częściej niż co tyle sekund.
// important: gra zawsze, nawet gdy limit dźwięków naraz jest wyczerpany.
export const sounds = {
  shot: { minGap: 0.08, notes: [{ wave: 'triangle', from: 520, to: 260, at: 0, duration: 0.07, volume: 0.14 }] },
  hit: { minGap: 0.06, notes: [{ wave: 'square', from: 220, to: 90, at: 0, duration: 0.07, volume: 0.07 }] },
  commit: { minGap: 0.05, notes: [{ wave: 'sine', from: 880, to: 1320, at: 0, duration: 0.09, volume: 0.14 }] },
  levelUp: { important: true, notes: melody('triangle', [523, 659, 784, 1047], 0.08, 0.16, 0.2) },
  hurt: { important: true, notes: [{ wave: 'sawtooth', from: 320, to: 70, at: 0, duration: 0.3, volume: 0.18 }] },
  win: { important: true, notes: melody('triangle', [523, 659, 784, 1047, 784, 1047], 0.13, 0.28, 0.22) },
  lose: { important: true, notes: melody('triangle', [440, 392, 330, 220], 0.18, 0.35, 0.22) },
};

// Nuty jedna po drugiej, co gap sekund.
function melody(wave, frequencies, gap, duration, volume) {
  return frequencies.map((frequency, index) => ({
    wave,
    from: frequency,
    to: frequency,
    at: index * gap,
    duration,
    volume,
  }));
}
