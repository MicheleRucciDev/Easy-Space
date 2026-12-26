/* Il nastro dei prodotti: tessere 3D che scorrono sempre (WebGL2, nessuna libreria).
   I prodotti si leggono dall'elenco #nastro-lista in index.html:
   ogni <li data-facce="a.webp b.webp"> aggiunge le sue tessere al giro. */
(() => {
  const root = document.getElementById('prodotti'), cv = root.querySelector('canvas');
  const items = [...root.querySelectorAll('#nastro-lista li')], btn = root.querySelector('.pausa');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = cv.getContext('webgl2', { antialias: true, alpha: false });
  const flat = () => {
    root.classList.add('piatto');
    items.forEach(li => {
      const d = document.createElement('div'); d.className = 'facce';
      li.dataset.facce.split(' ').forEach(s => { const i = new Image(); i.src = s; i.alt = ''; i.loading = 'lazy'; d.append(i); });
      li.prepend(d);
    });
  };
  if (!gl) return flat();

  const W = 1, H = 2.05, T = .17, B = .035;            // la tessera
  const slabs = [];
  items.forEach((li, k) => li.dataset.facce.split(' ').forEach((src, j) => slabs.push({ src, k, j })));
  const N = slabs.length, first = items.map((_, k) => slabs.findIndex(s => s.k === k));

  // ---- forma: parallelepipedo con spigoli smussati
  const P = [], Q = [], I = [];
  {
    const S = 4, hx = W / 2 - B, hy = H / 2 - B, hz = T / 2 - B, nl = 2 * (S + 1), nn = 4 * (S + 1);
    for (let j = 0; j < nl; j++) {
      const s = j <= S ? 0 : 1, a = -Math.PI / 2 + (j - s) * Math.PI / 2 / S;
      for (let i = 0; i <= nn; i++) {
        const ii = i % nn, q = Math.floor(ii / (S + 1)), o = (ii - q) * Math.PI / 2 / S;
        const n = [Math.cos(a) * Math.cos(o), Math.sin(a), Math.cos(a) * Math.sin(o)];
        const sx = q === 0 || q === 3 ? 1 : -1, sz = q < 2 ? 1 : -1, sy = s ? 1 : -1;
        P.push(sx * hx + n[0] * B, sy * hy + H / 2 + n[1] * B, sz * hz + n[2] * B); Q.push(...n);
      }
    }
    const w = nn + 1;
    for (let j = 0; j < nl - 1; j++) for (let i = 0; i < nn; i++) { const a = j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
    for (const s of [0, 1]) {
      const b = P.length / 3;
      for (let q = 0; q < 4; q++) { P.push((q === 0 || q === 3 ? 1 : -1) * hx, s ? H : 0, (q < 2 ? 1 : -1) * hz); Q.push(0, s ? 1 : -1, 0); }
      I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
  }

  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); return p; };

  // lo studio: buio, con un softbox lungo in alto e un bagliore all'orizzonte
  const STUDIO = `
  vec3 studio(vec3 d){
    float v=.012+.05*exp(-pow((d.y-.02)*5.,2.));
    float a=smoothstep(.35,.5,d.y)*(1.-smoothstep(.62,.8,d.y))*(1.-smoothstep(.5,.85,abs(d.x+.1)))*step(0.,d.z);
    float b=smoothstep(.72,.86,-d.x)*(1.-smoothstep(.25,.6,abs(d.y-.15)));
    float c=smoothstep(.78,.9,d.x)*(1.-smoothstep(.25,.6,abs(d.y-.15)));
    return vec3(v+a*1.1+b*1.5+c*.9);
  }`;
  const tile = prog(`#version 300 es
  layout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat4 vp;uniform vec3 pos;uniform vec2 rot;uniform float mir;
  out vec3 wp,wn,lp,ln;
  void main(){lp=p;ln=n;vec3 q=vec3(p.x*rot.x+p.z*rot.y,p.y,-p.x*rot.y+p.z*rot.x)+pos;wn=vec3(n.x*rot.x+n.z*rot.y,n.y,-n.x*rot.y+n.z*rot.x);wp=q;q.y*=mir;gl_Position=vp*vec4(q,1.);}`,
  `#version 300 es
  precision highp float;in vec3 wp,wn,lp,ln;uniform sampler2D tx;uniform vec3 eye;uniform float mir,near,on;out vec4 o;${STUDIO}
  void main(){
    vec3 n=normalize(wn),v=normalize(eye*vec3(1.,mir,1.)-wp);
    vec3 alb=vec3(.035);float face=smoothstep(.6,.95,ln.z);
    vec2 uv=vec2((lp.x+${W / 2 - B / 2})/${W - B},1.-(lp.y-${B / 2})/${H - B});
    float bl=mir<0.?wp.y*3.2:0.;                                   // riflesso: più lontano dal piano, più morbido
    vec3 t=texture(tx,clamp(uv,0.,1.),bl).rgb;t*=t;
    alb=mix(alb,t,face*on);
    float key=.5+.5*max(dot(n,normalize(vec3(-.35,.5,.8))),0.);
    vec3 c=alb*key*mix(.5,1.05,near);
    float fr=.022+.6*pow(1.-max(dot(n,v),0.),4.);
    c+=studio(reflect(-v,n))*fr*(.6+.6*near);
    float a=1.;
    if(mir<0.){a=.34*exp(-wp.y*2.1);}
    c*=mix(.32,1.,smoothstep(-5.5,.4,wp.z));                       // chi è lontano sfuma nel buio
    c=pow(c,vec3(1./2.05));
    o=vec4(c*a,a);
  }`);
  const back = prog(`#version 300 es
  const vec2 q[3]=vec2[](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 u;void main(){u=q[gl_VertexID];gl_Position=vec4(u,.9999,1.);}`,
  `#version 300 es
  precision highp float;in vec2 u;uniform float hor,asp;out vec4 o;
  float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){float y=u.y-hor;float g=y>0.?.15*exp(-y*3.6):.19*exp(y*2.6);g*=exp(-u.x*u.x*1.1)*.9+.18;
    g+=y<0.?.05*exp(-pow((u.y+.55)*3.,2.)-u.x*u.x*3.):0.;float e=smoothstep(1.,.72,abs(u.y));
    o=vec4(vec3(.0196+g*e+(r(gl_FragCoord.xy)-.5)*.007),1.);}`);
  const U = (p, ...n) => Object.fromEntries(n.map(k => [k, gl.getUniformLocation(p, k)]));
  const ut = U(tile, 'vp', 'pos', 'rot', 'mir', 'eye', 'near', 'on', 'tx'), ub = U(back, 'hor', 'asp');

  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  [P, Q].forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const an = gl.getExtension('EXT_texture_filter_anisotropic');

  const load = s => {
    s.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, s.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([20, 20, 20]));
    const i = new Image(); i.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, s.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      s.r = performance.now(); if (!run) draw();
    }; i.src = s.src;
  };

  // ---- camera
  const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
  let vp, eye, hor, tall;
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    cv.width = w * r; cv.height = h * r; const asp = w / h; tall = asp < 1;
    const f = 1 / Math.tan((tall ? 30 : 26) * Math.PI / 360), n = .1, z = 60;
    const L = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0];
    eye = [0, 1.42, tall ? 7.6 : 7.4]; const at = [0, tall ? .92 : .9, 0];
    const d = [at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]], l = Math.hypot(...d), F = d.map(v => v / l), R = [1, 0, 0], u = [0, -F[2], F[1]];
    vp = mul(L, new Float32Array([R[0], u[0], -F[0], 0, R[1], u[1], -F[1], 0, R[2], u[2], -F[2], 0, 0, -(u[1] * eye[1] + u[2] * eye[2]), F[1] * eye[1] + F[2] * eye[2], 1]));
    const c = [0, 0, -40, 1], y = vp[5] * c[1] + vp[9] * c[2] + vp[13], q = vp[7] * c[1] + vp[11] * c[2] + vp[15]; hor = y / q;
  };

  // ---- movimento: avanza sempre, rallenta un poco quando una tessera è di fronte
  let u = 0, v = 0, act = -1, run = false, last = 0, held = false, stop = calm, goal = null;
  const mod = (a, n) => ((a % n) + n) % n;
  const place = d => {                                    // d: distanza in tessere dal centro
    const a = Math.tanh(d * 1.25), e = Math.exp(-d * d * 1.5);
    return { x: d * (tall ? .62 : .74) + a * (tall ? .5 : .66), z: e * .95 - Math.abs(d) * .16, y: 0, r: -a * 1.08 + Math.sin(d * 1.1) * .06, e };
  };
  const draw = () => {
    if (!vp) return;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.useProgram(back); gl.uniform1f(ub.hor, hor); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(tile); gl.bindVertexArray(vao); gl.uniformMatrix4fv(ut.vp, false, vp); gl.uniform3fv(ut.eye, eye);
    const list = [];
    for (let i = 0; i < N; i++) { let d = mod(i - u + N / 2, N) - N / 2; if (Math.abs(d) < 6) list.push([d, slabs[i]]); }
    const now = performance.now();
    for (const mir of [-1, 1]) {
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1f(ut.mir, mir);
      for (const [d, s] of list) {
        const p = place(d), k = s.r ? Math.min(1, (now - s.r) / 500) : 0;
        gl.bindTexture(gl.TEXTURE_2D, s.t); gl.uniform3f(ut.pos, p.x, p.y, p.z); gl.uniform2f(ut.rot, Math.cos(p.r), Math.sin(p.r));
        gl.uniform1f(ut.near, p.e); gl.uniform1f(ut.on, calm ? +!!s.r : k); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0);
      }
    }
    gl.bindVertexArray(null);
    const k = slabs[mod(Math.round(u), N)].k;
    if (k !== act) { act = k; items.forEach((li, i) => { li.classList.toggle('on', i === k); li.querySelector('button').setAttribute('aria-pressed', i === k); }); }
  };
  const step = (t) => {
    if (!run) return; const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (goal !== null) { const d = goal - u; u += d * (1 - Math.exp(-dt * 4)); if (Math.abs(d) < .004) goal = null; }
    else if (!held) {
      const f = u - Math.round(u), base = stop ? 0 : .46 * (1 - .74 * Math.exp(-f * f * 22));
      v *= Math.exp(-dt * 2.2); u += (base + v) * dt;
      if (stop && Math.abs(v) < .05) u -= f * (1 - Math.exp(-dt * 5));
    }
    draw(); requestAnimationFrame(step);
  };
  const play = on => { if (on === run) return; run = on; if (on) { last = performance.now(); requestAnimationFrame(step); } };

  size(); slabs.forEach(load);
  new ResizeObserver(() => { size(); draw(); }).observe(cv);
  new IntersectionObserver(e => play(e[0].isIntersecting), { rootMargin: '10% 0px' }).observe(cv);
  document.addEventListener('visibilitychange', () => { if (document.hidden) play(false); else { const r = cv.getBoundingClientRect(); play(r.bottom > 0 && r.top < innerHeight); } });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); play(false); cv.hidden = true; flat(); });

  // la rotella della pagina dà una piccola spinta, il trascinamento lo guida
  let sy = scrollY; addEventListener('scroll', () => { if (run && !stop) v = Math.max(-1.6, Math.min(1.6, v + (scrollY - sy) * .0012)); sy = scrollY; }, { passive: true });
  let x0 = 0, u0 = 0, xl = 0, tl = 0;
  cv.addEventListener('pointerdown', e => { held = true; goal = null; v = 0; x0 = xl = e.clientX; u0 = u; tl = e.timeStamp; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!held) return; const s = tall ? cv.clientWidth * .5 : cv.clientHeight * .42; u = u0 - (e.clientX - x0) / s; const d = Math.max(1, e.timeStamp - tl); v = v * .6 - (e.clientX - xl) / s / d * 1000 * .4; xl = e.clientX; tl = e.timeStamp; });
  const up = () => { held = false; v = Math.max(-5, Math.min(5, v)); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  const go = k => { const d = mod(first[k] - u + N / 2, N) - N / 2; goal = u + d; if (calm) { u = goal; goal = null; draw(); } };
  items.forEach((li, k) => li.querySelector('button').addEventListener('click', () => go(k)));
  const lab = () => { btn.textContent = stop ? 'Fai scorrere' : 'Ferma'; };
  btn.hidden = false; lab(); btn.addEventListener('click', () => { stop = !stop; v = 0; lab(); });
  window.__nastro = { set: x => { u = x; draw(); }, play };
})();
