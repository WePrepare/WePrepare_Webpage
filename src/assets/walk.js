// The walk: in from the door, past your chair, and down to the sheet of paper.
//
// There are six very large stills (8K and 5K), each taken from a point on the way. None is drawn flat. Each is laid
// over the shape of the room as that viewpoint sees it: how far away every point is, measured in the 3D scene. One
// moving camera then looks at them, so near things pass faster than far ones, as they do when you walk. Between two
// viewpoints both stills are drawn from where the camera is, and each is used where it knows best. Your chair is a
// picture of its own, with the room complete behind it.
//
// The graphics card does all of it (WebGL 2). Without that, the page shows the still room and the sheet as plain text.
(() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rad = Math.PI / 180, WIDE = 16 / 9;

  /** A smooth path through the viewpoints: no overshoot between them, and at rest at both ends. */
  const path = (xs, ys) => {
    const n = xs.length, h = [], d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
    for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); }
    return (x) => {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      let i = 0;
      while (x > xs[i + 1]) i++;
      const t = (x - xs[i]) / h[i], t2 = t * t, t3 = t2 * t;
      return ys[i] * (2 * t3 - 3 * t2 + 1) + h[i] * m[i] * (t3 - 2 * t2 + t) + ys[i + 1] * (3 * t2 - 2 * t3) + h[i] * m[i + 1] * (t3 - t2);
    };
  };

  // Each still is a grid of cells pushed out to their distance. "near" is 1/distance, so endlessly far is simply 0,
  // and it changes evenly across a flat surface, which keeps walls and tabletops exact.
  const SHAPE = `#version 300 es
    precision highp float; precision highp int;
    uniform highp sampler2D shape; uniform float most; uniform int coarse, lead;
    uniform vec4 region;                  // the part of the whole still this covers
    uniform vec3 still, eye;              // where each camera is: along the room, up, and how far it looks down
    uniform vec2 stillView, eyeView;      // half of what each sees, across and up, at one metre
    out vec2 at; out float sure; flat out float torn;
    void main() {
      ivec2 size = textureSize(shape, 0), g = ivec2(gl_VertexID >> 1, gl_InstanceID + (gl_VertexID & 1)) * coarse;
      vec4 t = texelFetch(shape, g, 0) * 255.0 + .5;
      float near = (floor(t.r) * 256.0 + floor(t.g)) / 65535.0 * most;
      sure = mod(floor(t.b), 128.0) / 127.0;
      ivec2 cell = ivec2(max(0, (gl_VertexID >> 1) - lead), gl_InstanceID) * coarse;      // one corner of a triangle speaks for its cell: the first, or (lead 1) the last
      torn = 0.0;
      for (int y = 0; y < coarse; y++) for (int x = 0; x < coarse; x++) torn = max(torn, step(.501, texelFetch(shape, min(cell + ivec2(x, y), size - 1), 0).b));
      at = mix(region.xy, region.zw, vec2(g) / vec2(size - 1));
      vec2 n = vec2(at.x * 2.0 - 1.0, 1.0 - at.y * 2.0) * stillView;
      float s = sin(still.z), c = cos(still.z);
      vec3 v = vec3(n.x, c + n.y * s, n.y * c - s) + near * vec3(0.0, still.xy - eye.xy);      // the direction it was seen in, from where the camera is now
      s = sin(eye.z); c = cos(eye.z);
      float w = v.y * c - v.z * s;
      gl_Position = vec4(v.x / eyeView.x, (v.y * s + v.z * c) / eyeView.y, w * .9999 - .08 * near, w);
    }`;
  // The shade that keeps the words and the menu readable: the left side, the foot and the top of the screen. It is the same
  // as the one in site.css, which covers the plain picture. Drawn here it is nearly free; as layers over the canvas, the
  // browser had to blend the whole screen twice for every frame, and that alone dropped some.
  const SHADE = `
    uniform vec3 screen; uniform float shade;          // width, height and ten rems, in pixels; how much of it
    vec3 shaded(vec3 c, float a) {
      vec2 p = vec2(gl_FragCoord.x, screen.y - gl_FragCoord.y), q = p / screen.xy;
      float t = p.y / screen.z;
      float side = .55 * clamp(1.0 - length((q - vec2(.12, .34)) / vec2(.85, .90)) / .68, 0.0, 1.0);
      float foot = .58 * clamp(1.0 - (1.0 - q.y) / .26, 0.0, 1.0);
      float top = t < .38 ? mix(.86, .62, t / .38) : t < .74 ? mix(.62, .18, (t - .38) / .36) : .18 * clamp((1.0 - t) / .26, 0.0, 1.0);
      vec3 ink = vec3(8.0, 13.0, 11.0) / 255.0 * a;
      c = mix(c, ink, side * shade); c = mix(c, ink, foot * shade);
      return mix(c, ink, top * shade);
    }`;
  const ROOM = `#version 300 es
    precision highp float; in vec2 at; in float sure; flat in float torn;
    uniform sampler2D picture, other; uniform vec4 cut; uniform float away, spare; out vec4 o;
    void main() {
      if (spare > .5 && texelFetch(other, ivec2(gl_FragCoord.xy), 0).a > .98) discard;              // the other still is sure here, and has it to itself
      vec2 uv = (at - cut.xy) / (cut.zw - cut.xy);
      if (uv.x < 0.0 || uv.x > 1.0) discard;
      vec2 e = smoothstep(vec2(0.0), vec2(.07, .09), min(at, 1.0 - at));                       // trust its borders less
      o = vec4(texture(picture, uv).rgb, max(.004, mix(1.0, (1.0 - torn) * sure * e.x * e.y, away)));
    }`;
  const CHAIR = `#version 300 es
    precision highp float; in vec2 at; in float sure; flat in float torn;
    uniform sampler2D picture; uniform vec4 cut; uniform float fade; out vec4 o;${SHADE}
    void main() { o = texture(picture, (at - cut.xy) / (cut.zw - cut.xy)) * fade * smoothstep(1.0, .975, at.y); o.rgb = shaded(o.rgb, o.a); }`;
  const FULL = `#version 300 es
    void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`;
  const BLEND = `#version 300 es
    precision highp float; uniform sampler2D a, b; uniform highp sampler2D da, db; uniform float t, dim, held; uniform vec4 page; out vec4 o;${SHADE}
    void main() {
      ivec2 p = ivec2(gl_FragCoord.xy);
      vec4 A = texelFetch(a, p, 0), B = texelFetch(b, p, 0);
      float na = max(1e-5, .99995 - texelFetch(da, p, 0).r), nb = max(1e-5, .99995 - texelFetch(db, p, 0).r);
      float wa = A.a * (1.0 - t + .15 * (1.0 - B.a)), wb = B.a * (t + .15 * (1.0 - A.a));
      wa *= 1.0 - smoothstep(1.05, 1.15, nb / na) * smoothstep(.5, .9, B.a) * smoothstep(0.0, .12, t);          // what is clearly nearer hides the rest
      wb *= 1.0 - smoothstep(1.05, 1.15, na / nb) * smoothstep(.5, .9, A.a) * smoothstep(0.0, .12, 1.0 - t);
      vec3 c = wa + wb > 0.0 ? (A.rgb * wa + B.rgb * wb) / (wa + wb) : vec3(.07, .05, .035);
      float grain = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005837)))) - .5;          // half a shade of 256: keeps gradients smooth through the blend
      // At night the desk is lamp-lit, not daylit (W16): the room dims by dim, the paper by a little over half of it,
      // so the words on it keep their contrast. page is the paper's rectangle, as shares of the screen from the top left.
      vec2 q = vec2(gl_FragCoord.x, screen.y - gl_FragCoord.y) / screen.xy;
      float on = smoothstep(page.x - .03, page.x + .03, q.x) * (1.0 - smoothstep(page.z - .03, page.z + .03, q.x))
               * smoothstep(page.y - .03, page.y + .03, q.y) * (1.0 - smoothstep(page.w - .03, page.w + .03, q.y)) * held;      // only once the camera is over it
      o = vec4((shaded(c, 1.0) + grain / 255.0) * (1.0 - dim * mix(1.0, .55, on)), 1.0);
    }`;

  function makeRoom(canvas) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!gl) return null;
    const program = (vertex, fragment) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) { const s = gl.createShader(type); gl.shaderSource(s, src.trim()); gl.compileShader(s); gl.attachShader(p, s); }
      gl.linkProgram(p);
      const at = {};
      return { p, ok: () => gl.getProgramParameter(p, gl.LINK_STATUS), u: (n) => (at[n] ??= gl.getUniformLocation(p, n)) };
    };
    const still = program(SHAPE, ROOM), chair = program(SHAPE, CHAIR), blend = program(FULL, BLEND);
    if (![still, chair, blend].every((p) => p.ok())) return null;
    gl.bindVertexArray(gl.createVertexArray());                              // every corner is worked out on the card
    const first = gl.getExtension("WEBGL_provoking_vertex");                 // let the first corner speak, as Windows graphics prefer; otherwise the browser adds a slow step
    if (first) first.provokingVertexWEBGL(first.FIRST_VERTEX_CONVENTION_WEBGL);
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");         // keeps the tabletop crisp at a low angle
    const texture = (min, mag, fill) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, mag]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      fill();
      return t;
    };
    // Somewhere to draw the two stills and their blend: full size for when the camera rests, and smaller for while it moves.
    // Each has exactly the pixels it needs, because the card wipes a whole buffer even when only a corner of it is used.
    const buffers = (w, h) => ({ w, h, layers: [0, 1, 2].map((n) => {
      const l = { frame: gl.createFramebuffer() };
      l.colour = texture(gl.NEAREST, gl.NEAREST, () => gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h));
      if (n < 2) l.depth = texture(gl.NEAREST, gl.NEAREST, () => gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT16, w, h));
      gl.bindFramebuffer(gl.FRAMEBUFFER, l.frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, l.colour, 0);
      if (n < 2) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, l.depth, 0);
      return l;
    }) });
    const drop = (set) => { for (const l of set?.layers ?? []) { gl.deleteTexture(l.colour); gl.deleteTexture(l.depth ?? null); gl.deleteFramebuffer(l.frame); } };
    let W = 1, H = 1, full, quick;
    const fill = (bmp) => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
    const look = (prog, part, key, eye, coarse) => {
      gl.useProgram(prog.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, part.picture); gl.uniform1i(prog.u("picture"), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, part.shape.tex); gl.uniform1i(prog.u("shape"), 1);
      gl.uniform1i(prog.u("coarse"), coarse); gl.uniform1i(prog.u("lead"), first ? 0 : 1); gl.uniform1f(prog.u("most"), part.shape.most);
      gl.uniform4f(prog.u("region"), ...part.shape.crop); gl.uniform4f(prog.u("cut"), ...part.cut);
      const x = 18 / key.cam[3], wide = 18 / eye[3], a = W / H;               // 36 mm film; the view covers the screen, cropped like object-fit: cover
      gl.uniform3f(prog.u("still"), key.cam[0], key.cam[1], key.cam[2] * rad); gl.uniform2f(prog.u("stillView"), x, x / WIDE);
      gl.uniform3f(prog.u("eye"), eye[0], eye[1], eye[2] * rad);
      gl.uniform2f(prog.u("eyeView"), ...(a > WIDE ? [wide, wide / a] : [(wide * a) / WIDE, wide / WIDE]));
      return () => gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (Math.floor((part.shape.grid[0] - 1) / coarse) + 1) * 2, Math.floor((part.shape.grid[1] - 1) / coarse));
    };
    return {
      max: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      resize(w, h) {
        W = w; H = h;
        drop(full); drop(quick);
        full = quick = null;
      },
      /** A still, with its smaller levels built on the card. A patch can be laid over part of it first. */
      picture: (bmp, patch) => texture(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, () => {
        fill(bmp);
        if (patch) gl.texSubImage2D(gl.TEXTURE_2D, 0, patch.x, patch.y, gl.RGBA, gl.UNSIGNED_BYTE, patch.bmp);
        gl.generateMipmap(gl.TEXTURE_2D);
        if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      }),
      shape: (bmp) => texture(gl.NEAREST, gl.NEAREST, () => fill(bmp)),
      free: (t) => gl.deleteTexture(t),
      /** One frame: up to two stills from where the camera is, blended, then your chair in front. coarse: 2 for half the cells. most: the pixels it may use. shade: how much, and ten rems in canvas pixels. */
      draw(eye, a, b, t, chairs, coarse, most, [shade, tall], [dim, page, held] = [0, [0, 0, 0, 0], 0]) {
        const k = Math.min(1, Math.sqrt(most / (W * H))), w = Math.round(W * k), h = Math.round(H * k);
        if (k === 1) full ??= buffers(W, H);
        else if (quick?.w !== w || quick.h !== h) { drop(quick); quick = buffers(w, h); }
        const { layers } = k === 1 ? full : quick;
        gl.viewport(0, 0, w, h);
        gl.disable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.clearColor(0, 0, 0, 0);
        const order = t >= 1 ? [1, 0] : [0, 1];                                // the one that counts goes first
        order.forEach((i, n) => {
          const s = [a, b][i];
          gl.bindFramebuffer(gl.FRAMEBUFFER, layers[i].frame);
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          if (!s) return;
          const go = look(still, s.part, s.key, eye, coarse);
          gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, n ? layers[order[0]].colour : null); gl.uniform1i(still.u("other"), 2);
          gl.uniform1f(still.u("spare"), n && (t <= 0 || t >= 1) ? 1 : 0);
          gl.uniform1f(still.u("away"), s.away);
          go();
        });
        gl.bindFramebuffer(gl.FRAMEBUFFER, k < 1 ? layers[2].frame : null);
        gl.disable(gl.DEPTH_TEST);
        gl.useProgram(blend.p);
        [[layers[0].colour, "a"], [layers[1].colour, "b"], [layers[0].depth, "da"], [layers[1].depth, "db"]].forEach(([tex, name], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(blend.u(name), i); });
        gl.uniform1f(blend.u("t"), t);
        for (const prog of [blend, chair]) { gl.useProgram(prog.p); gl.uniform3f(prog.u("screen"), w, h, tall * k); gl.uniform1f(prog.u("shade"), shade); }
        gl.useProgram(blend.p);
        gl.uniform1f(blend.u("dim"), dim);
        gl.uniform4f(blend.u("page"), ...page);
        gl.uniform1f(blend.u("held"), held);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        for (const c of chairs.filter((c) => c.fade > 0)) { const go = look(chair, c.part, c.key, eye, coarse); gl.uniform1f(chair.u("fade"), c.fade); go(); }
        if (k < 1) {
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, layers[2].frame);
          gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
          gl.blitFramebuffer(0, 0, w, h, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.LINEAR);
        }
      },
    };
  }

  /** Starts the walk. Returns a function that gets a theme's pictures ready, or null where it can't run. */
  window.startWalk = (walk, { isDark, onSheet }) => {
    const canvas = walk.querySelector("[data-room]"), R = "createImageBitmap" in window && makeRoom(canvas);
    if (!R) return null;
    walk.classList.add("live", "settling", "no-paper");
    const { stills: K, chairs: C, sheet: paper } = JSON.parse(walk.dataset.shots), sheet = walk.querySelector(".sheet");
    const lines = [...walk.querySelectorAll("[data-at]")].map((el) => ({ el, at: el.dataset.at.split(" ").map(Number), on: null }));
    const beats = [...walk.querySelectorAll("[data-beat]")].map((el) => ({ el, at: +el.dataset.beat, on: null }));
    const small = matchMedia("(max-width: 44rem)").matches, store = { light: {}, dark: {} }, wanted = {}, shapes = {};
    const when = K.map((k) => k.at), way = [0, 1, 2].map((i) => path(when, K.map((k) => k.cam[i]))).concat(path(when, K.map((k) => k.view)));
    for (const c of C) { c.at = 0; while (c.at < 1 && way[0](c.at) < c.cam[0] - .001) c.at += .0005; }      // how far into the scroll we pass the point it was taken from
    const gone = K[2].at + .01;                                               // by here your chair has passed under you
    let W = 0, H = 0, p = 0, drawnAt = -1, dirty = true, visible = true, looping = false, down = null, lastScroll = 0;
    const theme = () => (isDark() ? "dark" : "light");
    addEventListener("scroll", () => { lastScroll = performance.now(); }, { passive: true });
    const pause = () => new Promise((done) => { const check = () => (performance.now() - lastScroll > 180 ? done() : setTimeout(check, 60)); check(); });
    const leg = () => { let i = K.length - 2; while (i > 0 && p < K[i].at) i--; return i; };      // which two viewpoints we are between

    const get = (url) => fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`${r.status} ${url}`))));
    const shape = (name, s) => (shapes[name] ??= get(`/assets/room/${name}-shape.webp`).then((b) => createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" }))
      .then((bmp) => ({ tex: R.shape(bmp), most: s.most, grid: s.grid, crop: s.crop ?? [0, 0, 1, 1] })));
    /** The smallest size that stays sharp where this still is used: never under 4K, except on phones. On an upright screen, only its middle. */
    const size = (k) => {
      const across = Math.max(W, H * WIDE) * k.deep, list = k.widths.filter((w) => w <= R.max && (!small || w <= 2560));
      const w = list.find((v) => v >= Math.max(across, 3840)) ?? list.at(-1), a = W / H;
      const half = a < 1 ? Math.min(.5, .5 * ((a / WIDE) * (k.cam[3] / k.view) * 1.3 + .08)) : .5, x = Math.floor(((.5 - half) * w) / 16) * 16;
      return { w, h: Math.round(w / WIDE), x, cut: [x / w, 0, 1 - x / w, 1] };
    };
    const load = (t, k) => {
      const s = size(k), id = `${t}/${k.n}`, had = wanted[id];
      if (had && had.w >= s.w && had.x <= s.x) return had.job;
      const job = (async () => {
        if (had) await had.job;
        const [body, solid, patch] = await Promise.all([
          get(`/assets/room/${k.n}-${t}-${s.w}.webp`).then((b) => createImageBitmap(b, s.x, 0, s.w - 2 * s.x, s.h)),
          shape(k.n, k),
          k.patch && get(`/assets/room/${k.n}-patch-${t}.webp`).then((b) => createImageBitmap(b, { resizeWidth: Math.round((k.patch[2] - k.patch[0]) * s.w), resizeHeight: Math.round((k.patch[3] - k.patch[1]) * s.h), resizeQuality: "high" })),
        ]);
        if (store[t][k.n] || !needed().includes(k)) await pause();            // sending it to the card waits for a pause in the scrolling, unless it is needed now
        const old = store[t][k.n], part = { picture: R.picture(body, patch && { bmp: patch, x: Math.round(k.patch[0] * s.w) - s.x, y: Math.round(k.patch[1] * s.h) }), cut: s.cut, shape: solid };
        for (const b of [body, patch]) b?.close();                             // the card has them now
        store[t][k.n] = part;
        lastLoad = performance.now();
        if (old) R.free(old.picture);
        if (k === K.at(-1)) walk.classList.remove("no-paper");
        dirty = true;
        kick();
      })().catch(() => {});
      wanted[id] = { w: s.w, x: s.x, job };
      return job;
    };
    /** Your chair, from each of its four points. The stills are of a room without it, so nothing near the door is drawn before this has come. */
    const loadChairs = (t) => (wanted[`${t}/chairs`] ??= { job: Promise.all(C.map(async (c) => {
      const [bmp, solid] = await Promise.all([get(`/assets/room/${c.n}-mine-${t}.webp`).then((b) => createImageBitmap(b, { premultiplyAlpha: "premultiply" })), shape(`${c.n}-mine`, c)]);
      const picture = R.picture(bmp);
      bmp.close();
      return { picture, cut: c.crop, shape: solid };
    })).then((all) => { store[t].chairs = all; dirty = true; kick(); }).catch(() => {}) }).job;
    const needed = () => { const i = leg(); return p >= K.at(-1).at ? [K.at(-1)] : [K[i], K[i + 1]]; };
    const loadAll = (t) => { loadChairs(t); return [...new Set([...needed(), ...K])].reduce((before, k) => before.then(() => load(t, k)), Promise.resolve()); };

    // The moment the camera settles, the room is drawn at the screen's full resolution (up to 2x). While you move it uses at
    // most two million pixels and half the cells: nobody can see the difference in motion, and it more than halves the work.
    // A computer that still can't keep 60 frames a second gets fewer. Text is never on the canvas, so it always stays sharp.
    const scale = Math.min(devicePixelRatio || 1, 2), tenRems = 10 * parseFloat(getComputedStyle(document.documentElement).fontSize);
    let budget = 1.9e6, slow = 0, timed = 0, lastT = 0, lastLoad = 0, calm = 0, wasFine = false, page = [0, 0, 0, 0];
    const NIGHT = .45;                                                        // how much the room dims at the desk, at night (W16)
    const fit = () => {
      const box = walk.querySelector(".walk-pin").getBoundingClientRect();
      W = canvas.width = Math.round(box.width * scale);
      H = canvas.height = Math.round(box.height * scale);
      R.resize(W, H);
      // The text sits exactly on the paper in the last still; the paper's edges were measured from the picture.
      const iw = Math.max(box.width, box.height * WIDE), ih = iw / WIDE, x = (box.width - iw) / 2, y = (box.height - ih) / 2;
      const l = Math.max(0, x + iw * paper[0]), t = Math.max(0, y + ih * paper[1]), r = Math.min(box.width, x + iw * paper[2]), u = Math.min(box.height, y + ih * paper[3]);
      sheet.style.cssText = `left:${l}px;top:${t}px;width:${r - l}px;height:${u - t}px`;
      page = [l / box.width, t / box.height, r / box.width, u / box.height];
      dirty = true;
    };
    const draw = (fine) => {
      const S = store[theme()], eye = way.map((f) => f(p)), i = leg(), s = clamp((p - K[i].at) / (K[i + 1].at - K[i].at));
      const one = (j, away) => S[K[j].n] && { part: S[K[j].n], key: K[j], away };
      let a = one(i, smooth(0, .12, s)), b = one(i + 1, smooth(0, .12, 1 - s));
      if (!a && !b) { let j = i; while (j >= 0 && !S[K[j].n]) j--; a = j >= 0 && one(j, 1); }        // not here yet: carry on from the last one that is
      if ((!a && !b) || (p < gone && !S.chairs)) return;
      const chairs = [];
      if (p < gone) {
        let j = C.length - 1;
        while (j > 0 && p < C[j].at) j--;
        chairs.push({ part: S.chairs[j], key: C[j], fade: 1 });                // whole, down to its feet, which the next one cuts off
        if (C[j + 1]) chairs.push({ part: S.chairs[j + 1], key: C[j + 1], fade: smooth(.3, .75, (p - C[j].at) / (C[j + 1].at - C[j].at)) });
      }
      const night = theme() === "dark" ? NIGHT * smooth(K.at(-3).at, K.at(-2).at, p) : 0;      // from your seat to the turn towards the desk
      R.draw(eye, a, b, !b ? 0 : !a ? 1 : smooth(.12, .72, s), chairs, fine ? 1 : 2, fine ? Infinity : budget, [1 - smooth(.56, .66, p), tenRems * scale], [night, page, smooth(K.at(-2).at, K.at(-1).at, p)]);
      if (!canvas.classList.contains("ready")) { canvas.classList.add("ready"); setTimeout(() => canvas.classList.add("done"), 500); }
    };
    const speak = () => {                                                     // the lines and the sheet follow the scroll on their own
      for (const L of lines) { const on = p >= L.at[0] && p < L.at[1]; if (on !== L.on) { L.on = on; L.el.classList.toggle("is-on", on); } }
      for (const b of beats) { const on = p >= b.at; if (on !== b.on) { b.on = on; b.el.classList.toggle("on", on); } }
      const d = p > .6;
      if (d !== down) { down = d; walk.classList.toggle("on-sheet", d); onSheet(d); }
    };
    const progress = () => { const r = walk.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
    const frame = () => {
      const was = p, travel = walk.offsetHeight - innerHeight, last = K.at(-1).at;
      p = progress();
      const step = Math.abs(p - was) * travel, moved = Math.abs(Math.min(p, last) - drawnAt) * travel;      // pixels since the last frame, and since the last picture
      calm = step < .5 ? calm + 1 : 0;
      const fine = calm > 2;
      if (p !== was || dirty) speak();
      if (dirty || (fine ? moved >= .75 || (step === 0 && (!wasFine || moved > 0)) : moved > 0)) {       // over the paper the camera rests, and nothing is redrawn
        draw(fine);
        drawnAt = Math.min(p, last); dirty = false; wasFine = fine;
        const now = performance.now();
        if (!fine && lastT && now - lastT < 100 && now - lastLoad > 500) { timed++; if (now - lastT > 24) slow++; }
        lastT = fine ? 0 : now;
        if (timed >= 24) { if (slow > 1 && budget > .8e6) budget *= .7; timed = slow = 0; }
      } else lastT = 0;
      if (visible) requestAnimationFrame(frame); else looping = false;
    };
    const kick = () => { if (!looping && visible) { looping = true; requestAnimationFrame(frame); } };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(walk);
    addEventListener("resize", () => { fit(); loadAll(theme()); kick(); });
    addEventListener("themechange", () => {
      const t = theme(), old = t === "dark" ? "light" : "dark";
      loadAll(t);
      setTimeout(() => {
        if (theme() === old) return;                                          // switched back meanwhile
        for (const s of [...K.map((k) => store[old][k.n]), ...(store[old].chairs ?? [])]) if (s) R.free(s.picture);
        for (const id in wanted) if (id.startsWith(old)) delete wanted[id];
        store[old] = {};
      }, 2500);
      dirty = true;
      kick();
    });
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); canvas.classList.remove("ready", "done"); });      // the still underneath shows again
    fit(); p = progress(); speak();
    requestAnimationFrame(() => requestAnimationFrame(() => walk.classList.remove("settling")));      // no fade on the first paint
    loadAll(theme());
    kick();
    return (t) => (visible ? [loadChairs(t), ...needed().map((k) => load(t, k))] : []);
  };
})();
