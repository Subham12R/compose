"use client";

import { useEffect, useRef } from "react";

const VERTEX = `
  attribute vec2 position;
  varying vec2 uv;
  void main() {
    uv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAGMENT = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  varying vec2 uv;

  void main() {
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 4375.5);
    float grainRow = fract(sin(gl_FragCoord.y * 14.271) * 4375.5);
    float metal = 0.10 + 0.12 * uv.y;
    float diagonal = uv.x + 0.32 * uv.y;
    float reflection = (diagonal - 0.57) * 10.0;
    float edge = (diagonal - 0.77) * 25.0;
    metal += 0.22 * exp(-reflection * reflection);
    metal += 0.14 * exp(-edge * edge);
    metal += 0.22 * pow(uv.y, 10.0) + (grain - 0.5) * 0.03 + (grainRow - 0.5) * 0.04;
    gl_FragColor = vec4(vec3(metal) * vec3(0.92, 0.96, 1.05), 1.0);
  }
`;

export default function McpMetal() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { alpha: false, preserveDrawingBuffer: true });
    if (!canvas || !gl) return;

    const draw = () => {
      const context = gl;
      const vertex = context.createShader(context.VERTEX_SHADER);
      const fragment = context.createShader(context.FRAGMENT_SHADER);
      const program = context.createProgram();
      const buffer = context.createBuffer();

      try {
        if (!vertex || !fragment || !program || !buffer) return;
        context.shaderSource(vertex, VERTEX);
        context.shaderSource(fragment, FRAGMENT);
        context.compileShader(vertex);
        context.compileShader(fragment);
        context.attachShader(program, vertex);
        context.attachShader(program, fragment);
        context.linkProgram(program);
        if (!context.getProgramParameter(program, context.LINK_STATUS)) return;
        context.useProgram(program);
        context.bindBuffer(context.ARRAY_BUFFER, buffer);
        context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW);
        const position = context.getAttribLocation(program, "position");
        context.enableVertexAttribArray(position);
        context.vertexAttribPointer(position, 2, context.FLOAT, false, 0, 0);
        context.viewport(0, 0, context.drawingBufferWidth, context.drawingBufferHeight);
        context.drawArrays(context.TRIANGLES, 0, 3);
        context.useProgram(null);
        canvas.style.opacity = "1";
      } finally {
        context.deleteBuffer(buffer);
        context.deleteProgram(program);
        context.deleteShader(vertex);
        context.deleteShader(fragment);
      }
    };

    draw();
    const handleLost = (event: Event) => {
      event.preventDefault();
      canvas.style.opacity = "0";
    };
    canvas.addEventListener("webglcontextlost", handleLost);
    canvas.addEventListener("webglcontextrestored", draw);
    return () => {
      canvas.removeEventListener("webglcontextlost", handleLost);
      canvas.removeEventListener("webglcontextrestored", draw);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" width={112} height={40} className="pointer-events-none absolute inset-0 size-full opacity-0" />;
}
