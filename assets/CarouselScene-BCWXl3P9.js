import{r as l,j as x}from"./index-Cp73grgx.js";import{u as R,a as b,T as C,b as B,C as O,c as _,d as k,e as D,S as I,f as z,g as G,V as F,h as V,M as H}from"./useBuilt-CnlI4Qm4.js";const y=r=>r===Object(r)&&!Array.isArray(r)&&typeof r!="function";function S(r,v){const p=R(o=>o.gl),c=b(C,y(r)?Object.values(r):r);return l.useLayoutEffect(()=>{v==null||v(c)},[v]),l.useEffect(()=>{if("initTexture"in p){let o=[];Array.isArray(c)?o=c:c instanceof B?o=[c]:y(c)&&(o=Object.values(c)),o.forEach(s=>{s instanceof B&&p.initTexture(s)})}},[p,c]),l.useMemo(()=>{if(y(r)){const o={};let s=0;for(const f in r)o[f]=c[s++];return o}else return c},[r,c])}S.preload=r=>b.preload(C,r);S.clear=r=>b.clear(C,r);const w=3.2,U=1.9,Y=.9,E=Math.PI*2,q=`
  uniform float uBend;
  uniform float uShow;
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    vUv = uv;
    vec3 p = position + normal * sin(uv.y * 3.14159) * uBend; // panels bow while the ring spins
    p.y *= uShow;                                                  // a panel the builder places grows from its middle
    vFacing = normalize(mat3(modelMatrix) * normal).z;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
  }
`,J=`
  uniform sampler2D uMap;
  uniform vec2 uCover;
  uniform vec3 uPaper;
  uniform float uShow;
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    vec3 c = texture2D(uMap, (vUv - 0.5) * uCover + 0.5).rgb;
    c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 0.65); // the site's saturate(0.65) photo treatment
    c = mix(uPaper, c, smoothstep(0.0, 0.85, vFacing) * uShow);   // panels turning away, or not yet placed, fade into the paper
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;function K({images:r,initial:v,gotoRef:p,onFront:c,onPick:j}){const o=r.length,s=E/o,f=Math.min(Y,s*.86),L=S(r),T=_("--color-paper"),i=R(t=>t.gl.domElement),A=l.useRef(null),X=k(o),P=l.useRef({th:-v*s,prev:-v*s,v:0,bend:0,target:null,drag:null,shown:v}),M=l.useMemo(()=>new D(w,w,U,48,1,!0,-f/2,f),[f]),m=l.useMemo(()=>L.map(t=>{t.colorSpace=I;const n=t.image,e=f*w/U,u=n.width/n.height,d=u>e?new F(e/u,1):new F(1,u/e);return new z({vertexShader:q,fragmentShader:J,uniforms:{uMap:{value:t},uCover:{value:d},uBend:{value:0},uShow:{value:0},uPaper:{value:new G}}})}),[L,f]);return l.useEffect(()=>m.forEach(t=>t.uniforms.uPaper.value.set(T)),[m,T]),l.useEffect(()=>()=>{M.dispose(),m.forEach(t=>t.dispose())},[M,m]),l.useEffect(()=>{const t=P.current;p.current=a=>{const h=-a*s;t.target=h+Math.round((t.th-h)/E)*E};const n=a=>{t.drag={x:a.clientX,t:performance.now()},t.target=null,t.v=0,i.setPointerCapture(a.pointerId)},e=a=>{if(!t.drag)return;const h=performance.now(),g=(a.clientX-t.drag.x)*.006;t.th+=g,t.v=t.v*.5+g/Math.max(.008,(h-t.drag.t)/1e3)*.5,t.drag={x:a.clientX,t:h}},u=()=>{t.drag=null},d=a=>{Math.abs(a.deltaX)<=Math.abs(a.deltaY)||(a.preventDefault(),t.th-=a.deltaX*.004,t.target=null,t.v=0)};return i.addEventListener("pointerdown",n),i.addEventListener("pointermove",e),i.addEventListener("pointerup",u),i.addEventListener("pointercancel",u),i.addEventListener("wheel",d,{passive:!1}),()=>{p.current=void 0,i.removeEventListener("pointerdown",n),i.removeEventListener("pointermove",e),i.removeEventListener("pointerup",u),i.removeEventListener("pointercancel",u),i.removeEventListener("wheel",d)}},[i,p,s]),V((t,n)=>{const e=P.current;e.drag||(e.target!==null?(e.th+=(e.target-e.th)*Math.min(1,n*8),Math.abs(e.target-e.th)<.001&&(e.th=e.target,e.target=null)):(e.th+=e.v*n,e.v*=Math.pow(.02,n),Math.abs(e.v)<.15&&(e.th+=(Math.round(e.th/s)*s-e.th)*Math.min(1,n*6))));const u=(e.th-e.prev)/Math.max(n,.001);e.prev=e.th,e.bend+=(H.clamp(Math.abs(u)*.04,0,.16)-e.bend)*Math.min(1,n*6);const d=X();m.forEach((h,g)=>{h.uniforms.uBend.value=e.bend,h.uniforms.uShow.value+=((g<d?1:0)-h.uniforms.uShow.value)*Math.min(1,n*6)}),A.current.rotation.y=e.th;const a=(Math.round(-e.th/s)%o+o)%o;e.target===null&&a!==e.shown&&(e.shown=a,c(a))}),x.jsx("group",{ref:A,children:m.map((t,n)=>x.jsx("mesh",{geometry:M,material:t,rotation:[0,n*s,0],onClick:e=>{e.delta<6&&j(n)}},n))})}function W({active:r,...v}){return x.jsx(O,{flat:!0,frameloop:r?"always":"never",dpr:[1,2],camera:{position:[0,0,w+4.6],fov:30},gl:{alpha:!0},children:x.jsx(K,{...v})})}export{W as default};
