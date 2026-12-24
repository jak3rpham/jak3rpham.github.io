"use client";
import { useCallback, useEffect, useRef } from "react";

const STEPS = [0.89, 1, 1.12, 1.33, 1.5, 1.68, 1.78];

/** Plays Keypals' own key samples. Give a step for a fixed note, or leave it out for the next one. */
export function useKeySound() {
  const audio = useRef<AudioContext | null>(null);
  const buffers = useRef(new Map<string, Promise<AudioBuffer[]>>());
  const count = useRef(0);
  useEffect(() => () => { void audio.current?.close(); audio.current = null; }, []);
  return useCallback(async (pack: string, step?: number, volume = .7) => {
    const n = count.current++;
    try {
      const ctx = (audio.current ??= new AudioContext());
      if (ctx.state === "suspended") await ctx.resume();
      if (!buffers.current.has(pack)) {
        buffers.current.set(pack, Promise.all([1, 2, 3].map(async i => ctx.decodeAudioData(await (await fetch(`/audio/keypals/${pack}-${i}.m4a`)).arrayBuffer()))));
      }
      const samples = await buffers.current.get(pack)!;
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = samples[n % samples.length];
      source.playbackRate.value = STEPS[step ?? (n * 2) % 5];
      gain.gain.value = volume;
      source.connect(gain).connect(ctx.destination);
      source.start();
    } catch {
      buffers.current.delete(pack);
    }
  }, []);
}
