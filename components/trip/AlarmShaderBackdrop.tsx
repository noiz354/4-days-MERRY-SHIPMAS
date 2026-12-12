"use client";

import { useEffect, useRef } from "react";
import type { ReactElement } from "react";

/**
 * Adapted from `adopt/scrolltide-shaders-skill/skills/scrolltide-shaders/SKILL.md`:
 * one WebGL2 quad, five-stop palette, looping grain + one-step dither, `u_progress`
 * closed at 1, and a still frame when `active` is false (WCAG 2.2.2).
 * Loaded only through `dynamic(..., { ssr: false })` behind `shaderAmbience`.
 */
const VERTEX = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_progress;
out vec4 outColor;
float st_hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float st_noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(st_hash(i), st_hash(i + vec2(1.0, 0.0)), u.x),
             mix(st_hash(i + vec2(0.0, 1.0)), st_hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - u_res) / min(u_res.x, u_res.y);
  float angle = 6.2831853 * u_progress;
  float wobble = sin(angle + p.x * 2.2) * 0.06;
  float glow = smoothstep(1.25, 0.05, length(p * vec2(1.0, 1.35)) + wobble);
  float grain = st_noise(p * 220.0 + angle * 40.0) - 0.5;
  vec3 deep = vec3(0.600, 0.106, 0.106);
  vec3 core = vec3(0.863, 0.149, 0.149);
  vec3 warm = vec3(0.976, 0.451, 0.086);
  vec3 col = mix(deep, core, glow);
  col = mix(col, warm, pow(glow, 4.0) * 0.35);
  col += grain * 0.035;
  outColor = vec4(floor(col * 255.0 + 0.5) / 255.0, mix(0.75, 0.9, glow));
}
`;

export type AlarmShaderBackdropProps = {
  /** `false` renders one static frame (Pause / Mute or reduced motion). */
  active: boolean;
};

export default function AlarmShaderBackdrop({
  active,
}: AlarmShaderBackdropProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const syncRef = useRef<((running: boolean) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", { alpha: true, antialias: false });
    if (!canvas || !gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
      gl.deleteShader(shader);
      return null;
    };
    const vertex = compile(gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, "u_res");
    const uProgress = gl.getUniformLocation(program, "u_progress");

    const draw = (still: boolean) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uRes, width, height);
      const seconds = still ? 0 : (performance.now() % 24_000) / 1000;
      gl.uniform1f(uProgress, (seconds % 24) / 24);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let frame = 0;
    let running = false;
    const loop = () => {
      draw(false);
      frame = window.requestAnimationFrame(loop);
    };
    syncRef.current = (next: boolean) => {
      window.cancelAnimationFrame(frame);
      running = next;
      if (running) loop();
      else draw(true);
    };
    draw(true);

    return () => {
      window.cancelAnimationFrame(frame);
      syncRef.current = null;
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  // Pause draws one still frame; resume restarts the rAF loop.
  useEffect(() => {
    syncRef.current?.(active);
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      data-slot="alarm-shader"
      className="pointer-events-none absolute inset-0 size-full"
    />
  );
}
