/*
 * Turns the white around a figure into transparency. Browsers do not share a video format with an alpha channel,
 * and Safari does not blend a film with the page behind it, so a few lines of WebGL do the work everywhere.
 */
const VERTEX = "attribute vec2 p; varying vec2 uv; void main() { uv = vec2(p.x + 1.0, 1.0 - p.y) / 2.0; gl_Position = vec4(p, 0.0, 1.0); }";
/* How white a pixel is says how much of the page shows through. Compression leaves white a little grey, hence the 0.96, and dark cloth a little light, hence the 0.08. */
const FRAGMENT = "precision mediump float; varying vec2 uv; uniform sampler2D film; void main() { vec3 c = min(texture2D(film, uv).rgb / 0.96, 1.0); float white = max(0.0, (min(c.r, min(c.g, c.b)) - 0.08) / 0.92); gl_FragColor = vec4(c - white, 1.0 - white); }";

/* Programs that stand in for a graphics card. With one of them each frame takes the processor longer than it is on the screen. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;
function isSlow(gl: WebGLRenderingContext) {
  const name = String(gl.getParameter(gl.RENDERER));
  /* Chrome and Safari tell the real name only through the extension, Firefox warns about the extension. */
  const more = name === "WebKit WebGL" && gl.getExtension("WEBGL_debug_renderer_info");
  return SOFTWARE.test(more ? String(gl.getParameter(more.UNMASKED_RENDERER_WEBGL)) : name);
}

/** Returns a function that draws the current frame of a film, and whether this machine is slow at it. Returns nothing where there is no WebGL. */
export function cutout(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false });
  const program = gl?.createProgram();
  if (!gl || !program) return;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "p");
  gl.linkProgram(program);
  gl.useProgram(program);
  /* One triangle that is larger than the canvas */
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const draw = (film: HTMLVideoElement) => {
    const { videoWidth: width, videoHeight: height } = film;
    if (!width) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, film);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { draw, slow: isSlow(gl) };
}
