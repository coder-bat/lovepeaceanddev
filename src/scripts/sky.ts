// The living backdrop: the sky over the ocean off Nobbys at any time of day, drawn in one fragment shader.
// One full-screen triangle, low internal resolution, about 30 frames a second, paused whenever no "sky window" is on
// screen or the tab is hidden. Resolution steps down by itself on devices that cannot keep up, and a lost GL context is rebuilt.

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uSun;uniform float uDim;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.02+vec2(17.1,9.2);a*=.5;}return s;}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;
  vec2 p=vec2((uv.x-.5)*asp,uv.y);
  float t=uTime;
  float hz=.36+(uMouse.y-.5)*.015;
  float sx=min(.24*asp,.5)+(uMouse.x-.5)*.035;
  vec2 sun=vec2(sx,hz+uSun);
  float day=smoothstep(-.1,.34,uSun);
  float dayB=smoothstep(.12,.42,uSun);
  float night=smoothstep(.0,-.17,uSun);
  float ds=length(p-sun);
  vec3 top=mix(vec3(.03,.028,.055),vec3(.09,.07,.2),day);
  vec3 mid=mix(vec3(.16,.05,.17),vec3(.42,.14,.36),day);
  vec3 low=mix(vec3(.75,.16,.3),vec3(1.,.3,.42),day);
  vec3 hor=mix(vec3(.9,.36,.08),vec3(1.,.56,.16),day);
  top=mix(top,vec3(.04,.14,.4),dayB);mid=mix(mid,vec3(.1,.33,.66),dayB);
  low=mix(low,vec3(.4,.64,.86),dayB);hor=mix(hor,vec3(.84,.86,.8),dayB);
  top=mix(top,vec3(.012,.016,.045),night);mid=mix(mid,vec3(.025,.035,.1),night);
  low=mix(low,vec3(.05,.065,.16),night);hor=mix(hor,vec3(.09,.1,.2),night);
  vec3 gold=mix(vec3(1.,.82,.54),vec3(1.,.97,.9),dayB);
  vec3 col;
  if(p.y>=hz){
    float h=(p.y-hz)/(1.-hz);
    col=mix(hor,low,smoothstep(0.,.16,h));
    col=mix(col,mid,smoothstep(.08,.48,h));
    col=mix(col,top,smoothstep(.34,1.,h));
    // stars fade as the sun climbs
    vec2 g=floor(gl_FragCoord.xy);
    float st=step(mix(.9988,.9965,night),hash(g))*smoothstep(mix(.45,.08,night),1.,h)*(1.-day)*(.4+.35*sin(t*2.+hash(g)*40.));
    col+=st;
    // crescent moon
    vec2 mp=vec2(sx+.05,hz+.46);float dm=length(p-mp);
    float moon=smoothstep(.036,.033,dm)*smoothstep(.03,.034,length(p-mp-vec2(.014,.008)));
    col+=vec3(.9,.93,1.)*(moon+exp(-dm*10.)*.16)*night;
    // sun glow, rays, disc
    col+=(gold*exp(-ds*5.5)*.85+hor*exp(-ds*2.)*.4)*(1.-night)*(1.-dayB*.45);
    float a=atan(p.y-sun.y,p.x-sun.x);
    col+=gold*noise(vec2(a*7.,t*.06))*exp(-ds*2.6)*.16*(1.-night);
    float disc=smoothstep(.089,.085,ds);
    col=mix(col,mix(vec3(1.,.97,.9),vec3(1.,.84,.6),smoothstep(0.,.09,ds)),disc);
    // clouds lit from below
    float c=fbm(vec2(p.x*1.5+t*.012,h*7.-t*.004));
    c=smoothstep(.48,.82,c)*smoothstep(0.,.12,h)*(1.-smoothstep(.55,.95,h));
    vec3 cc=mix(vec3(.11,.04,.13),mix(low,gold,.55),exp(-ds*1.8));
    cc=mix(cc,vec3(.93,.95,1.),dayB)*(1.-night*.75);
    col=mix(col,cc,c*.62*(1.-disc));
    // anamorphic streak
    col+=vec3(.22,.88,.77)*exp(-abs(p.y-sun.y)*46.)*exp(-abs(p.x-sun.x)*1.4)*.16*day*(1.-dayB);
  }else{
    float z=(hz-p.y)/hz;
    float wx=p.x/(z+.06);
    float n=fbm(vec2(wx*1.4,7./(z+.09)+t*.32));
    vec3 deep=mix(vec3(.02,.045,.075),vec3(.02,.17,.33),dayB);
    col=mix(mix(hor,low,.35)*.5,deep,smoothstep(0.,.55,z));
    float vis=smoothstep(-.1,.02,uSun);
    float w=.035+z*.26;
    float dx=(p.x-sun.x)/w;
    float streak=exp(-dx*dx)*(.3+.7*smoothstep(.34,.72,n))*(1.-z*.55)*vis;
    col+=mix(gold,hor,z)*streak*.95;
    col+=gold*pow(n,7.)*exp(-dx*dx*.3)*1.6*vis*(1.-z);
    col+=vec3(.22,.88,.77)*.045*n*z;
    col+=low*.06*smoothstep(.55,.8,n)*(1.-z);
  }
  col+=hor*exp(-abs(p.y-hz)*70.)*.28;
  // Nobbys headland + lighthouse, far right
  float hx=min(.43*asp,.5*asp-.07);
  float hill=hz+.03*exp(-pow((p.x-hx)/.075,2.))+.004*step(hx-.42,p.x);
  float px=1.5/uRes.y;
  float land=smoothstep(hill+px,hill-px,p.y)*step(hz-.002,p.y)*smoothstep(hx-.42-px,hx-.42+px,p.x);
  float tower=smoothstep(.0035+px,.0035-px,abs(p.x-hx))*step(p.y,hz+.062)*step(hz,p.y);
  float cap=smoothstep(.006+px,.006-px,abs(p.x-hx))*smoothstep(.004+px,.004-px,abs(p.y-(hz+.064)));
  col=mix(col,mix(vec3(.03,.02,.04),vec3(.07,.11,.1),dayB),max(land,max(tower,cap)));
  float flash=pow(max(0.,sin(t*.9)),24.);
  float dl=length(p-vec2(hx,hz+.064));
  col+=vec3(1.,.96,.85)*(exp(-dl*120.)*.7+exp(-dl*22.)*.25)*flash*(.35+night);
  col+=vec3(1.,.95,.8)*exp(-abs(p.y-(hz+.064))*120.)*exp(-abs(p.x-hx)*2.6)*pow(max(0.,sin(t*.9)),5.)*night*.4;
  // lens
  col*=1.-.42*dot(uv-.5,uv-.5)*1.6;
  col+=(hash(gl_FragCoord.xy+fract(t)*91.7)-.5)*.03;
  gl_FragColor=vec4(col*uDim,1.);
}`;

export type Sky = { setSun(v: number): void; setDim(v: number): void; setActive(on: boolean): void };

export function createSky(canvas: HTMLCanvasElement, reduced: boolean, onFail?: () => void): Sky | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  let uRes: WebGLUniformLocation | null, uTime: WebGLUniformLocation | null, uMouse: WebGLUniformLocation | null,
    uSun: WebGLUniformLocation | null, uDim: WebGLUniformLocation | null;
  // (Re)build everything that lives inside the GL context. Compiling the shader is the slow part, so where the
  // browser can do it off the main thread (KHR_parallel_shader_compile) we poll for it instead of blocking on it.
  let ready = false;
  const build = (done: (ok: boolean) => void) => {
    ready = false;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    const finish = () => {
      if (gl.isContextLost()) return;
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { done(false); return; }
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const U = (n: string) => gl.getUniformLocation(prog, n);
      uRes = U('uRes'); uTime = U('uTime'); uMouse = U('uMouse'); uSun = U('uSun'); uDim = U('uDim');
      gl.viewport(0, 0, canvas.width, canvas.height);
      ready = true;
      done(true);
    };
    const par = gl.getExtension('KHR_parallel_shader_compile');
    if (!par) { finish(); return; }
    const poll = () => {
      if (gl.isContextLost()) return;
      if (gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) finish(); else setTimeout(poll, 30);
    };
    poll();
  };

  let sun = 0.03, sunT = 0.03, dim = 1, dimT = 1;
  let mx = 0.5, my = 0.5, mxT = 0.5, myT = 0.5;
  let active = true, visible = !document.hidden, lost = false, raf = 0, last = 0;
  const t0 = performance.now();

  // pixel budget: smaller on phones and low-end machines, and it steps down again if frames run late
  const nav = navigator as Navigator & { deviceMemory?: number };
  const weak = (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 4;
  let budget = weak ? 0.6e6 : 1.1e6;
  let slow = 0, lastTick = 0;

  const resize = () => {
    const scale = Math.min(1, Math.sqrt(budget / (innerWidth * innerHeight)));
    const w = Math.max(2, Math.round(innerWidth * scale));
    const h = Math.max(2, Math.round(innerHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };
  const draw = (now: number) => {
    if (lost || !ready) return;
    sun += (sunT - sun) * 0.06;
    dim += (dimT - dim) * 0.08;
    mx += (mxT - mx) * 0.05;
    my += (myT - my) * 0.05;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, reduced ? 8 : (now - t0) / 1000);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uSun, sun);
    gl.uniform1f(uDim, dim);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const still = () => { sun = sunT; dim = dimT; draw(0); };
  const loop = (now: number) => {
    raf = 0;
    if (!active || !visible || lost) { lastTick = 0; return; }
    // frames arriving late several times in a row: render fewer pixels (down to about a quarter)
    if (lastTick) {
      slow = now - lastTick > 50 ? slow + 1 : Math.max(0, slow - 0.25);
      if (slow > 12 && budget > 0.28e6) { budget *= 0.7; slow = 0; resize(); }
    }
    lastTick = now;
    if (now - last > 30) {
      last = now;
      draw(now);
    }
    if (!reduced) raf = requestAnimationFrame(loop);
  };
  const kick = () => {
    if (!raf && active && visible && !lost && ready) raf = requestAnimationFrame(loop);
  };
  // the CSS gradient stays on the canvas until the first real frame is drawn
  const show = (ok: boolean) => {
    if (!ok) { onFail?.(); return; }
    lost = false;
    resize();
    if (reduced) still(); else draw(performance.now());
    canvas.style.background = 'none';
    kick();
  };
  build(show);
  let rz = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(rz);
    rz = requestAnimationFrame(() => { resize(); if (reduced) still(); else kick(); });
  });
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; lastTick = 0; kick(); });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; canvas.style.background = ''; });
  canvas.addEventListener('webglcontextrestored', () => build(show));
  if (!reduced)
    addEventListener('pointermove', (e) => { mxT = e.clientX / innerWidth; myT = 1 - e.clientY / innerHeight; }, { passive: true });
  return {
    setSun(v) { if (v === sunT) return; sunT = v; if (reduced) still(); },
    setDim(v) { if (v === dimT) return; dimT = v; if (reduced) still(); },
    setActive(on) { active = on; lastTick = 0; kick(); },
  };
}
