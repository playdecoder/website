"use client";

import { useEffect, useRef } from "react";

import {
  useHeroWaveformEffect,
  useDocumentTabVisible,
  useHeroWaveInView,
  useHtmlDarkClass,
} from "@/lib/react/browser-external-store";

import { HeroWaveformBars } from "./hero-waveform-bars";
import { HeroWaveformOsc } from "./hero-waveform-osc";

function drawWaves(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  dark: boolean,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
  // A fan of phase-shifted traces folds into bright edges at the crests.
  for (let layer = 0; layer < 2; layer++) {
    const color = ctx.createLinearGradient(0, 0, w, 0);
    const stops = layer
      ? dark
        ? ["#85ff9c", "#eaff00", "#b9ff39"]
        : ["#087c52", "#869900", "#548d00"]
      : dark
        ? ["#223aff", "#6740ff", "#195aff"]
        : ["#384bff", "#5025ef", "#185aff"];
    stops.forEach((value, i) => color.addColorStop(i / 2, value));
    ctx.strokeStyle = color;
    const count = layer ? 42 : 78;
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const phase = u * (layer ? 1.75 : 2.55) + 0.58 * Math.sin(time + u * 1.6 + layer * 2);
      ctx.globalAlpha = (dark ? 0.53 : 0.68) * (0.52 + 0.48 * Math.cos(u * Math.PI * 2) ** 2);
      ctx.lineWidth = i === 0 || i === count - 1 ? 1.6 : 0.85;
      ctx.beginPath();
      for (let x = 0; x < w + 4; x += 3) {
        const t = x / w;
        const envelope = Math.exp(-((t - 0.53) ** 2) * 7);
        const angle = t * 10.4 + phase + (layer ? 1.55 : 0);
        const shape = Math.sin(angle) + 0.23 * Math.sin(angle * 2.15 - time * 0.7 + u * 2);
        const y =
          0.5 + (layer ? 0.245 : 0.355) * envelope * shape + 0.045 * Math.sin(t * 7 - time + u * 3);
        ctx.lineTo(x, y * h);
      }
      ctx.stroke();
    }
  }
}

function Waves() {
  const ref = useRef<HTMLCanvasElement>(null);
  const dark = useHtmlDarkClass();
  const visible = useDocumentTabVisible();
  const inView = useHeroWaveInView(ref);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !visible || !inView) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      last = 0;
    let width = 0,
      height = 0;
    function paint(now: number) {
      if (!ctx) return;
      if (now - last >= 1000 / 30 || !last) {
        drawWaves(ctx, width, height, reduced.matches ? 0 : now * 0.00052, dark);
        last = now;
      }
      if (!reduced.matches) frame = requestAnimationFrame(paint);
    }
    const resize = () => {
      cancelAnimationFrame(frame);
      const ratio = Math.min(window.devicePixelRatio, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      last = 0;
      paint(performance.now());
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    reduced.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", resize);
    };
  }, [visible, inView, dark]);
  return <canvas ref={ref} />;
}

export function HeroWaveform() {
  const effect = useHeroWaveformEffect();
  if (effect === "bars") return <HeroWaveformBars />;
  if (effect === "osc") return <HeroWaveformOsc />;
  return <Waves />;
}
