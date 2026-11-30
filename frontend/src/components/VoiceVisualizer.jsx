import { useEffect, useRef } from "react";

/**
 * Draws a reactive waveform. If `micStream` (MediaStream) is provided, it
 * reacts to microphone input volume. Otherwise it idles with a gentle pulse
 * driven purely by `state` ("listening" | "thinking" | "speaking" | "idle").
 */
export default function VoiceVisualizer({ state = "idle", micStream = null }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);

  useEffect(() => {
    let sourceNode;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    if (micStream) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioContext();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      sourceNode = audioCtx.createMediaStreamSource(micStream);
      sourceNode.connect(analyser);
      audioCtxRef.current = audioCtx;
      analyserRef.current = analyser;
    }

    const bars = 40;
    let phase = 0;

    function draw() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      let levels = new Array(bars).fill(0.08);

      if (analyserRef.current) {
        const data = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(data);
        const step = Math.floor(data.length / bars);
        levels = Array.from({ length: bars }, (_, i) => {
          const v = data[i * step] / 255;
          return Math.max(0.08, v);
        });
      } else {
        // Idle / thinking / speaking synthetic animation
        phase += state === "thinking" ? 0.12 : 0.08;
        levels = Array.from({ length: bars }, (_, i) => {
          const base = state === "idle" ? 0.08 : 0.35;
          const amp = state === "speaking" ? 0.45 : state === "thinking" ? 0.3 : 0.1;
          return base + amp * Math.abs(Math.sin(phase + i * 0.35));
        });
      }

      const barWidth = w / bars;
      levels.forEach((lvl, i) => {
        const barHeight = lvl * h;
        const x = i * barWidth;
        const y = (h - barHeight) / 2;
        const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
        grad.addColorStop(0, "#22d3ee");
        grad.addColorStop(0.5, "#6366f1");
        grad.addColorStop(1, "#8b5cf6");
        ctx.fillStyle = grad;
        const r = Math.min(4, barWidth * 0.3);
        ctx.beginPath();
        ctx.roundRect(x + barWidth * 0.18, y, barWidth * 0.64, barHeight, r);
        ctx.fill();
      });

      rafRef.current = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafRef.current);
      sourceNode?.disconnect();
      audioCtxRef.current?.close().catch(() => {});
      analyserRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [micStream, state]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-16 sm:h-20 rounded-xl"
      aria-hidden="true"
    />
  );
}
