import { useEffect, useRef, useState } from "react";
import { Button } from "../button";
import { LevelMeter } from ".";

/** Showcase demo: a silent test tone (analyser -> 0-gain -> destination) driving a LevelMeter. */
export function LiveToneDemo() {
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);

  const stop = () => {
    const ctx = ctxRef.current;
    ctxRef.current = null;
    setAnalyser(null);
    if (ctx) void ctx.close();
  };
  const start = () => {
    const ctx = new AudioContext();
    const an = ctx.createAnalyser();
    an.fftSize = 2048;
    an.smoothingTimeConstant = 0.7;
    const mute = ctx.createGain();
    mute.gain.value = 0; // silent: only the analyser hears the tones
    an.connect(mute).connect(ctx.destination);

    // [type, Hz, level, amplitude-LFO Hz]: tones pulsing at different rates so bars move apart.
    const tones: Array<[OscillatorType, number, number, number]> = [
      ["sawtooth", 110, 0.5, 0.6],
      ["sine", 440, 0.6, 1.1],
      ["square", 1320, 0.35, 0.35],
      ["sine", 4200, 0.5, 0.8],
    ];
    for (const [type, hz, level, lfoHz] of tones) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = hz;
      const amp = ctx.createGain();
      amp.gain.value = level / 2;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = lfoHz;
      const depth = ctx.createGain();
      depth.gain.value = level / 2;
      lfo.connect(depth).connect(amp.gain);
      osc.connect(amp).connect(an);
      osc.start();
      lfo.start();
    }
    void ctx.resume();
    ctxRef.current = ctx;
    setAnalyser(an);
  };
  useEffect(() => () => { void ctxRef.current?.close(); ctxRef.current = null; }, []);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-stack">
      <LevelMeter aria-label="Test tone level" source={analyser} live={analyser !== null} bars={32} />
      <Button variant="secondary" onClick={analyser ? stop : start}>{analyser ? "Stop" : "Play test tone"}</Button>
    </div>
  );
}
