import{r as l,j as x}from"./index-DFPkGblg.js";import{u as R,a as C,T as S,b as B,C as O,c as _,d as k,e as D,S as I,f as z,g as G,V as F,h as V,M as H}from"./useBuilt-azZyQqd-.js";const y=r=>r===Object(r)&&!Array.isArray(r)&&typeof r!="function";function j(r,v){const h=R(o=>o.gl),s=C(S,y(r)?Object.values(r):r);return l.useLayoutEffect(()=>{v==null||v(s)},[v]),l.useEffect(()=>{if("initTexture"in h){let o=[];Array.isArray(s)?o=s:s instanceof B?o=[s]:y(s)&&(o=Object.values(s)),o.forEach(c=>{c instanceof B&&h.initTexture(c)})}},[h,s]),l.useMemo(()=>{if(y(r)){const o={};let c=0;for(const d in r)o[d]=s[c++];return o}else return s},[r,s])}j.preload=r=>C.preload(S,r);j.clear=r=>C.clear(S,r);const w=3.2,U=1.9,E=.9,b=Math.PI*2,Y=`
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
`,q=`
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
`;function J({images:r,initial:v,gotoRef:h,onFront:s,onPick:L}){const o=r.length,c=b/o,d=j(r),T=_("--color-paper"),i=R(t=>t.gl.domElement),A=l.useRef(null),X=k(o),P=l.useRef({th:-v*c,prev:-v*c,v:0,bend:0,target:null,drag:null,shown:v}),M=l.useMemo(()=>new D(w,w,U,48,1,!0,-E/2,E),[]),f=l.useMemo(()=>d.map(t=>{t.colorSpace=I;const n=t.image,e=E*w/U,u=n.width/n.height,m=u>e?new F(e/u,1):new F(1,u/e);return new z({vertexShader:Y,fragmentShader:q,uniforms:{uMap:{value:t},uCover:{value:m},uBend:{value:0},uShow:{value:0},uPaper:{value:new G}}})}),[d]);return l.useEffect(()=>f.forEach(t=>t.uniforms.uPaper.value.set(T)),[f,T]),l.useEffect(()=>()=>{M.dispose(),f.forEach(t=>t.dispose())},[M,f]),l.useEffect(()=>{const t=P.current;h.current=a=>{const p=-a*c;t.target=p+Math.round((t.th-p)/b)*b};const n=a=>{t.drag={x:a.clientX,t:performance.now()},t.target=null,t.v=0,i.setPointerCapture(a.pointerId)},e=a=>{if(!t.drag)return;const p=performance.now(),g=(a.clientX-t.drag.x)*.006;t.th+=g,t.v=t.v*.5+g/Math.max(.008,(p-t.drag.t)/1e3)*.5,t.drag={x:a.clientX,t:p}},u=()=>{t.drag=null},m=a=>{Math.abs(a.deltaX)<=Math.abs(a.deltaY)||(a.preventDefault(),t.th-=a.deltaX*.004,t.target=null,t.v=0)};return i.addEventListener("pointerdown",n),i.addEventListener("pointermove",e),i.addEventListener("pointerup",u),i.addEventListener("pointercancel",u),i.addEventListener("wheel",m,{passive:!1}),()=>{h.current=void 0,i.removeEventListener("pointerdown",n),i.removeEventListener("pointermove",e),i.removeEventListener("pointerup",u),i.removeEventListener("pointercancel",u),i.removeEventListener("wheel",m)}},[i,h,c]),V((t,n)=>{const e=P.current;e.drag||(e.target!==null?(e.th+=(e.target-e.th)*Math.min(1,n*8),Math.abs(e.target-e.th)<.001&&(e.th=e.target,e.target=null)):(e.th+=e.v*n,e.v*=Math.pow(.02,n),Math.abs(e.v)<.15&&(e.th+=(Math.round(e.th/c)*c-e.th)*Math.min(1,n*6))));const u=(e.th-e.prev)/Math.max(n,.001);e.prev=e.th,e.bend+=(H.clamp(Math.abs(u)*.04,0,.16)-e.bend)*Math.min(1,n*6);const m=X();f.forEach((p,g)=>{p.uniforms.uBend.value=e.bend,p.uniforms.uShow.value+=((g<m?1:0)-p.uniforms.uShow.value)*Math.min(1,n*6)}),A.current.rotation.y=e.th;const a=(Math.round(-e.th/c)%o+o)%o;e.target===null&&a!==e.shown&&(e.shown=a,s(a))}),x.jsx("group",{ref:A,children:f.map((t,n)=>x.jsx("mesh",{geometry:M,material:t,rotation:[0,n*c,0],onClick:e=>{e.delta<6&&L(n)}},n))})}function Q({active:r,...v}){return x.jsx(O,{flat:!0,frameloop:r?"always":"never",dpr:[1,2],camera:{position:[0,0,w+4.6],fov:30},gl:{alpha:!0},children:x.jsx(J,{...v})})}export{Q as default};
