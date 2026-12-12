"use client";

import { useEffect, useRef, useState } from "react";
import { FRAGMENT, PERIOD, VERTEX_SOURCE } from "./shader-source";

/**
 * shaderAmbience — adopted from adopt/scrolltide-shaders-skill
 * (patterns/runtime.md + patterns/glsl.md + the "Light / orbs" recipe).
 * Warm, slow orbs on the page colour, one closed loop, still frame under
 * reduced motion, no WebGL2 → CSS matte fallback.
 */

const STILL = 0.18;

type ShaderHandle = { stop: () => void };

function mountShader(canvas: HTMLCanvasElement): ShaderHandle | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const shader = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
    return s;
  };

  const program = gl.createProgram();
  const vs = shader(gl.VERTEX_SHADER, VERTEX_SOURCE);
  const fs = shader(gl.FRAGMENT_SHADER, FRAGMENT);
  if (!program || !vs || !fs) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  const at = (name: string) => gl.getUniformLocation(program, name);
  const resolution = at("u_resolution");
  const progress = at("u_progress");
  const period = at("u_period");
  const seed = at("u_seed");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0;
  let elapsed = 0;
  let last = -1;
  let stopped = false;
  let visible = true;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const draw = (value: number) => {
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.uniform2f(resolution, canvas.width, canvas.height);
    gl.uniform1f(progress, value);
    gl.uniform1f(period, PERIOD);
    gl.uniform1i(seed, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = last < 0 ? 0 : Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    elapsed = (elapsed + dt) % PERIOD;
    draw(elapsed / PERIOD);
    if (!stopped && visible && !document.hidden && !reduced.matches) {
      raf = requestAnimationFrame(frame);
    }
  };

  const refresh = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = -1;
    if (stopped) return;
    resize();
    if (reduced.matches) {
      draw(STILL);
      return;
    }
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  };

  const observer = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1]?.isIntersecting ?? true;
    refresh();
  });
  observer.observe(canvas);
  const resizeObserver = new ResizeObserver(refresh);
  resizeObserver.observe(canvas);
  document.addEventListener("visibilitychange", refresh);
  reduced.addEventListener("change", refresh);
  const onLost = (event: Event) => {
    event.preventDefault();
    cancelAnimationFrame(raf);
    raf = 0;
  };
  canvas.addEventListener("webglcontextlost", onLost);

  refresh();

  return {
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", refresh);
      reduced.removeEventListener("change", refresh);
      canvas.removeEventListener("webglcontextlost", onLost);
    },
  };
}

const MATTE =
  "radial-gradient(120% 80% at 20% 10%, #f6d8be 0%, #f7f6f2 55%, #f7f6f2 100%)";

export default function EntryShader({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handle = mountShader(canvas);
    if (!handle) setFailed(true);
    return () => handle?.stop();
  }, []);

  if (failed) {
    return (
      <div
        aria-hidden
        className={className}
        style={{ background: MATTE }}
        data-entry-shader="matte"
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={className}
      data-period={PERIOD}
      style={{ display: "block", width: "100%", height: "100%" }}
    />
  );
}
