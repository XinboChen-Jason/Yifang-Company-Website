interface Sources {
  field: string;
  dust: string;
  fragment: string;
}

// A regular grid gives the sheet its woven structure. A seeded third coordinate
// varies the light without introducing frame-to-frame noise or resize flicker.
function samples(columns: number, rows: number, dust = false) {
  const buffer = new Float32Array(columns * rows * 3);
  let seed = 101;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < columns * rows; i++) {
    buffer[i * 3] = dust ? random() : (i % columns) / columns;
    buffer[i * 3 + 1] = dust ? random() : Math.floor(i / columns) / rows;
    buffer[i * 3 + 2] = random();
  }
  return buffer;
}

function pointCloud(gl: WebGLRenderingContext, source: string, fragment: string, points: Float32Array) {
  const program = gl.createProgram();
  if (!program) throw new Error('WebGL program unavailable');
  for (const [type, code] of [[gl.VERTEX_SHADER, source], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Shader unavailable');
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.bindAttribLocation(program, 0, 'samplePoint');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || 'Cannot link shaders');
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  const clock = gl.getUniformLocation(program, 'time');
  const pointSize = gl.getUniformLocation(program, 'size');
  const exposure = gl.getUniformLocation(program, 'light');
  const angle = gl.getUniformLocation(program, 'pitch');
  return (time: number, size: number, light: number, pitch: number) => {
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.uniform1f(clock, time);
    gl.uniform1f(pointSize, size);
    gl.uniform1f(exposure, light);
    gl.uniform1f(angle, pitch);
    gl.drawArrays(gl.POINTS, 0, points.length / 3);
  };
}

// Shared by the live renderer and the offline still generator.
export function createField(canvas: HTMLCanvasElement, sources: Sources, compact: boolean) {
  const gl = canvas.getContext('webgl', {
    alpha: false, depth: false, antialias: false, powerPreference: 'low-power'
  });
  if (!gl) return null;
  const grid = compact ? samples(344, 140) : samples(548, 222);
  const mesh = pointCloud(gl, sources.field, sources.fragment, grid);
  const dust = pointCloud(gl, sources.dust, sources.fragment, samples(compact ? 2500 : 5200, 1, true));
  gl.enableVertexAttribArray(0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 1);

  return (time: number, pitch = 0) => {
    const extent = canvas.width;
    const spacing = extent / (compact ? 644 : 1030);
    const size = Math.max(.72, spacing);
    gl.viewport(0, 0, extent, extent);
    gl.clear(gl.COLOR_BUFFER_BIT);
    mesh(time, size, .98 * (spacing / size) ** 2, pitch);
    dust(time, size, 1, 0);
  };
}
