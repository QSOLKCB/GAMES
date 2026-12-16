/* Original Three r160 game materials and navigation geometry.
 * FPSJS atlas, VANILLAJS parts, FOUNDRY checks: see scripts/forge.mjs. */
(function(root) {
  "use strict";
  const T = root.THREE, kit = root.ArcadeKit;
  const key = document.body.dataset.cabinet;
  const skies = {
    LATTICE_CORSAIR: [0x268bab,0xce7444],
    SOVEREIGN_LATTICE: [0x249573,0x7a69ef],
    SUBSPACE: [0x195fec,0xc34785],
    TERNARYDRIFT: [0xa752db,0x407ee8],
    CARTRIDGE_ZERO: [0x7c41ae,0xdc5340],
    SEEDSTORM: [0x1779b2,0x1f99ae],
  };

  // The sky is a single far-plane draw. Nothing in this pass advances a clock.
  function sky(scene) {
    const palette = skies[key];
    if (!palette) return null;
    const backdrop = new T.Mesh(new T.PlaneGeometry(2,2), new T.ShaderMaterial({
      depthWrite:false, depthTest:false,
      uniforms:{a:{value:new T.Color(palette[0])}, b:{value:new T.Color(palette[1])},
        shift:{value:new T.Vector2()}, dusk:{value:key==="CARTRIDGE_ZERO"?.38:1}},
      vertexShader:`varying vec2 v;
        void main(){v=uv; gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader:`
        varying vec2 v;
        uniform vec3 a,b;
        uniform vec2 shift;
        uniform float dusk;
        float hash(vec2 p){
          vec3 q=fract(p.xyx*vec3(.11369,.13787,.09987));
          q+=dot(q,q.yzx+19.19);
          return fract((q.x+q.y)*q.z);
        }
        float noise(vec2 p){
          vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
            mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
        }
        void main(){
          vec2 p=v*vec2(1.6,1.)+shift;
          float n=noise(3.*p)+.5*noise(p*7.)+.25*noise(p*17.)+.125*noise(p*43.)+.055*noise(p*97.);
          float lane=abs(p.y-.16-p.x*.43+.48*(n-1.));
          float gas=.35*n*n/(1.+19.*lane);
          vec3 tint=mix(a,b,smoothstep(.35,1.38,p.x+.45*(n-1.)));
          vec3 rgb=vec3(.003,.006,.018)+tint*gas*dusk;
          vec2 cell=p*vec2(183.,139.);
          float star=hash(floor(cell));
          float d=length(fract(cell)-.5);
          rgb+=vec3(.64,.82,1.)*step(.978,star)*(.45+.5*star)*(1.-smoothstep(.015,.18,d))*dusk;
          rgb*=1.-.72*dot(v-.5,v-.5);
          gl_FragColor=vec4(rgb,1.);
          #include <colorspace_fragment>
        }`
    }));
    backdrop.frustumCulled=false;
    backdrop.renderOrder=-1000;
    backdrop.userData.ownedGeometry=true;
    scene.add(backdrop);
    return backdrop;
  }

  function surface() {
    const {width,height,gray} = kit.atlas;
    const data = new Uint8Array(width*height*4);
    const bytes = atob(gray);
    for(let i=0;i<bytes.length;i++) {
      const n=bytes.charCodeAt(i);
      data.set([n,n,n,255],4*i);
    }
    const tex = new T.DataTexture(data,width,height);
    tex.magFilter = tex.minFilter = T.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }
  function plate(material, tex, size, circuit=false) {
    material.onBeforeCompile = shader => {
      shader.uniforms.arcAtlas={value:tex};
      shader.uniforms.arcSize={value:size};
      shader.uniforms.arcStrip={value:circuit?1:0};
      shader.vertexShader='varying vec3 arcP, arcN;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>',`#include <begin_vertex>
          arcP=position; arcN=normal;
          #ifdef USE_INSTANCING
            arcP=(instanceMatrix*vec4(position,1.)).xyz;
            arcN=mat3(instanceMatrix)*normal;
          #endif`);
      shader.fragmentShader='uniform sampler2D arcAtlas; uniform float arcSize,arcStrip; varying vec3 arcP,arcN;\n'+shader.fragmentShader.replace(
        '#include <color_fragment>',`#include <color_fragment>
          vec3 axis=abs(normalize(arcN));
          vec2 st=axis.y>.65?arcP.xz:axis.x>.65?arcP.zy:arcP.xy;
          st/=arcSize;
          vec2 q=fract(st);
          float tile=axis.y>.65?0.:1.;
          float detail=texture2D(arcAtlas, (vec2(32.*tile,0.)+.5+31.*q)/vec2(256.,32.)).r;
          float joint=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
          float rim=1.-smoothstep(.004,.02,joint);
          diffuseColor.rgb*=.64+detail*.81-.42*rim;
          if (arcStrip>.5) {
            float bar=step(.05,q.x)*step(q.x,.13)*step(.105,q.y)*step(q.y,.132);
            float bay=.5+.5*sin(arcP.x*1.8+arcP.z*.96+arcP.y*.4);
            diffuseColor.rgb+=vec3(.018,.093,.14)*(.24+bay*.76)+bar*vec3(.16,.68,.82);
          }`);
    };
  }
  function haloMaterial(){
    return new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`varying vec2 pos; varying vec3 ink;
        void main(){pos=position.xy*2.;ink=instanceColor;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 pos; varying vec3 ink;
        void main(){float falloff=max(0.,1.-dot(pos,pos));gl_FragColor=vec4(ink,falloff*falloff*.52);
          #include <colorspace_fragment>
        }`
    });
  }

  // Instanced parts share the renderer's growing buffers, including on restart.
  function stamp(stage,group,name,x,y,z,scale,angle,colors,upright=false) {
    const c=Math.cos(angle),s=Math.sin(angle);
    for(const [px,py,pz,w,h,d,slot] of kit.models[name]) {
      const a=px*scale,b=py*scale,k=pz*scale;
      const style=slot===3?"glow":"solid";
      if (upright) stage.item(group,"box",x+c*a+s*k,y+b,z+c*k-s*a,w*scale,h*scale,d*scale,colors[slot],0,angle,0,style);
      else stage.flat(group,"box",x+c*a+s*b,y+s*a-c*b,z+k,w*scale,h*scale,d*scale,colors[slot],angle,style);
    }
  }

  function install(stage) {
    const scene=stage.scene;
    stage.sky=sky(scene);
    stage.haloInk=haloMaterial();
    stage.geometries.set("aura",new T.PlaneGeometry(1,1));
    stage.halo=(x,y,z,r,tint)=>stage.flat("radiance","aura",x,y,z,2*r,2*r,1,tint,0,"aura");
    stage.stamp=(...args)=>stamp(stage,...args);
    if(["BLACKSTAR_AGA","PIXELWARFRONT","VECTOR_ZERO","SUBSPACE","SEEDSTORM"].includes(key)){
      stage.atlas=surface();
      const unit={BLACKSTAR_AGA:1,PIXELWARFRONT:30,VECTOR_ZERO:2,SUBSPACE:38,SEEDSTORM:36}[key];
      plate(stage.material,stage.atlas,unit,key==="BLACKSTAR_AGA");
    }
    stage.material.roughness=.54;
    stage.material.metalness=.12;
    const cool=new T.DirectionalLight(0x86d9ff,1.85);
    cool.position.set(350,-120,500);
    scene.add(cool);
    if(stage.camera.isPerspectiveCamera) {
      stage.lamp=new T.PointLight(0x98deff,key==="VECTOR_ZERO"?18:1.15,key==="VECTOR_ZERO"?9:3.1,1.45);
      scene.add(stage.lamp);
    }
  }

  // A short vector points at an objective. It never moves the aircraft.
  function pointer(stage,x,y,z,target,r,tint) {
    if(!target || !root.Tour?.enabled)return;
    const dx=target.x-x,dy=target.y-y,d=Math.hypot(dx,dy);
    if(d<r+12)return;
    const a=Math.atan2(dy,dx);
    // Stage.shape maps the dart nose (0,-1) to +Y. Stage.flat applies -angle.
    stage.flat("bearing","dart",x+r*dx/d,y+r*dy/d,z,5,7,1,tint,a+Math.PI/2,"glow");
  }
  function compass(scene) {
    const arrow=new T.Mesh(new T.RingGeometry(34,41,12,1,-.23,.46),
      new T.MeshBasicMaterial({color:0xffd972,side:T.DoubleSide,depthTest:false,transparent:true}));
    arrow.rotation.x=-Math.PI/2;
    arrow.visible=false;
    arrow.renderOrder=90;
    scene.add(arrow);
    return (x,y,tx,ty)=>{
      arrow.visible=!!root.Tour?.enabled && Math.hypot(tx-x,ty-y)>43;
      arrow.position.set(x,4,y);
      arrow.rotation.z=-Math.atan2(ty-y,tx-x);
    };
  }
  function release(node) {
    node.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
    node.removeFromParent();
  }
  root.Afterglow={install,sky,surface,plate,pointer,compass,release};
})(window);
