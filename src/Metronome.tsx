import {useCallback, useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';

const MIN_BPM = 30;
const MAX_BPM = 240;
const DEFAULT_BPM = 120;
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_SECONDS = 0.12;

type BeatFrame = {
  phase: number;
  beatIndex: number;
  pulse: number;
};

function scheduleClick(ctx: AudioContext, time: number, accent: boolean) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(accent ? 1200 : 800, time);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(accent ? 0.35 : 0.22, time + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(time);
  osc.stop(time + 0.06);
}

export default function Metronome() {
  const [bpm, setBpm] = useState(DEFAULT_BPM);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState<BeatFrame>({phase: 0, beatIndex: 0, pulse: 0});

  const bpmRef = useRef(bpm);
  bpmRef.current = bpm;

  const audioCtxRef = useRef<AudioContext | null>(null);
  const scheduledBeatsRef = useRef<number[]>([]);
  const nextBeatTimeRef = useRef(0);
  const firstBeatTimeRef = useRef(0);
  const beatIndexRef = useRef(0);
  const schedulerTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const runningRef = useRef(false);

  const scheduler = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || !runningRef.current) return;

    while (nextBeatTimeRef.current < ctx.currentTime + SCHEDULE_AHEAD_SECONDS) {
      const time = nextBeatTimeRef.current;
      const index = beatIndexRef.current;
      scheduleClick(ctx, time, index % 4 === 0);
      scheduledBeatsRef.current.push(time);
      if (scheduledBeatsRef.current.length > 16) {
        scheduledBeatsRef.current.shift();
      }
      beatIndexRef.current = index + 1;
      nextBeatTimeRef.current = time + 60 / bpmRef.current;
    }
  }, []);

  const animate = useCallback(function tick() {
    const ctx = audioCtxRef.current;
    if (ctx && runningRef.current) {
      const now = ctx.currentTime;
      // Danny oscillates smoothly; one full cycle spans two beat intervals.
      const beatInterval = 60 / bpmRef.current;
      const elapsed = Math.max(0, now - firstBeatTimeRef.current);
      const phase = (elapsed / (2 * beatInterval)) % 1;
      const pulse = Math.max(0, 1 - (now - firstBeatTimeRef.current) / 0.18);
      setBeat({phase, beatIndex: Math.floor(elapsed / beatInterval), pulse});
    }
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const stop = useCallback(() => {
    runningRef.current = false;
    setRunning(false);
    if (schedulerTimerRef.current !== null) {
      window.clearInterval(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    scheduledBeatsRef.current = [];
    setBeat({phase: 0, beatIndex: 0, pulse: 0});
    firstBeatTimeRef.current = 0;
    void audioCtxRef.current?.close().catch(() => undefined);
    audioCtxRef.current = null;
  }, []);

  const start = useCallback(async () => {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }

    try {
      const ctx = audioCtxRef.current ?? new AudioContextClass();
      if (ctx.state === 'suspended') await ctx.resume();
      audioCtxRef.current = ctx;

      scheduledBeatsRef.current = [];
      beatIndexRef.current = 0;
      firstBeatTimeRef.current = ctx.currentTime + 0.06;
      nextBeatTimeRef.current = firstBeatTimeRef.current;
      runningRef.current = true;
      setRunning(true);

      scheduler();
      schedulerTimerRef.current = window.setInterval(scheduler, LOOKAHEAD_MS);
      rafRef.current = requestAnimationFrame(animate);
    } catch {
      stop();
    }
  }, [animate, scheduler, stop]);

  useEffect(() => {
    return () => {
      runningRef.current = false;
      if (schedulerTimerRef.current !== null) window.clearInterval(schedulerTimerRef.current);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      void audioCtxRef.current?.close();
    };
  }, []);

  const clampBpm = (value: number) => Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(value)));

  // One full side-to-side swing per beat: Danny reaches an extreme on each tick.
  const offset = Math.sin(beat.phase * Math.PI * 2);

  return (
    <main
      style={{
        maxWidth: 760,
        margin: '6vh auto',
        padding: '0 1rem',
        textAlign: 'center',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <Link
        to="/"
        style={{
          position: 'fixed',
          top: 12,
          left: 12,
          fontSize: 13,
          color: '#6b7280',
          textDecoration: 'none',
        }}
      >
        ← The Lookout
      </Link>
      <h1 style={{fontSize: 'clamp(2rem, 6vw, 3.5rem)', margin: '0 0 12px'}}>
        Danny DeVito Metronome
      </h1>
      <p style={{marginTop: 0, color: '#374151'}}>
        Press Start to hear the beat and watch Danny move.
      </p>

      <div
        style={{
          position: 'relative',
          height: 220,
          overflow: 'hidden',
          marginTop: 32,
        }}
      >
        <img
          src="/danny-devito.jpg"
          alt="Danny DeVito swinging back and forth with the metronome"
          width={140}
          height={140}
          style={{
            position: 'absolute',
            top: '50%',
            left: `${50 + offset * 38}%`,
            transform: `translate(-50%, -50%) scale(${1 + beat.pulse * 0.05}) rotate(${offset * 7}deg)`,
            width: 140,
            height: 140,
            objectFit: 'cover',
            borderRadius: '50%',
            boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
            willChange: 'left, transform',
            pointerEvents: 'none',
          }}
        />
      </div>

      <div
        style={{
          marginTop: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          onClick={running ? stop : () => void start()}
          style={{
            padding: '10px 28px',
            fontSize: 16,
            fontWeight: 700,
            color: '#ffffff',
            background: running ? '#b42318' : '#137a3a',
            border: 'none',
            borderRadius: 10,
            cursor: 'pointer',
            minWidth: 120,
          }}
        >
          {running ? 'Pause' : 'Start'}
        </button>

        <input
          type="range"
          min={MIN_BPM}
          max={MAX_BPM}
          value={bpm}
          onChange={(e) => setBpm(clampBpm(Number(e.target.value)))}
          aria-label="Beats per minute"
          style={{width: 'min(100%, 420px)', cursor: 'pointer'}}
        />
      </div>

      <div
        style={{marginTop: 12, display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap'}}
      >
        {[60, 90, 120, 150, 180].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setBpm(preset)}
            style={{
              padding: '4px 12px',
              fontSize: 13,
              borderRadius: 999,
              border: `1px solid ${bpm === preset ? '#137a3a' : '#c9d2de'}`,
              background: bpm === preset ? '#e3efe6' : '#f4f6f9',
              color: bpm === preset ? '#137a3a' : '#4b5563',
              cursor: 'pointer',
            }}
          >
            {preset}
          </button>
        ))}
      </div>
    </main>
  );
}
