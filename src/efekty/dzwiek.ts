// Krótkie dźwięki tworzone w przeglądarce (Web Audio API), bez plików.
import { czytaj, zapisz } from '../gra/pamiec'

let wyciszone = czytaj('wyciszone') === '1'
let audio: AudioContext | undefined

export const czyWyciszone = () => wyciszone

export function ustawWyciszenie(nowe: boolean) {
  wyciszone = nowe
  zapisz('wyciszone', nowe ? '1' : '0')
}

type Ton = {
  od: number // wysokość na początku, w Hz
  do?: number // wysokość na końcu, gdy dźwięk ma się „ślizgać”
  start?: number // opóźnienie w sekundach
  czas: number
  glosnosc?: number
  barwa?: OscillatorType
}

function zagraj(tony: Ton[]) {
  if (wyciszone) return
  try {
    audio ??= new AudioContext()
    // Przeglądarka usypia dźwięk do pierwszego dotknięcia i po przejściu do innej aplikacji.
    if (audio.state !== 'running') void audio.resume().catch(() => {})
    for (const { od, do: cel = od, start = 0, czas, glosnosc = 0.15, barwa = 'sine' } of tony) {
      const t = audio.currentTime + start
      const oscylator = audio.createOscillator()
      const wzmocnienie = audio.createGain()
      oscylator.type = barwa
      oscylator.frequency.setValueAtTime(od, t)
      oscylator.frequency.exponentialRampToValueAtTime(cel, t + czas)
      // Szybkie narastanie i łagodne wyciszenie, żeby nie było trzasków.
      wzmocnienie.gain.setValueAtTime(0.0001, t)
      wzmocnienie.gain.exponentialRampToValueAtTime(glosnosc, t + 0.01)
      wzmocnienie.gain.exponentialRampToValueAtTime(0.0001, t + czas)
      oscylator.connect(wzmocnienie).connect(audio.destination)
      oscylator.start(t)
      oscylator.stop(t + czas + 0.02)
    }
  } catch {
    // Brak dźwięku nie może zepsuć gry.
  }
}

export const dzwiek = {
  klik: () => zagraj([{ od: 520, do: 380, czas: 0.06, glosnosc: 0.1, barwa: 'triangle' }]),
  /** Dwa krótkie sygnały i jeden wyższy, razem ze światłami startowymi. */
  swiatla: (krok: number) =>
    krok === 0
      ? dzwiek.klik()
      : zagraj([440, 440, 880].map((od, i) => ({ od, start: (i * krok) / 1000, czas: i === 2 ? 0.2 : 0.07, glosnosc: 0.07, barwa: 'square' }))),
  dobrze: () =>
    zagraj([
      { od: 660, czas: 0.12 },
      { od: 990, start: 0.08, czas: 0.22 },
    ]),
  /** Ostatnie sekundy na odpowiedź. */
  tik: () => zagraj([{ od: 1500, do: 1100, czas: 0.035, glosnosc: 0.05, barwa: 'square' }]),
  /** Silnik, który zgasł na starcie. */
  zaWolno: () => zagraj([330, 247, 165].map((od, i) => ({ od, do: od * 0.8, start: i * 0.13, czas: 0.14, glosnosc: 0.08, barwa: 'square' }))),
  zle: () =>
    zagraj([
      { od: 220, do: 90, czas: 0.4, glosnosc: 0.14, barwa: 'sawtooth' },
      { od: 110, do: 60, czas: 0.45, glosnosc: 0.2 },
    ]),
  // Z opóźnieniem, żeby nie zlał się z dźwiękiem rekordu.
  odznaka: () =>
    zagraj([
      { od: 784, start: 0.25, czas: 0.15, barwa: 'triangle' },
      { od: 1175, start: 0.37, czas: 0.4, barwa: 'triangle' },
    ]),
  rekord: () =>
    zagraj([523, 659, 784, 1047].map((od, i) => ({ od, start: i * 0.11, czas: i === 3 ? 0.6 : 0.18, barwa: 'triangle' }))),
}

/** Wibracja działa na Androidzie. iPhone jej w przeglądarce nie obsługuje i po prostu ją pomija. */
export function wibruj(ms: number) {
  if ('vibrate' in navigator) navigator.vibrate(ms)
}
