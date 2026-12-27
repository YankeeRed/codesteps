// Short sounds made from plain notes, so there are no audio files to ship.

/** [frequency in Hz, start in seconds, length in seconds, loudness 0 to 1] */
type Note = [number, number, number, number];
type Sound = { wave: OscillatorType; notes: Note[] };

export const sounds = {
  tap: { wave: 'sine', notes: [[620, 0, 0.05, 0.12]] },
  right: { wave: 'triangle', notes: [[659, 0, 0.14, 0.3], [988, 0.09, 0.28, 0.3]] },
  wrong: { wave: 'triangle', notes: [[247, 0, 0.16, 0.3], [185, 0.13, 0.3, 0.3]] },
  done: { wave: 'triangle', notes: [[523, 0, 0.16, 0.25], [659, 0.12, 0.16, 0.25], [784, 0.24, 0.16, 0.25], [1047, 0.36, 0.6, 0.28], [784, 0.36, 0.6, 0.14]] },
} satisfies Record<string, Sound>;
export type SoundName = keyof typeof sounds;

export function schedule(ctx: BaseAudioContext, name: SoundName, at: number) {
  const { wave, notes } = sounds[name];
  for (const [hz, start, length, loud] of notes) {
    const tone = ctx.createOscillator(), gain = ctx.createGain();
    tone.type = wave;
    tone.frequency.value = hz;
    // A quick fade in and a longer fade out, which avoids clicks.
    gain.gain.setValueAtTime(0, at + start);
    gain.gain.linearRampToValueAtTime(loud, at + start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + start + length);
    tone.connect(gain).connect(ctx.destination);
    tone.start(at + start);
    tone.stop(at + start + length);
  }
}

let ctx: AudioContext | null = null;
let on = true;
export const setSound = (value: boolean) => { on = value; };

export async function play(name: SoundName) {
  if (!on) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== 'running') await ctx.resume();
    schedule(ctx, name, ctx.currentTime);
  } catch { /* sound is a nicety; never let it break a lesson */ }
}
