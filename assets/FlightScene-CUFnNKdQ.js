import{j as o,r as c,y as L}from"./index-Cw5MGy1P.js";import{h as A,P as N,i as I,j as M,k as O,B as F,l as E,f as U,g as C,A as R,N as B,m as X,c as S,C as Y,a as $,I as K,d as Z,M as T,D as q,u as P,n as _,S as J}from"./useBuilt-SiPzghGi.js";const D=-1.4,H=`
  varying float vDepth;
  float fade(float near, float far) { return 1.0 - smoothstep(near, far, vDepth); }
`;function b(t,e,n,a){const i=c.useMemo(()=>new U({vertexShader:H+t,fragmentShader:H+e,transparent:!0,depthWrite:!1,uniforms:{uTime:{value:0},uSpeed:{value:0},uPaper:{value:new C},uAccent:{value:new C},uViolet:{value:new C},uNight:{value:1}},...a}),[]);return c.useEffect(()=>{const s=i.uniforms;s.uPaper.value.set(n.paper),s.uAccent.value.set(n.accent),s.uViolet.value.set(n.violet),s.uNight.value=n.night?1:0,i.blending=n.night?R:B},[i,n]),c.useEffect(()=>()=>i.dispose(),[i]),A((s,l)=>{i.uniforms.uTime.value+=Math.min(l,.1)}),i}function Q({look:t}){const e=c.useRef(null),n=b(`
      varying vec3 vDir;
      void main() {
        vDir = position;
        vDepth = 0.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,`
      uniform float uTime, uNight;
      uniform vec3 uAccent, uViolet;
      varying vec3 vDir;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 3.7) * 0.29 + noise(p * 4.3 + 8.1) * 0.16; }
      void main() {
        vec3 d = normalize(vDir);
        float t = uTime * 0.05;
        // two curtains of light, each hanging from a slowly winding line, with fine vertical rays
        float a = 0.0, hue = 0.0;
        for (int k = 0; k < 2; k++) {
          float n = float(k);
          float x = d.x * (2.2 + n) + n * 5.0;
          float base = 0.05 + n * 0.05 + 0.1 * fbm(vec2(x + t, t * 0.6 + n * 9.0));
          float up = d.y - base;
          float rays = 0.45 + 0.55 * noise(vec2(x * 14.0 + fbm(vec2(x * 2.0, t)) * 6.0, t * 2.0 + n));
          float body = smoothstep(-0.015, 0.025, up) * exp(-max(up, 0.0) * (9.0 - n * 3.0)) * rays;
          body *= smoothstep(0.3, 0.65, fbm(vec2(x * 1.3 - t, n * 4.0 + 2.0)));
          a += body;
          hue += body * clamp(up * 6.0 + n * 0.35, 0.0, 1.0);
        }
        hue /= max(a, 0.001);
        float horizon = exp(-abs(d.y + 0.015) * 16.0);
        vec3 c = mix(uAccent, uViolet, hue * a / (a + horizon + 0.001));
        a = a * 0.85 + horizon * 0.34;
        a += (hash(gl_FragCoord.xy) - 0.5) / 128.0; // dither, so the dark gradients do not band
        gl_FragColor = vec4(c, max(a, 0.0) * mix(0.55, 0.62, uNight));
        #include <colorspace_fragment>
      }`,t,{side:X,depthTest:!1});return A(({camera:a})=>e.current.position.copy(a.position)),o.jsx("mesh",{ref:e,material:n,renderOrder:-2,frustumCulled:!1,children:o.jsx("sphereGeometry",{args:[30,32,24]})})}function ee({look:t,length:e}){const n=b(`
      uniform float uTime;
      varying vec2 vGrid;
      varying float vHill;
      void main() {
        vec3 p = position;
        float side = smoothstep(2.6, 9.0, abs(p.x));
        float h = sin(p.x * 0.9 + p.z * 0.35) + sin(p.z * 0.62 - p.x * 0.4) + sin(p.z * 0.23 + 1.7);
        vHill = side * (h * 0.55 + 1.5);
        p.y += vHill + side * sin(p.z * 0.5 + uTime * 0.5) * 0.12;
        vGrid = position.xz;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,`
      uniform float uTime, uNight;
      uniform vec3 uAccent, uViolet;
      varying vec2 vGrid;
      varying float vHill;
      void main() {
        vec2 g = abs(fract(vGrid / 0.8 - 0.5) - 0.5) / fwidth(vGrid / 0.8);
        float line = 1.0 - min(min(g.x, g.y), 1.0);
        float pulse = pow(0.5 + 0.5 * sin(vGrid.y * 0.45 + uTime * 1.3), 12.0); // a scan passing down the valley
        vec3 c = mix(uAccent, uViolet, clamp(vHill * 0.35, 0.0, 1.0));
        float a = line * (0.2 + pulse * 0.4 + vHill * 0.05) * fade(6.0, 24.0);
        gl_FragColor = vec4(c, a * mix(0.8, 1.0, uNight));
        #include <colorspace_fragment>
      }`,t),a=c.useMemo(()=>new N(36,e,72,Math.round(e*1.5)).rotateX(-Math.PI/2),[e]);return c.useEffect(()=>()=>a.dispose(),[a]),o.jsx("mesh",{geometry:a,material:n,position:[0,D,-(e-40)/2]})}const z=1400;function te({look:t,length:e,flight:n}){const[a,i]=c.useMemo(()=>{let p=7;const m=()=>(p=p*16807%2147483647)/2147483647,u=new Float32Array(z*3),f=new Float32Array(z*6),v=new Float32Array(z*2);for(let h=0;h<z;h++){const x=m()*Math.PI*2,y=2.2+m()*9,w=[Math.cos(x)*y,Math.abs(Math.sin(x))*y*.7-.6,8-m()*e];u.set(w,h*3),f.set([...w,...w],h*6),v[h*2+1]=1}const g=new F().setAttribute("position",new E(u,3)),d=new F().setAttribute("position",new E(f,3));return d.setAttribute("tail",new E(v,1)),[g,d]},[e]);c.useEffect(()=>()=>{a.dispose(),i.dispose()},[a,i]);const s="p.x += sin(uTime * 0.2 + p.z) * 0.15; p.y += sin(uTime * 0.27 + p.x * 2.0) * 0.12;",l=b(`
      uniform float uTime;
      varying float vTwinkle;
      void main() {
        vec3 p = position;
        ${s}
        vTwinkle = 0.6 + 0.4 * sin(uTime * 1.4 + position.x * 17.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vDepth = -mv.z;
        gl_PointSize = clamp(56.0 / vDepth, 2.5, 12.0);
        gl_Position = projectionMatrix * mv;
      }`,`
      uniform vec3 uAccent, uViolet;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vTwinkle * fade(12.0, 30.0) * smoothstep(0.5, 2.0, vDepth);
        gl_FragColor = vec4(mix(uAccent, uViolet, vTwinkle * 0.6), a);
        #include <colorspace_fragment>
      }`,t),r=b(`
      uniform float uTime, uSpeed;
      attribute float tail;
      varying float vTail;
      void main() {
        vec3 p = position;
        ${s}
        p.z -= tail * uSpeed * 0.16;
        vTail = tail;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,`
      uniform vec3 uAccent;
      uniform float uSpeed;
      varying float vTail;
      void main() {
        float a = (1.0 - vTail) * clamp(abs(uSpeed) * 0.12, 0.0, 0.7) * fade(10.0, 26.0);
        gl_FragColor = vec4(uAccent, a);
        #include <colorspace_fragment>
      }`,t);return A(()=>{r.uniforms.uSpeed.value=n.current.speed}),o.jsxs(o.Fragment,{children:[o.jsx("points",{geometry:a,material:l}),o.jsx("lineSegments",{geometry:i,material:r,frustumCulled:!1})]})}function oe({look:t,stops:e}){const n=c.useMemo(()=>{const i=e[0],s=e[e.length-1],l=new I([new M(-i.x,D+.03,i.z+7),...e.map(r=>new M(r.x,D+.03,r.z+.5)),new M(-s.x,D+.03,s.z-14)]);return new O(l,e.length*40,.022,6)},[e]);c.useEffect(()=>()=>n.dispose(),[n]);const a=b(`
      varying float vAlong;
      void main() {
        vAlong = position.z;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,`
      uniform float uTime;
      uniform vec3 uAccent, uViolet;
      varying float vAlong;
      void main() {
        float signal = pow(fract(vAlong / 6.0 - uTime * 0.28), 8.0);
        gl_FragColor = vec4(mix(uAccent, uViolet, signal), (0.45 + signal * 0.55) * fade(8.0, 26.0));
        #include <colorspace_fragment>
      }`,t);return o.jsx("mesh",{geometry:n,material:a})}function ne({look:t,stops:e,flight:n}){const a=-e[e.length-1].z+40;return o.jsxs(o.Fragment,{children:[o.jsx(Q,{look:t}),o.jsx(ee,{look:t,length:a}),o.jsx(oe,{look:t,stops:e}),o.jsx(te,{look:t,length:a,flight:n})]})}const ae="/aryan/",G=6,V=1.15,j=t=>t%2?1:-1,ie="#e5eaef",se="#060e15",re="#2f63d6";function ce(t,e,n){const s=document.createElement("canvas");s.width=1024,s.height=768;const l=s.getContext("2d");l.fillStyle=ie,l.fillRect(0,0,1024,768),l.fillStyle=se,l.fillRect(0,0,1024,8);const r=Math.min(1024*.64,768*.5*e),p=r/e;l.drawImage(t,(1024-r)/2,(768-p)/2-24,r,p),l.fillStyle=re,l.font='500 34px "Geist Mono", monospace',l.fillText(n,48,720);const m=new _(s);return m.colorSpace=J,m.anisotropy=4,m}function le(){const t=document.createElement("canvas");t.width=256,t.height=192;const e=t.getContext("2d");return e.filter="blur(14px)",e.fillStyle="#fff",e.fillRect(40,30,176,132),new _(t)}function ue(){const t=document.createElement("canvas");t.width=1,t.height=64;const e=t.getContext("2d"),n=e.createLinearGradient(0,64,0,0);return n.addColorStop(0,"#fff"),n.addColorStop(.6,"#000"),e.fillStyle=n,e.fillRect(0,0,1,64),new _(t)}function fe({items:t,night:e,work:n,school:a}){const i=$(K,t.map(u=>ae+u.logo)),s=c.useMemo(()=>t.map((u,f)=>ce(i[f],i[f].width/i[f].height,L(u))),[t,i]),l=c.useMemo(le,[]),r=c.useMemo(ue,[]);c.useEffect(()=>()=>s.forEach(u=>u.dispose()),[s]),c.useEffect(()=>()=>{l.dispose(),r.dispose()},[l,r]);const p=c.useRef(null),m=Z(t.length);return A(({clock:u,camera:f},v)=>{const g=m();p.current.children.forEach((d,h)=>{d.position.y=Math.sin(u.elapsedTime*.6+h)*.04,d.scale.setScalar(d.scale.x+((h<g?1:.001)-d.scale.x)*Math.min(1,v*6));const x=T.smoothstep(f.position.z-d.position.z,2.2,4.4);d.visible=x>.01,d.children.forEach(y=>{const w=y.material;w.opacity=x*y.userData.opacity})})}),o.jsx("group",{ref:p,children:s.map((u,f)=>{const v=t[f].category==="Education"?a:n;return o.jsxs("group",{position:[j(f)*V,0,-f*G],rotation:[0,-j(f)*.18,0],scale:.001,children:[o.jsxs("mesh",{position:[0,0,-.08],userData:{opacity:e?.6:.35},children:[o.jsx("planeGeometry",{args:[3.6,2.7]}),o.jsx("meshBasicMaterial",{map:l,color:v,transparent:!0,depthWrite:!1,blending:e?R:B})]}),o.jsxs("mesh",{position:[0,0,-.035],userData:{opacity:1},children:[o.jsx("boxGeometry",{args:[2.42,1.82,.06]}),o.jsx("meshBasicMaterial",{color:v,transparent:!0})]}),o.jsxs("mesh",{userData:{opacity:1},children:[o.jsx("planeGeometry",{args:[2.4,1.8]}),o.jsx("meshBasicMaterial",{map:u,transparent:!0})]}),o.jsxs("mesh",{position:[0,-2.8,0],scale:[1,-1,1],userData:{opacity:e?.2:.3},children:[o.jsx("planeGeometry",{args:[2.4,1.8]}),o.jsx("meshBasicMaterial",{map:u,alphaMap:r,transparent:!0,depthWrite:!1,side:q})]})]},f)})})}function pe({tRef:t,n:e,flight:n}){const a=c.useMemo(()=>new M,[]),i=c.useMemo(()=>new M,[]),s=c.useMemo(()=>new M(0,0,-1),[]),l=c.useRef({x:0,y:0}),r=P(u=>u.camera),{width:p,height:m}=P(u=>u.size);return c.useLayoutEffect(()=>(r.setViewOffset(p,m,-Math.min(p,1440)*.225,0,p,m),()=>r.clearViewOffset()),[r,p,m]),c.useEffect(()=>{const u=f=>{f.pointerType==="mouse"&&(l.current={x:f.clientX/innerWidth-.5,y:f.clientY/innerHeight-.5})};return addEventListener("pointermove",u,{passive:!0}),()=>removeEventListener("pointermove",u)},[]),A((u,f)=>{const v=Math.min(t.current,e-1),g=Math.floor(v),d=Math.min(g+1,e-1),h=T.smoothstep(v-g,.15,.85),x=T.lerp(j(g),j(d),h)*V,y=-T.lerp(g,d,h)*G,w=1-Math.exp(-f*5),W=r.position.z;r.position.lerp(a.set(x*.55+l.current.x*.7,.2-l.current.y*.35,y+5.2),w),s.lerp(i.set(x*.9,0,y),w),r.lookAt(s);const k=(W-r.position.z)/Math.max(f,.001);n.current.speed+=(T.clamp(k,-14,14)-n.current.speed)*Math.min(1,f*8),r.rotateZ(n.current.speed*.0022*j(g))}),null}function de({items:t,tRef:e,active:n}){const a=S("--color-paper"),i=S("--color-accent"),s=S("--agent-writer"),l=S("--color-span"),r=new C(a).getHSL({h:0,s:0,l:0}).l<.5,p=c.useMemo(()=>({paper:a,accent:i,violet:s,night:r}),[a,i,s,r]),m=c.useMemo(()=>t.map((f,v)=>new M(j(v)*V,0,-v*G)),[t]),u=c.useRef({speed:0});return o.jsxs(Y,{flat:!0,frameloop:n?"always":"never",dpr:[1,1.5],camera:{fov:38,position:[-.6,.2,5.2]},gl:{alpha:!0},children:[o.jsx("fog",{attach:"fog",args:[a,7,24]}),o.jsx(ne,{look:p,stops:m,flight:u}),o.jsx(fe,{items:t,night:r,work:i,school:l}),o.jsx(pe,{tRef:e,n:t.length,flight:u})]})}export{de as default};
