import { useEffect, useRef, useState } from "react";
import { Button } from "../button";
import { LevelMeter } from ".";
import type { LevelMeterProps } from ".";

/** Showcase demo: a silent test tone (analyser -> 0-gain -> destination) driving a LevelMeter. */
export function LiveToneDemo({ late = false, ...meter }: Omit<LevelMeterProps, "source" | "live" | "aria-label"> & { late?: boolean } = {}) {
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const stop = () => {
    const ctx = ctxRef.current;
    ctxRef.current = null;
    analyserRef.current = null;
    setPlaying(false);
    setAnalyser(null);
    if (ctx) void ctx.close();
  };
  const start = () => {
    const ctx = new AudioContext();
    const an = ctx.createAnalyser();
    an.fftSize = 2048;
    an.smoothingTimeConstant = 0.6;
    const mute = ctx.createGain();
    mute.gain.value = 0; // silent: only the analyser hears the tones
    an.connect(mute).connect(ctx.destination);

    an.minDecibels = -85;
    an.maxDecibels = -25;
    const bus = ctx.createGain();
    bus.gain.value = 2.4;
    bus.connect(an);

    // Looping white noise, so the spectrum is broad.
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    const lfo = (hz: number, depth: number, target: AudioParam) => {
      const o = ctx.createOscillator();
      o.frequency.value = hz;
      const g = ctx.createGain();
      g.gain.value = depth;
      o.connect(g).connect(target);
      o.start();
    };
    // [centre Hz, sweep Hz depth, level, sweep rate, burst rate]: narrow noise bands, each pulsing
    // and drifting on its own clock, so different parts of the spectrum rise and fall apart.
    const bands: Array<[number, number, number, number, number]> = [
      [220, 120, 1.6, 0.21, 0.7],
      [900, 500, 1.4, 0.33, 1.3],
      [2800, 1400, 1.2, 0.27, 2.1],
      [7500, 3000, 1.0, 0.19, 0.9],
    ];
    for (const [hz, sweep, level, sweepRate, burstRate] of bands) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.Q.value = 6;
      f.frequency.value = hz;
      lfo(sweepRate, sweep, f.frequency);
      const amp = ctx.createGain();
      amp.gain.value = level / 2;
      lfo(burstRate, level / 2, amp.gain);
      src.connect(f).connect(amp).connect(bus);
      src.start();
    }
    // Two tones with their own slow amplitude swells.
    for (const [hz, level, rate] of [[130, 0.25, 0.5], [523, 0.15, 0.8]] as const) {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = hz;
      const amp = ctx.createGain();
      amp.gain.value = level / 2;
      lfo(rate, level / 2, amp.gain);
      osc.connect(amp).connect(bus);
      osc.start();
    }
    void ctx.resume();
    ctxRef.current = ctx;
    setPlaying(true);
    if (late) setTimeout(() => { if (ctxRef.current === ctx) analyserRef.current = an; }, 400); // the engine builds it a beat after live
    else setAnalyser(an);
  };
  useEffect(() => () => { void ctxRef.current?.close(); ctxRef.current = null; }, []);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-stack">
      <LevelMeter bars={40} {...meter} aria-label="Test tone level" source={late ? () => analyserRef.current : analyser} live={playing} />
      <Button variant="secondary" onClick={playing ? stop : start}>{playing ? "Stop" : "Play test tone"}</Button>
    </div>
  );
}
