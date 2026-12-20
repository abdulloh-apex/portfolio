import{A as za,C as Ea,F as Wa,H as Ba,I as k,O as Ha,R as wt,U as Oa,_ as Da,aa as Ia,e as ba,f as Pa,g as Yt,r as $t,s as $,t as Ca,w as Ta,x as J,y as yt,z as Ra}from"./chunk-TCV7MUY2.js";import"./chunk-IHRIUEAN.js";var $a=`
  attribute float aSeed;
  attribute float aSize;
  attribute float aEnergy;
  uniform float uTime;
  uniform float uScale;
  uniform float uHover;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uDrift;
  uniform float uScan;
  uniform float uWave;
  uniform float uWaveAmp;
  varying float vAlpha;
  varying float vSeed;
  varying float vHeat;
  void main() {
    vec3 p = position;
    // A tiny idle drift, so the points shimmer even when nothing touches them.
    p += uDrift * vec3(sin(uTime * 1.3 + aSeed * 40.0), cos(uTime * 1.1 + aSeed * 31.0), sin(uTime * 0.9 + aSeed * 23.0));
    // A ripple running outward across the platform.
    float wave = uWaveAmp * exp(-pow((length(position.xz) - uWave) * 5.0, 2.0));
    p.y += wave * 0.09;
    // A band of light sweeping up through the logo.
    float scan = exp(-pow((position.y - uScan) * 8.0, 2.0));
    float heat = clamp(aEnergy + scan * 0.85 + wave * 0.9, 0.0, 1.6);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uScale * (1.0 + uHover * 0.15 + heat * 0.85) / -mv.z;
    float twinkle = 0.72 + 0.28 * sin(uTime * (1.4 + aSeed * 2.6) + aSeed * 61.0);
    float fog = 1.0 - smoothstep(uFogNear, uFogFar, -mv.z); // light fog: far points fade into the dark
    vAlpha = twinkle * mix(0.18, 1.0, fog) * (1.0 + heat * 0.7);
    vSeed = aSeed;
    vHeat = heat;
  }`,Ja=`
  uniform vec3 uColA;
  uniform vec3 uColB;
  uniform vec3 uColHot;
  uniform float uOpacity;
  uniform float uHover;
  varying float vAlpha;
  varying float vSeed;
  varying float vHeat;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    a *= vAlpha * uOpacity * (1.0 + uHover * 0.25);
    vec3 col = mix(uColB, uColA, smoothstep(0.3, 0.85, vSeed));
    col = mix(col, uColHot, clamp(vHeat, 0.0, 1.0) * 0.8);
    gl_FragColor = vec4(col * a, a); // premultiplied, added on top: a soft glow
  }`,Jt={transparent:!0,depthWrite:!1,depthTest:!1,blending:ba,blendSrc:Yt,blendDst:Yt,blendEquation:Pa};function gt({colA:c,colB:n,opacity:r,scale:y,drift:u=.007}){return new wt({...Jt,vertexShader:$a,fragmentShader:Ja,uniforms:{uTime:{value:0},uScale:{value:y},uHover:{value:0},uFogNear:{value:6},uFogFar:{value:11},uDrift:{value:u},uScan:{value:99},uWave:{value:0},uWaveAmp:{value:0},uColA:{value:new yt(c)},uColB:{value:new yt(n)},uColHot:{value:new yt(10935551)},uOpacity:{value:r}}})}var Qa=`
  attribute float aSeed;
  attribute vec3 aOrbit; // start angle, radius, speed
  uniform float uTime;
  uniform float uScale;
  uniform float uBase;
  uniform float uRise;
  varying float vA;
  void main() {
    float t = fract(aSeed + uTime * (0.045 + aOrbit.z * 0.055));
    float ang = aOrbit.x + uTime * (aOrbit.z - 0.5) * 0.5;
    float rad = aOrbit.y * (1.0 + t * 0.3);
    vec3 p = vec3(cos(ang) * rad, uBase + t * uRise, sin(ang) * rad);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uScale * (0.55 + aOrbit.z * 0.9) / -mv.z;
    vA = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.5, 1.0, t)) * (0.4 + aOrbit.z * 0.5);
  }`,Za=`
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a = a * a * vA;
    gl_FragColor = vec4(vec3(0.62, 0.78, 1.0) * a, a);
  }`;function qa(c,n,{size:r=240,half:y=1.32,depth:u=.34,edgeShare:At=.5}={}){let H=document.createElement("canvas");H.width=H.height=r;let Z=H.getContext("2d",{willReadFrequently:!0});c(Z,r);let F=Z.getImageData(0,0,r,r).data,p=(o,e)=>o>=0&&e>=0&&o<r&&e<r&&F[(e*r+o)*4+3]>110,T=[],b=[],R=r,P=0,x=r,O=0;for(let o=0;o<r;o++)for(let e=0;e<r;e++)p(e,o)&&(T.push(e,o),(!p(e+1,o)||!p(e-1,o)||!p(e,o+1)||!p(e,o-1))&&b.push(e,o),e<R&&(R=e),e>P&&(P=e),o<x&&(x=o),o>O&&(O=o));let w=new Float32Array(n*3);if(!T.length)return w;let g=(R+P+1)/2,D=(x+O+1)/2,N=y/(Math.max(P-R,O-x)/2||1);for(let o=0;o<n;o++){let e=b.length&&Math.random()<At,M=e?b:T,C=Math.random()*(M.length/2)|0,tt=M[C*2]+Math.random(),I=M[C*2+1]+Math.random();w[o*3]=(tt-g)*N,w[o*3+1]=-(I-D)*N,w[o*3+2]=e?(Math.random()<.5?-1:1)*u*.5*(.75+Math.random()*.25):(Math.random()-.5)*u}return w}var te=c=>(n,r)=>{let y=r*.9/24;n.translate(r*.05,r*.05),n.scale(y,y),n.fillStyle="#fff",n.fill(new Path2D(c))},ae=c=>(n,r)=>{let y=r*.96,u=y*c.naturalHeight/c.naturalWidth;n.drawImage(c,(r-y)/2,(r-u)/2,y,u)},_a=(c,n)=>{c.fillStyle="#fff",c.beginPath(),c.arc(n/2,n/2,n*.4,0,Math.PI*2),c.fill()};function ee(c){return new Promise(n=>{let r=new Image;r.onload=()=>n(r),r.onerror=()=>n(null),r.src=c})}var oe=c=>c<.5?4*c*c*c:1-Math.pow(-2*c+2,3)/2;function Q(c){let n=new Ea;for(let[r,y,u]of c)n.setAttribute(r,new za(y,u));return n}async function se(c,{stage:n,items:r,index:y=0,reduced:u=!1,onReady:At}={}){let H=matchMedia("(pointer: coarse)").matches,Z=Math.min(innerWidth,innerHeight)<700,F=H||Z,p=F?7600:14e3,T=F?1300:2600,b=F?260:420,R=F?130:240,P=F?140:260,x=new Ia({canvas:c,alpha:!0,antialias:!1,powerPreference:"high-performance"}),O=Math.min(devicePixelRatio||1,F?1.5:1.75);x.setPixelRatio(O),x.setClearColor(0,0);let w=new Ra,g=new Oa(34,1,.1,60),D=(F?18:16)*O,N=await Promise.all(r.map(async t=>{if(t.image){let i=await ee(t.image);return qa(i?ae(i):_a,p,{half:1.55,depth:.3,edgeShare:.55})}let a=document.querySelector(`#i-${t.icon} path`)?.getAttribute("d");return qa(a?te(a):_a,p)})),o=new J;w.add(o);let e=new Float32Array(p*3),M=new Float32Array(p*3),C=new Float32Array(p),tt=new Float32Array(p),I=N[y],xt=new Float32Array(p),Qt=new Float32Array(p);for(let t=0;t<p;t++){let a=2.2+Math.random()*2.4,i=Math.random()*Math.PI*2,l=Math.acos(2*Math.random()-1);e[t*3]=a*Math.sin(l)*Math.cos(i),e[t*3+1]=a*Math.cos(l)*.6,e[t*3+2]=a*Math.sin(l)*Math.sin(i),xt[t]=Math.random(),Qt[t]=.7+Math.pow(Math.random(),4)*2}let St=Q([["position",e,3],["aSeed",xt,1],["aSize",Qt,1],["aEnergy",C,1]]),Ga=St.getAttribute("position"),Ua=St.getAttribute("aEnergy"),j=gt({colA:15660031,colB:8232949,opacity:F?1.15:1.1,scale:D}),Zt=new k(St,j);Zt.frustumCulled=!1,o.add(Zt);let V=new J;V.position.y=-1.38,w.add(V);let at=new Float32Array(T*3),ta=new Float32Array(T),aa=new Float32Array(T),ka=[1.12,1.62,2.08];for(let t=0;t<T;t++){let a=Math.random()<.5,i=a?ka[t%3]+(Math.random()-.5)*.025:Math.sqrt(Math.random())*2.15,l=Math.random()*Math.PI*2;at[t*3]=Math.cos(l)*i,at[t*3+1]=(Math.random()-.5)*(a?.012:.04),at[t*3+2]=Math.sin(l)*i,ta[t]=Math.random()*(a?1:.35),aa[t]=a?.9+Math.random()*.8:.5+Math.random()*.6}let q=gt({colA:13228283,colB:4155606,opacity:.7,scale:D*1.1}),ea=new k(Q([["position",at,3],["aSeed",ta,1],["aSize",aa,1],["aEnergy",new Float32Array(T),1]]),q);ea.frustumCulled=!1,V.add(ea);let et=new Ba(new Ha(1,1),new wt({...Jt,uniforms:{uStrength:{value:.2}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform float uStrength; varying vec2 vUv;
      void main(){ float d = length(vUv - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); a = a * a * uStrength;
        gl_FragColor = vec4(vec3(0.35, 0.5, 1.0) * a, a); }`}));et.rotation.x=-Math.PI/2,et.scale.setScalar(5.2),V.add(et);let Ft=gt({colA:15922943,colB:8825087,opacity:.9,scale:D,drift:.004}),oa=[{tilt:1.18,roll:.32,speed:.55,radius:1.8},{tilt:-1.05,roll:-.5,speed:-.42,radius:1.66}].map(t=>{let a=new Float32Array(b*3),i=new Float32Array(b),l=new Float32Array(b);for(let s=0;s<b;s++){let A=s<b*.82,S=A?Math.pow(Math.random(),1.7)*2.4:Math.random()*Math.PI*2,mt=-S*Math.sign(t.speed),dt=A?.035*(1+S):.02,U=t.radius+(Math.random()-.5)*dt;a[s*3]=Math.cos(mt)*U,a[s*3+1]=(Math.random()-.5)*dt,a[s*3+2]=Math.sin(mt)*U,i[s]=A?.5+Math.random()*.5:Math.random()*.4,l[s]=A?.45+1.8*Math.pow(1-S/2.4,3):.35+Math.random()*.25}let f=new J;f.rotation.set(t.tilt,0,t.roll);let d=new J,h=new k(Q([["position",a,3],["aSeed",i,1],["aSize",l,1],["aEnergy",new Float32Array(b),1]]),Ft);return h.frustumCulled=!1,d.add(h),f.add(d),w.add(f),{...t,tiltG:f,spinG:d}}),Na=new Float32Array(R*3),na=new Float32Array(R),ot=new Float32Array(R*3);for(let t=0;t<R;t++)na[t]=Math.random(),ot[t*3]=Math.random()*Math.PI*2,ot[t*3+1]=.25+Math.sqrt(Math.random())*1.9,ot[t*3+2]=Math.random();let ra=new wt({...Jt,vertexShader:Qa,fragmentShader:Za,uniforms:{uTime:{value:0},uScale:{value:D*1.6},uBase:{value:-1.38},uRise:{value:3.6}}}),sa=new k(Q([["position",Na,3],["aSeed",na,1],["aOrbit",ot,3]]),ra);sa.frustumCulled=!1,w.add(sa);let nt=new Float32Array(P*3),ia=new Float32Array(P),la=new Float32Array(P);for(let t=0;t<P;t++)nt[t*3]=(Math.random()-.5)*22,nt[t*3+1]=-3+Math.random()*9,nt[t*3+2]=-4-Math.random()*9,ia[t]=Math.random(),la[t]=.5+Math.pow(Math.random(),3)*1.6;let rt=gt({colA:14673919,colB:6259424,opacity:.55,scale:D,drift:0});rt.uniforms.uFogNear.value=80,rt.uniforms.uFogFar.value=90;let ca=new k(Q([["position",nt,3],["aSeed",ia,1],["aSize",la,1],["aEnergy",new Float32Array(P),1]]),rt);ca.frustumCulled=!1,w.add(ca);let L=8,st=new Ca;function ua(){let t=n.clientWidth||1,a=n.clientHeight||1;x.setSize(t,a,!1),g.aspect=t/a;let i=Math.tan($t.degToRad(g.fov/2)),l=g.aspect<.8?3.9:4.8;L=Math.max(4.95/2/i,l/2/(i*g.aspect)),st.set(0,L*.13,L),g.updateProjectionMatrix();for(let f of[j,q,Ft])f.uniforms.uFogNear.value=L-1.2,f.uniforms.uFogFar.value=L+3.4}ua(),new ResizeObserver(ua).observe(n);let z=new $,bt=new $,K=!1,fa=!1,it=0,lt=0,ma=new Da,da=new Ta,Pt=new Wa,ha=t=>{let a=c.getBoundingClientRect();z.set((t.clientX-a.left)/a.width*2-1,-((t.clientY-a.top)/a.height)*2+1),K||bt.copy(z),K=!0,fa=t.pointerType==="mouse"};n.addEventListener("pointermove",ha,{passive:!0}),n.addEventListener("pointerdown",t=>{ha(t),lt=1,ut=m},{passive:!0});let Ct=t=>{(t.type==="pointerleave"||t.pointerType!=="mouse")&&(K=!1)};n.addEventListener("pointerleave",Ct),n.addEventListener("pointerup",Ct),n.addEventListener("pointercancel",Ct);let m=0,pa=-10,va=1,Tt=0,X=0,Rt=0,Ma=0,Y=-1,zt=1,ct=3.2,Et=2.4,Wt=-10,ut=-10;function ja(t,a=1){I=N[t],pa=m,va=a,Tt+=a*(u?.15:1.1);let i=u?.25:1;for(let l=0;l<p;l++){let f=l*3,d=e[f],h=e[f+1],s=e[f+2],A=Math.hypot(d,h,s)||1,S=(.07+Math.random()*.12)*i;M[f]+=d/A*S+(Math.random()-.5)*.08*i,M[f+1]+=h/A*S+(Math.random()-.5)*.08*i,M[f+2]+=s/A*S+(Math.random()-.4)*.14*i,tt[l]=u?0:.2+(I[f+1]+1.6)/3.2*.8+Math.random()*.12,C[l]=Math.max(C[l],.55*i)}ut=m,Wt=m+(u?99:1.05),ct=Math.max(ct,m+3.4)}let W=0;function Va(){let t=m-pa,a=.885,i=0,l=0,f=0,d=0,h=0,s=0,A=K;A?(ma.setFromCamera(z,g),da.copy(o.matrixWorld).invert(),Pt.copy(ma.ray).applyMatrix4(da),{x:i,y:l,z:f}=Pt.origin,{x:d,y:h,z:s}=Pt.direction,it+=(Math.min(1,z.distanceTo(bt)*55)-it)*.35,bt.copy(z)):it*=.9;let S=-(i*d+l*h+f*s),mt=A?Math.hypot(i+d*S,l+h*S,f+s*S):9;W+=((mt<1.4?1:0)-W)*.08;let dt=u?.45:1,U=(H?.9:.78)*(1+lt*.9),Xa=U*U,Ya=(H?.1:.085)*(1+it*1.6+lt*2.4)*dt,Ot=u?0:.9,ht=u?0:.0075*Math.max(0,1-t/1.25)*va;for(let E=0;E<p;E++){let v=E*3,pt=e[v],Dt=e[v+1],vt=e[v+2],It=(.003+.043*$t.smoothstep(t-tt[E],0,.95))*(1-.55*Math.min(1,C[E])),qt=M[v]+(I[v]-pt)*It,_t=M[v+1]+(I[v+1]-Dt)*It,Gt=M[v+2]+(I[v+2]-vt)*It;if(ht&&(qt-=vt*ht,Gt+=pt*ht,_t+=.16*Math.abs(ht)),A){let Aa=pt-i,xa=Dt-l,Sa=vt-f,Ut=Aa*d+xa*h+Sa*s,kt=Aa-Ut*d,Nt=xa-Ut*h,jt=Sa-Ut*s,Fa=kt*kt+Nt*Nt+jt*jt;if(Fa<Xa){let Mt=Math.sqrt(Fa)+1e-4,B=(1-Mt/U)**2*Ya,Vt=kt/Mt,Lt=Nt/Mt,Kt=jt/Mt,Xt=(xt[E]-.5)*2.4*B;qt+=Vt*B+(h*Kt-s*Lt)*B*Ot+d*Xt,_t+=Lt*B+(s*Vt-d*Kt)*B*Ot+h*Xt,Gt+=Kt*B+(d*Lt-h*Vt)*B*Ot+s*Xt,C[E]=Math.min(1.5,C[E]+B*16)}}C[E]*=.962,M[v]=qt*a,M[v+1]=_t*a,M[v+2]=Gt*a,e[v]=pt+M[v],e[v+1]=Dt+M[v+1],e[v+2]=vt+M[v+2]}lt*=.86}let Bt=0,ya=!1,Ht=0,ft=0,wa=!1,La=u?.12:.3,_=new $,G=new $;function ga(t){Bt=requestAnimationFrame(ga);let a=Math.min(.05,(t-Ht)/1e3);Ht=t,m+=a;let i=u?m*.5:m;if(!u&&Y<0&&m>=ct&&W<.5&&(Rt=X,Ma=X+Math.PI*2*zt,Y=m,zt=-zt,Wt=m+Et*.62,ut=m+Et*.35),Y>=0){let s=Math.min(1,(m-Y)/Et);X=Rt+(Ma-Rt)*oe(s),s>=1&&(X=0,Y=-1,ct=m+3.4)}Tt*=Math.pow(.04,a);let l=K&&fa&&!u;G.x+=((l?z.x*W:0)-G.x)*Math.min(1,a*4),G.y+=((l?z.y*W:0)-G.y)*Math.min(1,a*4),_.x+=((l?z.x:0)-_.x)*Math.min(1,a*2.2),_.y+=((l?z.y:0)-_.y)*Math.min(1,a*2.2),g.position.set(st.x+_.x*.45,st.y+_.y*.25,st.z),g.lookAt(0,-.45,0),g.updateMatrixWorld(),o.rotation.y=Math.sin(i*.33)*La+Tt+X+G.x*.32,o.rotation.x=Math.sin(i*.21)*.06-.04-G.y*.18,o.position.y=.28+Math.sin(i*.8)*(u?.03:.07),o.scale.setScalar(1+W*.035),ft+=a;let f=0;for(;ft>=1/60&&f<3;)o.updateMatrixWorld(),Va(),ft-=1/60,f++;f===3&&(ft=0),Ga.needsUpdate=!0,Ua.needsUpdate=!0,V.rotation.y+=a*(u?.03:.09);for(let s of oa)s.spinG.rotation.y+=a*s.speed*(u?.3:1);for(let s of oa)s.tiltG.position.y=o.position.y;let d=(m-Wt)/1.3;j.uniforms.uScan.value=d>=0&&d<=1?-1.9+d*3.8:99;let h=(m-ut)/1.6;q.uniforms.uWave.value=Math.max(0,h)*2.5,q.uniforms.uWaveAmp.value=h>=0&&h<=1&&!u?Math.sin(h*Math.PI)*1.1:0;for(let s of[j,Ft,rt])s.uniforms.uTime.value=m;q.uniforms.uTime.value=m+7,ra.uniforms.uTime.value=u?m*.35:m,j.uniforms.uHover.value=W,et.material.uniforms.uStrength.value=.18+W*.1+q.uniforms.uWaveAmp.value*.06,x.render(w,g),wa||(wa=!0,At?.())}function Ka(t){t!==ya&&(ya=t,t?(Ht=performance.now(),Bt=requestAnimationFrame(ga)):cancelAnimationFrame(Bt))}return await(x.compileAsync?Promise.race([x.compileAsync(w,g).catch(()=>{}),new Promise(t=>setTimeout(t,1500))]):null),{show:ja,setActive:Ka,particles:p}}export{se as initParticles};
