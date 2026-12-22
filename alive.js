// The living opening: the gold sun turns, and the photo in the window moves (sky, sea, lamps, flag).
// Everything here is decoration over still images. Without WebGL, or with reduced motion on, the still images stay.
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var scene = document.querySelector('.scene');
  if (!scene || calm.matches || !('IntersectionObserver' in window)) return;

  // ---- a tiny WebGL helper: one full-canvas quad, some pictures, some numbers
  function surface(canvas, frag, pics, alpha) {
    var gl = canvas.getContext('webgl', { alpha: alpha, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    var prog = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, frag]].forEach(function (s) {
      var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh); gl.attachShader(prog, sh);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    pics.forEach(function (p, i) {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
      gl.uniform1i(gl.getUniformLocation(prog, 't' + i), i);
    });
    var where = {}, lost = false;
    canvas.addEventListener('webglcontextlost', function () { lost = true; canvas.classList.remove('lit'); });
    return function (u) {
      if (lost) return;
      // the sun (the see-through one) is drawn at double size or its map's full size: its fine points need smoothing
      var d = alpha ? Math.max(2, 640 / canvas.clientWidth) : Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      for (var k in u) { var l = where[k] || (where[k] = gl.getUniformLocation(prog, k)); u[k].length ? gl.uniform2f(l, u[k][0], u[k][1]) : gl.uniform1f(l, u[k]); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.classList.add('lit');
    };
  }
  function ready(img) { return img.decode ? img.decode().then(function () { return img; }) : new Promise(function (ok) { img.complete ? ok(img) : img.onload = function () { ok(img); }; }); }
  function pic(src) { var i = new Image(); i.src = src; return ready(i); }

  // ---- the sun. t0: surface directions and outlines (sun-map.webp). t1: a gold ball lit like the room (sun-light.webp).
  // The rays turn; the light stays put, so the gold is lit correctly at every angle. Units are disc radii.
  var SUN = [
    'precision highp float;varying vec2 v;uniform sampler2D t0,t1;uniform float turn;uniform vec2 lean;',
    'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}',
    'float tile(vec2 q,float half_,vec2 cell){vec2 u=clamp(vec2(.5+q.x/half_*.5,.5-q.y/half_*.5),.004,.996);return texture2D(t0,(cell+u)/vec2(3.,2.)).r;}',
    'vec3 gold(vec2 n){n+=lean;float l=length(n);n*=min(1.,.93/max(l,1e-4));float y=-sqrt(max(0.,1.-dot(n,n)));vec3 w=vec3(n.x,y,n.y);',
    ' vec2 m=vec2(dot(w,vec3(.9492,-.3146,0.)),dot(w,vec3(-.0428,-.1292,.9907)));m*=min(1.,.95/max(length(m),1e-4));return texture2D(t1,vec2(.5+m.x*.5,.5-m.y*.5)).rgb;}',
    'void main(){vec2 p=(v-.5)*5.5;mat2 R=rot(turn),B=rot(-turn);',
    // shadow on the wall: the outline, slid along the light for a few heights
    ' float sh=0.,near=0.;vec2 w=p+vec2(.09,.039);',
    ' for(int i=0;i<11;i++){float h=.06+.022*float(i);vec2 q=w-h*vec2(1.733,-1.019);sh=max(sh,max(tile(B*q,2.5,vec2(2.,1.)),1.-smoothstep(1.02,1.12,length(q))));}',
    ' near=max(tile(B*(w-vec2(.06,-.05)),2.5,vec2(2.,1.)),1.-smoothstep(1.,1.3,length(w)));',
    ' float k=.105*smoothstep(.12,.95,sh)+.07*near;vec4 o=vec4(vec3(.62,.42,.33)*k,k);',
    // sides of the rays, seen from the lower left, then their faces
    ' for(int i=0;i<5;i++){vec2 q=p+vec2(.06,.026)*(1.-float(i)*.2);float c=smoothstep(.35,.65,tile(B*q,2.5,vec2(2.,0.)));if(c>0.){vec2 e=vec2(.03,0.);',
    '  vec2 g=vec2(tile(B*(q+e.xy),2.5,vec2(2.,1.))-tile(B*(q-e.xy),2.5,vec2(2.,1.)),tile(B*(q+e.yx),2.5,vec2(2.,1.))-tile(B*(q-e.yx),2.5,vec2(2.,1.)));',
    '  o=mix(o,vec4(gold(-normalize(g+1e-4)*.93),1.),c);}}',
    ' vec2 q=B*p;float c=smoothstep(.35,.65,tile(q,2.5,vec2(2.,0.)));',
    ' if(c>0.){vec2 n=R*(vec2(tile(q,2.5,vec2(0.,0.)),tile(q,2.5,vec2(1.,0.)))*2.-1.);o=mix(o,vec4(gold(n)*(1.-.4*(1.-smoothstep(1.06,1.2,length(p-vec2(.07,-.045))))),1.),c);}',
    // the face stays upright
    ' float f=1.-smoothstep(1.06,1.085,length(p));',
    ' if(f>0.){vec2 n=vec2(tile(p,1.15,vec2(0.,1.)),tile(p,1.15,vec2(1.,1.)))*2.-1.;o=mix(o,vec4(gold(n),1.),f);}',
    ' gl_FragColor=o;}'
  ].join('\n');

  // ---- the window. t0: the photo. t1: what is sky (red), lamp light (green), sea (blue).
  var VIEW = [
    'precision highp float;varying vec2 v;uniform sampler2D t0,t1;uniform float time;',
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}',
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.1;a*=.5;}return s;}',
    'void main(){vec2 u=vec2(v.x,1.-v.y);vec3 m=texture2D(t1,u).rgb;vec2 q=u;',
    // sea: small ripples, tighter toward the horizon
    ' float d=max(u.y-.338,0.);q.x+=m.b*(n(vec2(u.x*26.,d*900./(1.+d*22.)-time*.9))-.5)*(.004+d*.09);',
    // the flag at the right of the chapel
    ' vec2 fl=(u-vec2(.8795,.6735))/vec2(.042,.045);float on=step(0.,fl.x)*step(fl.x,1.)*smoothstep(-.35,0.,fl.y)*(1.-smoothstep(.95,1.3,fl.y));',
    ' q.y+=on*fl.x*.0042*sin(fl.x*7.-time*4.6+fl.y*1.5);q.x+=on*fl.x*.0018*sin(fl.x*5.-time*3.9);',
    ' vec3 c=texture2D(t0,q).rgb;',
    // sky: thin cloud, lit from below, drifting
    ' if(m.r>0.){vec2 s=vec2(u.x*2.1-time*.011,u.y*7.5);float w=fbm(s+vec2(fbm(s*1.3+4.),0.)*1.1+vec2(time*.006,0.));',
    '  float k=smoothstep(.44,.8,w)*m.r*smoothstep(.0,.05,u.y)*(1.-smoothstep(.24,.335,u.y));',
    '  float lit=fbm(s*vec2(1.,1.)+vec2(.0,.35)+vec2(fbm(s*1.3+4.),0.)*1.1);c=mix(c,mix(vec3(1.,.93,.86),vec3(.93,.6,.74),smoothstep(.3,.75,lit)),k*.72);}',
    ' c+=m.b*vec3(1.,.72,.78)*pow(n(vec2(u.x*95.+time*.3,d*1900./(1.+d*22.)-time*1.1)),8.)*.34;',
    // lamps: each cluster breathes on its own
    ' if(m.g>0.){float a=n(u*vec2(9.,11.)),b=.5+.5*sin(time*1.1+a*26.);b=b*.7+.5*n(vec2(time*2.6,a*30.));c*=1.+m.g*(b-.5)*vec3(.4,.32,.14);}',
    ' gl_FragColor=vec4(c,1.);}'
  ].join('\n');

  var sunBox = scene.querySelector('.sun'), view = scene.querySelector('.view'), photo = view.querySelector('img');
  var drawSun, drawView;
  Promise.all([pic('sun-map.webp'), pic('sun-light.webp')]).then(function (p) { drawSun = surface(sunBox.querySelector('canvas'), SUN, p, true); }).catch(function () {});
  Promise.all([ready(photo), pic('oia-mask.webp')]).then(function (p) { drawView = surface(view.querySelector('canvas'), VIEW, p, false); }).catch(function () {});

  // ---- one clock for both. Pointer and scroll add to the sun's turn and shift the view behind the window.
  var turn = 0, speed = 0, push = 0, aim = [0, 0], at = [0, 0], last = 0, clock = 0, seen = false, tick = 0, lastY = scrollY;
  var stage = scene.closest('.stage');
  stage.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var r = stage.getBoundingClientRect(); aim = [(e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1];
  });
  sunBox.addEventListener('pointerenter', function () { push += .9; });
  sunBox.addEventListener('pointerdown', function () { push += 5; });
  function frame(now) {
    tick = seen && !calm.matches ? requestAnimationFrame(frame) : 0;
    var dt = Math.min((now - last) / 1000 || 0, .05); last = now; clock += dt;
    var y = scrollY; push += Math.abs(y - lastY) * .0035; lastY = y;
    push = Math.min(push * Math.exp(-dt * 1.1), 7); speed += (.16 + push - speed) * Math.min(1, dt * 4); turn -= speed * dt;
    at[0] += (aim[0] - at[0]) * Math.min(1, dt * 3); at[1] += (aim[1] - at[1]) * Math.min(1, dt * 3);
    view.style.setProperty('--px', (-at[0] * 1.3).toFixed(3) + '%'); view.style.setProperty('--py', (-at[1] * .8 + Math.min(y / innerHeight, 1) * .9).toFixed(3) + '%');
    if (drawSun) drawSun({ turn: turn % 6.28318531, lean: [at[0] * .16, -at[1] * .16] });
    if (drawView) drawView({ time: clock });
  }
  new IntersectionObserver(function (es) {
    seen = es[es.length - 1].isIntersecting; scene.classList.toggle('on', seen);
    if (seen && !tick) { last = performance.now(); tick = requestAnimationFrame(frame); }
  }).observe(scene);
})();
