import React, { useEffect, useRef } from 'react';

// The same folds of silk as the app's opening screen (build-gradient.cjs in the
// app), drawn live here so it can stretch across a wide page.
const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAGMENT = `precision highp float;
uniform vec2 size; uniform float t; uniform float dark; uniform vec3 frame;
void main(){
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size.y * frame.z - frame.xy;
  float u = p.x * .93 - p.y * .37, v = p.y * .93 + p.x * .37;
  float a1 = .5 * sin(t), a2 = .5 * cos(t);
  float drift = .06 * sin(u * 2.6 + .4 + a1) + .03 * sin(u * 4.7 + 1.3 + a2);
  float w = (v - .5 + drift) / (.42 + .1 * sin(u * 2.1 + .6 + a2));
  float bend = w * 3.3 + 1.6 * sin(u * 1.9 + .3 + a1 + w * .9) + .8 * sin(u * 3.9 + a2);
  float fold = .5 + .5 * sin(bend);
  float sheen = pow(.5 + .5 * sin(bend * 1.9 + 1.1 + u * 2.4), 3.);
  float thread = pow(.5 + .5 * sin(bend * 4.3 + u * 5. + a1), 2.);
  float tone = .5 + .5 * sin(u * 3.4 + w * 2.1 + .9 + a2);
  vec3 white = mix(vec3(1., .985, .955), vec3(.74, .50, .47), dark);
  vec3 rose = mix(vec3(.965, .855, .825), vec3(.33, .16, .16), dark);
  vec3 agar = mix(vec3(.70, .30, .34), vec3(.43, .10, .15), dark);
  vec3 warm = mix(vec3(.965, .875, .73), vec3(.55, .40, .28), dark);
  vec3 col = mix(rose, agar, smoothstep(.3, 1.05, fold));
  col = mix(col, warm, smoothstep(.45, 1., tone) * (1. - smoothstep(.3, .9, fold)));
  col = mix(col, white, sheen * mix(.7, .32, dark));
  col = mix(col, white, thread * mix(.2, .08, dark));
  float a = smoothstep(-1.5, -.2, w) * (1. - smoothstep(.7, 1.04, w)) * .96;
  gl_FragColor = vec4(clamp(col, 0., 1.) * a, a);
}`;

const LOOP_SECONDS = 36;

/** Decorative. Holds still for reduced motion, and stops when off screen. */
export default function Silk({ isDarkMode }: { isDarkMode: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl', { antialias: false });
    if (!canvas || !gl) return undefined;

    const program = gl.createProgram();
    if (!program) return undefined;
    ([[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const).forEach(([type, text]) => {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.bindAttribLocation(program, 0, 'a');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const size = uniform('size');
    const time = uniform('t');
    const frame = uniform('frame');
    gl.uniform1f(uniform('dark'), isDarkMode ? 1 : 0);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let request = 0;
    let last = 0;

    const draw = (now: number) => {
      // Soft shapes need no more than half resolution, or thirty frames a second.
      const width = Math.max(1, Math.round(canvas.clientWidth / 2));
      const height = Math.max(1, Math.round(canvas.clientHeight / 2));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(size, width, height);
      const ratio = width / height;
      // Wide pages push the ribbon to the right of the headline.
      if (ratio > 1.2) gl.uniform3f(frame, ratio * 1.15 - 1.12, 0.12, 1.15);
      else gl.uniform3f(frame, 0, 0.22, 1 / ratio);
      gl.uniform1f(time, still ? 0 : (now / 1000 / LOOP_SECONDS) * 2 * Math.PI);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      request = requestAnimationFrame(loop);
      if (now - last < 32) return;
      last = now;
      draw(now);
    };

    const resize = new ResizeObserver(() => draw(last));
    resize.observe(canvas);
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      if (entry.isIntersecting && !still) request = requestAnimationFrame(loop);
    });
    visible.observe(canvas);

    return () => {
      cancelAnimationFrame(request);
      resize.disconnect();
      visible.disconnect();
    };
  }, [isDarkMode]);

  return <canvas ref={canvasRef} className="home-silk" aria-hidden="true" />;
}
