// WebGL2 ink engine. The wall, the dried ink and the live stroke are separate textures; one shader lights them together.
const Ink = (() => {
  const NOISE = `
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+17.;a*=.5;}return s;}`;
  const HEAD = '#version 300 es\nprecision highp float;\n', SIZE = 'const vec2 RES=vec2(1920.,1080.);\n';
  const QUAD = HEAD + 'out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}';

  // Wall bake: painted maps plus grain, grime, water stains
  const BAKE = HEAD + SIZE + NOISE + `in vec2 uv;layout(location=0)out vec4 oc;layout(location=1)out vec4 od;uniform sampler2D uC,uD,uM;uniform float grain,gscale,grime,stain,brush;
void main(){vec2 p=uv*RES;vec4 c=texture(uC,uv),d=texture(uD,uv);float on=texture(uM,uv).r;vec3 far=c.rgb;
float n=fbm(p*.11*gscale)*.6+noise(p*.75*gscale)*.4;float big=fbm(p*.0045+3.);float mid=fbm(p*.021+9.);
d.r+=(n-.5)*grain*1.5;
float br=noise(vec2(p.x*.006,p.y*1.1))*.6+noise(vec2(p.x*.02+40.,p.y*.45))*.4;
c.rgb*=1.+(br-.5)*brush*.55;d.g*=1.+(br-.5)*brush*.6;
c.rgb*=1.+(n-.5)*(grain*1.7+.03);
c.rgb*=mix(1.,.52+.75*smoothstep(.2,.75,big*.65+mid*.35),grime);
float st=smoothstep(.52,.85,noise(vec2(p.x*.045,p.y*.0022+5.))*.75+fbm(p*vec2(.12,.008))*.42);
c.rgb*=1.-st*stain*.42;d.g*=1.-st*stain*.5;
oc=vec4(mix(far,c.rgb,on),1);od=vec4(d.rgb,on);}`; // alpha = where the wall is; the rest is scenery and takes no ink

  // Nib stamps into the live stroke buffer (MAX blend)
  const STAMP_V = HEAD + SIZE + `layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec2 e;out vec2 vp,vw,vs;out vec4 vb;flat out vec2 dir;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec2 s=a.zw;q*=s+4.;float c=cos(e.x),n=sin(e.x);vec2 r=mat2(c,n,-n,c)*q;vec2 w=a.xy+r;vp=q;vs=s;vw=w;vb=b;dir=vec2(cos(b.x),sin(b.x));vec2 t=w/RES*2.-1.;gl_Position=vec4(t,0,1);}`;
  const STAMP_F = HEAD + SIZE + NOISE + `in vec2 vp,vw,vs;in vec4 vb;flat in vec2 dir;out vec4 o;uniform sampler2D sd;uniform float solid,bleed,rnd;uniform vec2 ctr;
void main(){float load=vb.y,wet=vb.z;float rr=rnd>.5?vs.x:min(vs.x,vs.y)*.3;vec2 q=abs(vp)-vs+rr;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-rr;
d+=(noise(vw*.22)*.6+noise(vw*.07)*.4-.5)*bleed*5.+(noise(vw*.6)-.5)*(.5+solid*2.4);
float a=1.-smoothstep(-.9,.9,d);
float across=dot(vw,vec2(-dir.y,dir.x))-vb.w;
float fib=noise(vec2(across*.75+80.,3.))*.62+noise(vec2(across*.26+11.,7.))*.38;
float dry=1.-clamp(load,0.,1.);
a*=mix(smoothstep(dry*1.25-.32,dry*1.25+.05,fib+.12),1.,solid*.8);
vec4 hm=texture(sd,vw/RES);float h=hm.r;a*=smoothstep(.35,.65,hm.a);
float th=mix(.36-load*.55,.5-load*.2,solid);a*=smoothstep(th-.13,th+.05,h);
float wax=noise(vw*.95)*.5+noise(vw*.42+31.)*.5;a*=mix(1.,smoothstep(.12,.42,wax+load*.42-.13),solid);
if(a<.004)discard;
float edge=smoothstep(-5.,-.5,d);
o=vec4(a,mix(.35+wet*.35+edge*wet*.35,.45+wax*.55,solid),wet,1.);}`;

  // Spray cloud: density adds up in a float buffer, then turns into speckled coverage
  const SPRAY_V = HEAD + SIZE + `layout(location=0)in vec4 a;layout(location=1)in vec4 b;out vec2 vp,vw;out vec4 vb;void main(){vec2 q=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*2.4;vp=q;vb=b;q*=a.zw;float c=cos(b.z),n=sin(b.z);vec2 w=a.xy+mat2(c,n,-n,c)*q;vw=w;gl_Position=vec4(w/RES*2.-1.,0,1);}`;
  const SPRAY_F = HEAD + SIZE + `in vec2 vp,vw;in vec4 vb;out vec4 o;uniform sampler2D sd;uniform float q;void main(){float r=length(vp);if(r>2.4)discard;float D=vb.x*(exp(-pow(r,vb.y)*1.4)+vb.w*exp(-r*r*.9))*smoothstep(2.4,1.7,r);vec4 hm=texture(sd,vw/RES);D*=mix(.72,1.04,smoothstep(.2,.6,hm.r))*smoothstep(.35,.65,hm.a);o=vec4(D*q,0,0,0);}`;
  const CONV = `uniform float spray;vec4 conv(vec4 s,vec2 p){if(spray<=0.)return s;float D=s.r*spray;float g=noise(p*1.15)*.5+hash(floor(p))*.5;float c=1.-exp(-D*1.3);return vec4(smoothstep(g*.62,g*.62+.3,c)*step(.0005,D),.1+.06*min(D,5.),smoothstep(1.,4.5,D)*.9,1.);}`;

  // How a stroke sits on what is already there. type: 0 metallic, .5 paint, 1 dye
  const TINT = `uniform float fx;uniform vec3 ink2;vec4 tint(vec4 k,vec2 p){if(fx>2.5){vec3 h=.5+.5*cos(6.2832*(p.x*.0023-p.y*.0036+vec3(0.,.33,.67)));k.rgb=mix(k.rgb,h,.5);}else if(fx>1.5)k.rgb=mix(k.rgb,ink2,smoothstep(.15,.85,.5-.5*cos(p.y*.0125+p.x*.0011)));else if(fx>.5)k.rgb=clamp(abs(fract(p.x*.0021+p.y*.0011+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.)*.93+.04;return k;}`;
  const LAY = `void lay(inout vec4 c,inout vec4 d,vec4 s,vec4 ink){float a=s.r*ink.a;float ty=d.b;vec3 oc=c.a>.003?c.rgb/c.a:vec3(1);
bool dye=kind>.75;vec3 over=dye?mix(oc*mix(vec3(1),ink.rgb,.93),ink.rgb,.08):ink.rgb;vec3 col=dye?mix(ink.rgb,over,c.a):ink.rgb;
c=vec4(c.rgb*(1.-a)+col*a,a+c.a*(1.-a));d.r=mix(d.r,s.g,a);d.g=max(d.g*(1.-a),s.b*a);if(!(dye&&ty<.75&&c.a>.9&&d.a>.5))d.b=mix(d.b,kind,smoothstep(0.,.3,a));d.a=1.;}`;
  const COMMIT = HEAD + NOISE + CONV + `in vec2 uv;layout(location=0)out vec4 oc;layout(location=1)out vec4 od;uniform sampler2D ic,id,st;uniform vec4 ink;uniform float kind;` + TINT + LAY +
    `void main(){vec4 c=texture(ic,uv),d=texture(id,uv),s=conv(texture(st,uv),uv*vec2(1920.,1080.));if(s.r>.003)lay(c,d,s,tint(ink,uv*vec2(1920.,1080.)));oc=c;od=d;}`;

  const DRIP_V = HEAD + SIZE + `layout(location=0)in vec4 a;layout(location=1)in vec4 b;out vec2 vp;out vec4 vb;out float vk,vr;void main(){vec2 q=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*(a.z+2.);vp=q;vr=a.z;vk=a.w;vb=b;vec2 t=(a.xy+q)/RES*2.-1.;gl_Position=vec4(t,0,1);}`;
  const DRIP_F = HEAD + `in vec2 vp;in vec4 vb;in float vk,vr;uniform sampler2D sd;layout(location=0)out vec4 oc;layout(location=1)out vec4 od;void main(){float l=length(vp)-vr;float a=(1.-smoothstep(-.9,.9,l))*vb.a*smoothstep(.35,.65,texture(sd,gl_FragCoord.xy/vec2(1920.,1080.)).a);if(a<.01)discard;float t=.55+.4*smoothstep(-vr,0.,-abs(vp.x)*1.2);oc=vec4(vb.rgb*a,a);od=vec4(t*a,.95*a,vk*a,a);}`;

  const COPY = HEAD + 'in vec2 uv;layout(location=0)out vec4 oc;layout(location=1)out vec4 od;uniform sampler2D ic,id;void main(){oc=texture(ic,uv);od=texture(id,uv);}';
  const DRYF = HEAD + 'layout(location=0)out vec4 oc;layout(location=1)out vec4 od;void main(){oc=vec4(0);od=vec4(0,1./255.,0,0);}';

  const VIEW = HEAD + SIZE + NOISE + CONV + `in vec2 uv;out vec4 o;uniform sampler2D sc,sd,ic,id,st;uniform vec4 ink,crop,beam;uniform vec3 lamp,tone;uniform float kind,live,time,night;` + TINT + LAY + `
float hgt(vec2 u){vec4 s=conv(texture(st,u),u*RES);float ca=texture(ic,u).a;float dr=texture(id,u).r;float t=mix(dr*ca,s.g,s.r*live);return texture(sd,u).r*7.+t*3.6;}
void main(){vec2 u=vec2(mix(crop.x,crop.z,uv.x),mix(crop.w,crop.y,uv.y));vec2 p=u*RES;vec2 e=1.2/RES;
vec4 c=texture(ic,u),d=texture(id,u),s=conv(texture(st,u),p);s.r*=live;if(s.r>.003)lay(c,d,s,tint(ink,p));
vec3 base=texture(sc,u).rgb;vec4 m=texture(sd,u);
vec3 n=normalize(vec3(hgt(u-vec2(e.x,0))-hgt(u+vec2(e.x,0)),hgt(u-vec2(0,e.y))-hgt(u+vec2(0,e.y)),2.6));
vec3 ic2=c.a>.003?c.rgb/c.a:vec3(0);float dye=max(0.,d.b*2.-1.),met=(1.-min(1.,d.b*2.))*c.a;
vec3 stain=mix(ic2,ic2*(base*1.15+.12),dye*.85);vec3 alb=mix(base,stain,c.a);
float gloss=mix(m.g,mix(.3,.96,d.g),c.a*mix(1.,.55,dye)),metal=mix(m.b,met,c.a);
vec3 key=normalize(vec3(-.45,-.75,.85));float kd=max(dot(n,key),0.);
vec3 lp=vec3(lamp.xy-p,300.);float ld=length(lp);vec3 ln=lp/ld;float at=1./(1.+ld*ld/420000.);float pd=max(dot(n,ln),0.)*at;
vec3 v=vec3(0,0,1);float pw=mix(8.,150.,gloss*gloss);
float s1=pow(max(dot(n,normalize(key+v)),0.),pw)*gloss*gloss,s2=pow(max(dot(n,normalize(ln+v)),0.),pw)*at*gloss*gloss;
vec3 amb=mix(vec3(.5,.51,.56),vec3(.2,.22,.32),night),kc=tone*mix(.68,.2,night),lc=vec3(1.,.93,.82)*mix(.3,.85,night);
float env=.5+.5*sin(p.x*.0042+n.x*5.+n.y*3.+p.y*.0011);
vec3 col=alb*(amb+kc*kd+lc*pd)*mix(1.,.72+.62*env,metal);
col+=(kc*s1*.5+lc*s2*.55)*mix(vec3(1),alb*1.3,metal);
float sat=max(ic2.r,max(ic2.g,ic2.b))-min(ic2.r,min(ic2.g,ic2.b));col+=ic2*c.a*smoothstep(.72,.95,sat)*.12*(1.-dye);
col=mix(base*mix(1.08,.92,night),col,m.a);
float bd=length((p-beam.xy)*vec2(1.,.85));float small=step(beam.z,330.);float bm=smoothstep(beam.z,beam.z*mix(.25,.84,small),bd)*beam.w;col+=alb*vec3(1.,.96,.82)*bm*1.5+bm*gloss*.05+vec3(.13,.12,.085)*bm*small;
vec2 q=uv-.5;col*=1.-dot(q,q)*.75;col=col/(1.+max(vec3(0),col-.75)*.55);col=clamp(col,0.,1.);col=mix(col,col*col*(3.-2.*col),.28);col+=(hash(p+fract(time)*91.)-.5)*.022;
o=vec4(col,1);}`;

  let gl, cv, P = {}, T = {}, cur = 0, surf, ibuf, vao, dbuf, dvao, vao0, snaps = [], live = 0, stamps = [], dripQ = [], cap = 6000, frame = 0, wetFrames = 0, puffs = [], mist = 0, half = false, mini, pvao, pbuf;
  const ink = { rgba: [0, 0, 0, 1], kind: .5 }, view = { crop: [0, 0, 1, 1], lamp: [960, 300, 0], beam: [0, 0, 600, 0], night: 0 };

  function prog(v, f) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o) }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name) }
    return { p, u };
  }
  const live4 = () => mist ? T.spray : T.stroke, dens = () => mist ? (half ? 1 : 5) : 0;
  function tex(src, hf) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); else if (hf) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    return t;
  }
  function target(n, hf) {
    const t = Array.from({ length: n }, () => tex(null, hf)), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    t.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0)); gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { f, t };
  }
  const to = (tg) => { gl.bindFramebuffer(gl.FRAMEBUFFER, tg ? tg.f : null); gl.viewport(0, 0, tg ? W : cv.width, tg ? H : cv.height) };
  const use = (p, texs = {}) => { gl.useProgram(p.p); let i = 0; for (const k in texs) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texs[k]); gl.uniform1i(p.u[k], i++) } };
  const quad = () => { gl.bindVertexArray(vao0); gl.drawArrays(gl.TRIANGLES, 0, 3) };
  const clear = tg => { to(tg); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT) };
  const copy = (a, b) => { to(b); gl.disable(gl.BLEND); use(P.copy, { ic: a.t[0], id: a.t[1] }); quad() };

  function init(canvas) {
    cv = canvas; gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }); if (!gl) return false;
    P = { bake: prog(QUAD, BAKE), stamp: prog(STAMP_V, STAMP_F), spray: prog(SPRAY_V, SPRAY_F), commit: prog(QUAD, COMMIT), drip: prog(DRIP_V, DRIP_F), copy: prog(QUAD, COPY), dry: prog(QUAD, DRYF), view: prog(QUAD, VIEW) };
    vao0 = gl.createVertexArray();
    const inst = (list, stride) => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, cap * stride * 4, gl.DYNAMIC_DRAW); let o = 0; list.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, o * 4); gl.vertexAttribDivisor(i, 1); o += n }); return [v, b] };
    [vao, ibuf] = inst([4, 4, 2], 10); [dvao, dbuf] = inst([4, 4], 8);
    [pvao, pbuf] = inst([4, 4], 8); half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    T = { wall: target(2), a: target(2), b: target(2), stroke: target(1), spray: target(1, half) };
    const mt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, mt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 240, 135); mini = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, mini); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mt, 0); return true;
  }
  const inkT = () => cur ? T.b : T.a, other = () => cur ? T.a : T.b;

  let clean = null; // a taped wall also remembers what it looks like without the tape
  function setSurface(s, tape) {
    surf = s; const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d') }, c = mk(), d = mk(); s.paint(c, d); const m = document.createElement('canvas'); m.width = s.on ? W : 2; m.height = s.on ? H : 2; const mx = m.getContext('2d'); mx.fillStyle = '#fff'; mask = null;
    if (s.on) { s.on(mx); const q = document.createElement('canvas'); q.width = 240; q.height = 135; const qx = q.getContext('2d', { willReadFrequently: true }); qx.drawImage(m, 0, 0, 240, 135); const z = qx.getImageData(0, 0, 240, 135).data; mask = new Uint8Array(240 * 135); for (let i = 0; i < mask.length; i++) mask[i] = z[i * 4 + 3] > 127 ? 1 : 0 } else mx.fillRect(0, 0, 2, 2); const tm = tex(m);
    clean = null; let C = c, D = d; if (tape) { clean = [s, c, d, m, tape]; C = mk(); D = mk(); C.drawImage(c.canvas, 0, 0); D.drawImage(d.canvas, 0, 0); tape.forEach((r, i) => Tape.strip(C, D, r, i)) } bake(s, C, D, tm); wipe();
  }
  function bake(s, c, d, tm) {
    const tc = tex(c.canvas), td = tex(d.canvas); to(T.wall); gl.disable(gl.BLEND); use(P.bake, { uC: tc, uD: td, uM: tm }); for (const k of ['grain', 'gscale', 'grime', 'stain', 'brush']) gl.uniform1f(P.bake.u[k], s[k]); quad(); for (const t of [tc, td, tm]) gl.deleteTexture(t);
  }
  // tape off: the wall under it is clean, whatever was painted across
  function untape() {
    if (!clean) return; const [s, c, d, m, tape] = clean; clean = null; commit(); flush(); bake(s, c, d, tex(m)); gl.enable(gl.SCISSOR_TEST); for (const [x, y, w, h] of tape) { gl.scissor(x, y, w, h); clear(T.a); clear(T.b) } gl.disable(gl.SCISSOR_TEST); for (const q of snaps) drop(q); snaps = [];
  }
  function grab() { render(performance.now()); const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; k.getContext('2d').drawImage(cv, 0, 0); return k }
  function wipe() { clear(T.a); clear(T.b); clear(T.stroke); clear(T.spray); live = 0; stamps = []; puffs = []; dripQ = []; for (const s of snaps) drop(s); snaps = [] }
  const drop = s => { s.t.forEach(x => gl.deleteTexture(x)); gl.deleteFramebuffer(s.f) };
  function begin(rgb, op, kind, sp, fx = 0, rgb2) { commit(); mist = sp ? 1 : 0; const s = snaps.length >= 8 ? snaps.shift() : target(2); copy(inkT(), s); snaps.push(s); ink.rgba = [...rgb, op]; ink.kind = kind; ink.fx = fx; ink.two = rgb2 || rgb; live = 1; wetFrames = 1300 }
  function commit() {
    if (!live) return; flush(); to(other()); gl.disable(gl.BLEND); const p = P.commit; use(p, { ic: inkT().t[0], id: inkT().t[1], st: live4().t[0] }); gl.uniform4fv(p.u.ink, ink.rgba); gl.uniform1f(p.u.kind, ink.kind); gl.uniform1f(p.u.fx, ink.fx || 0); gl.uniform3fv(p.u.ink2, ink.two || [0, 0, 0]); gl.uniform1f(p.u.spray, dens()); quad(); cur ^= 1; live = 0; clear(live4());
  }
  function undo() { if (!snaps.length) return false; live = 0; stamps = []; puffs = []; dripQ = []; clear(live4()); const s = snaps.pop(); copy(s, inkT()); drop(s); return true }
  // x,y, half w,h, travel angle, load, wetness, fibre offset, nib angle
  const stamp = (x, y, w, h, dir, load, wet, off, ang) => stamps.push(x, y, w, h, dir, load, wet, off, ang, 0);
  const dripDot = (x, y, r, kind, rgb, a) => dripQ.push(x, y, r, kind, rgb[0], rgb[1], rgb[2], a);
  // x,y, half w,h of the core, density, edge hardness, angle, overspray
  const puff = (x, y, w, h, den, hard, ang, ms) => puffs.push(x, y, w, h, den, hard, ang, ms);
  // How much of the wall is painted, as a 240x135 alpha map (row 0 = top)
  function cover() { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, inkT().f); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, mini); gl.blitFramebuffer(0, 0, W, H, 0, 0, 240, 135, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, mini); const p = new Uint8Array(240 * 135 * 4), o = new Uint8Array(240 * 135); gl.readPixels(0, 0, 240, 135, gl.RGBA, gl.UNSIGNED_BYTE, p); for (let i = 0; i < o.length; i++) o[i] = p[i * 4 + 3]; return o }
  let nib = { solid: 0, round: 0 }, mask = null; // mask: the wall as a 240x135 map, null when it fills the view
  function flush() {
    if (puffs.length) {
      to(T.spray); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE); use(P.spray, { sd: T.wall.t[1] }); gl.uniform1f(P.spray.u.q, half ? 1 : .2); gl.bindVertexArray(pvao); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf);
      for (let i = 0; i < puffs.length; i += cap * 8) { const f = new Float32Array(puffs.slice(i, i + cap * 8)); gl.bufferSubData(gl.ARRAY_BUFFER, 0, f); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, f.length / 8) } puffs = [];
    }
    if (stamps.length) {
      to(T.stroke); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); const p = P.stamp; use(p, { sd: T.wall.t[1] }); gl.uniform1f(p.u.solid, nib.solid); gl.uniform1f(p.u.rnd, nib.round); gl.uniform1f(p.u.bleed, nib.solid ? 0 : surf.bleed * nib.bleed); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, ibuf);
      for (let i = 0; i < stamps.length; i += cap * 10) { const f = new Float32Array(stamps.slice(i, i + cap * 10)); gl.bufferSubData(gl.ARRAY_BUFFER, 0, f); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, f.length / 10) } stamps = [];
    }
    if (dripQ.length) {
      to(inkT()); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(P.drip, { sd: T.wall.t[1] }); gl.bindVertexArray(dvao); gl.bindBuffer(gl.ARRAY_BUFFER, dbuf); wetFrames = 1300;
      for (let i = 0; i < dripQ.length; i += cap * 8) { const f = new Float32Array(dripQ.slice(i, i + cap * 8)); gl.bufferSubData(gl.ARRAY_BUFFER, 0, f); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, f.length / 8) } dripQ = [];
    }
  }
  function render(t) {
    flush(); frame++;
    if (wetFrames-- > 0 && frame % 5 === 0) { to(inkT()); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(P.dry.p); quad() }
    gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); to(null); const p = P.view, u = p.u; use(p, { sc: T.wall.t[0], sd: T.wall.t[1], ic: inkT().t[0], id: inkT().t[1], st: live4().t[0] }); gl.uniform1f(u.spray, dens());
    gl.uniform4fv(u.ink, ink.rgba); gl.uniform1f(u.kind, ink.kind); gl.uniform1f(u.fx, ink.fx || 0); gl.uniform3fv(u.ink2, ink.two || [0, 0, 0]); gl.uniform1f(u.live, live); gl.uniform4fv(u.crop, view.crop); gl.uniform4fv(u.beam, view.beam); gl.uniform3fv(u.lamp, view.lamp); gl.uniform3fv(u.tone, surf.tone); gl.uniform1f(u.time, t * .001 % 10); gl.uniform1f(u.night, view.night); quad();
  }
  function photo(w = 1920) { // renders the full wall, UI-free
    const o = [cv.width, cv.height], c = view.crop, b = view.beam; cv.width = w; cv.height = w * 9 / 16; view.crop = [0, 0, 1, 1]; view.beam = [0, 0, 600, 0]; render(0);
    const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; k.getContext('2d').drawImage(cv, 0, 0);[cv.width, cv.height] = o; view.crop = c; view.beam = b; render(0); return k;
  }
  return { puff, cover, init, setSurface, untape, grab, get taped() { return clean ? clean[4] : null }, begin, commit, undo, stamp, dripDot, render, photo, view, set nib(n) { nib = n }, get nib() { return nib }, get mask() { return mask }, get canUndo() { return snaps.length > 0 }, wipe };
})();
