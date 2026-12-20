import{$ as dt,A as Te,B as Se,C as se,D as tt,E as it,G as X,H as _,I as st,J as rt,K as ot,L as at,M as nt,N as lt,O as re,P as _e,Q as D,R as b,S as ut,T as oe,U as ht,V as ft,W as ct,X as ae,Y as mt,Z as pt,a as He,aa as gt,b as We,c as je,d as G,h as qe,i as Xe,j as Ke,k as ie,l as Ye,m as $e,n as Je,o as Q,p as xe,q as Ze,r as P,s as p,t as V,u as et,v as k,x as be,y as S,z as Me}from"./chunk-TCV7MUY2.js";import"./chunk-IHRIUEAN.js";var H={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var C=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},yt=new ct(-1,1,1,-1,0,1),we=class extends se{constructor(){super(),this.setAttribute("position",new Se([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Se([0,2,0,0,2,0],2))}},Pt=new we,B=class{constructor(e){this._mesh=new _(Pt,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,yt)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var ne=class extends C{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof b?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=D.clone(e.uniforms),this.material=new b({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new B(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var K=class extends C{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let r=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let o,u;this.inverse?(o=0,u=1):(o=1,u=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),s.buffers.stencil.setFunc(r.ALWAYS,o,4294967295),s.buffers.stencil.setClear(u),s.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(r.EQUAL,1,4294967295),s.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),s.buffers.stencil.setLocked(!0)}},le=class extends C{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var ue=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let i=e.getSize(new p);this._width=i.width,this._height=i.height,t=new k(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Q}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ne(H),this.copyPass.material.blending=je,this.timer=new pt}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let r=0,s=this.passes.length;r<s;r++){let o=this.passes[r];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(r),o.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),o.needsSwap){if(i){let u=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(u.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(u.EQUAL,1,4294967295)}this.swapBuffers()}K!==void 0&&(o instanceof K?i=!0:o instanceof le&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new p);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(i,r),this.renderTarget2.setSize(i,r);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(i,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var he=class extends C{constructor(e,t,i=null,r=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=r,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new S}render(e,t,i){let r=e.autoClear;e.autoClear=!1;let s,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),e.autoClear=r}};var vt={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new S(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var W=class a extends C{constructor(e,t=1,i,r){super(),this.strength=t,this.radius=i,this.threshold=r,this.resolution=e!==void 0?new p(e.x,e.y):new p(256,256),this.clearColor=new S(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new k(s,o,{type:Q,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let c=0;c<this.nMips;c++){let g=new k(s,o,{type:Q,depthBuffer:!1});g.texture.name="UnrealBloomPass.h"+c,g.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(g);let h=new k(s,o,{type:Q,depthBuffer:!1});h.texture.name="UnrealBloomPass.v"+c,h.texture.generateMipmaps=!1,this.renderTargetsVertical.push(h),s=Math.round(s/2),o=Math.round(o/2)}let u=vt;this.highPassUniforms=D.clone(u.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new b({uniforms:this.highPassUniforms,vertexShader:u.vertexShader,fragmentShader:u.fragmentShader}),this.separableBlurMaterials=[];let n=[6,10,14,18,22];s=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let c=0;c<this.nMips;c++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(n[c])),this.separableBlurMaterials[c].uniforms.invSize.value=new p(1/s,1/o),s=Math.round(s/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let x=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=x,this.bloomTintColors=[new V(1,1,1),new V(1,1,1),new V(1,1,1),new V(1,1,1),new V(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=D.clone(H.uniforms),this.blendMaterial=new b({uniforms:this.copyUniforms,vertexShader:H.vertexShader,fragmentShader:H.fragmentShader,premultipliedAlpha:!0,blending:G,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new S,this._oldClearAlpha=1,this._basic=new X,this._fsQuad=new B(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(i,r);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(i,r),this.renderTargetsVertical[s].setSize(i,r),this.separableBlurMaterials[s].uniforms.invSize.value=new p(1/i,1/r),i=Math.round(i/2),r=Math.round(r/2)}render(e,t,i,r,s){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let u=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=u.texture,this.separableBlurMaterials[n].uniforms.direction.value=a.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[n]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=a.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[n]),e.clear(),this._fsQuad.render(e),u=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=o}_getSeparableBlurMaterial(e){let t=[],i=e/3;for(let o=0;o<e;o++)t.push(.39894*Math.exp(-.5*o*o/(i*i))/i);let r=[],s=[];for(let o=1;o<e;o+=2){let u=t[o],n=o+1<e?t[o+1]:0,x=u+n;r.push((o*u+(o+1)*n)/x),s.push(x)}return new b({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new p(.5,.5)},direction:{value:new p(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:s}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new b({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};W.BlurDirectionX=new p(1,0);W.BlurDirectionY=new p(0,1);var Y={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var fe=class extends C{constructor(){super(),this.isOutputPass=!0,this.uniforms=D.clone(Y.uniforms),this.material=new ut({name:Y.name,uniforms:this.uniforms,vertexShader:Y.vertexShader,fragmentShader:Y.fragmentShader}),this._fsQuad=new B(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},et.getTransfer(this._outputColorSpace)===Ze&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===qe?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Xe?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Ke?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===ie?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===$e?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Je?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Ye&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var ye={aspect:1.9113,shapes:[{o:[[-.4613,.499],["C",-.4618,.4985,-.4693,.4972,-.4778,.4961],["C",-.5265,.4899,-.5685,.4787,-.619,.4587],["C",-.6367,.4516,-.6843,.4286,-.6885,.425],["C",-.6893,.4243,-.6955,.4204,-.7021,.4164],["C",-.7214,.4048,-.733,.397,-.7505,.3838],["C",-.7662,.372,-.7983,.3432,-.8128,.328],["C",-.8477,.2913,-.8729,.2577,-.8906,.2243],["C",-.8933,.2193,-.8972,.2121,-.8993,.2083],["C",-.9015,.2045,-.9032,.2012,-.9032,.201],["C",-.9032,.2007,-.9046,.1975,-.9063,.1938],["C",-.9081,.19,-.9108,.184,-.9125,.1804],["C",-.9141,.1768,-.9163,.1722,-.9174,.1702],["C",-.9185,.1681,-.9194,.1656,-.9194,.1646],["C",-.9194,.1635,-.9198,.1622,-.9204,.1617],["C",-.9216,.1605,-.9243,.1534,-.9285,.1406],["C",-.9301,.1356,-.9319,.1302,-.9326,.1285],["C",-.9379,.1141,-.945,.0823,-.9486,.0575],["C",-.9539,.0203,-.9547,-.0226,-.9545,-.2767],["L",-.9543,-.4924],["L",-.9518,-.4962],["L",-.9493,-.5],["L",-.8177,-.5],["L",-.686,-.4999],["L",-.6842,-.4975],["C",-.6825,-.4951,-.6823,-.4842,-.6815,-.279],["C",-.6806,-.045,-.681,-.0601,-.6752,-.0297],["C",-.6695,6e-4,-.6544,.0348,-.64,.05],["C",-.6287,.0621,-.6205,.0687,-.6099,.0745],["C",-.6074,.0758,-.6043,.0777,-.6029,.0788],["C",-.6016,.0798,-.6001,.0806,-.5995,.0806],["C",-.599,.0806,-.5966,.0815,-.5944,.0826],["C",-.5823,.0882,-.5708,.0914,-.5527,.0939],["C",-.538,.096,-.5342,.096,-.3039,.0965],["C",-.1459,.0968,-.0697,.0973,-.0688,.098],["C",-.0678,.0988,-.0675,.1404,-.0675,.2995],["L",-.0675,.5],["L",-.2639,.5],["C",-.3887,.5,-.4606,.4996,-.4613,.499]],h:[]},{o:[[.0167,.4947],["C",.0163,.4918,.0162,.268,.0163,-.0025],["C",.0166,-.4807,.0167,-.4945,.0185,-.4972],["L",.0204,-.5],["L",.1383,-.5],["L",.2562,-.5],["L",.2576,-.4965],["C",.2589,-.4935,.2591,-.4278,.2591,.0035],["L",.2591,.5],["L",.1382,.5],["L",.0173,.5],["L",.0167,.4947]],h:[]},{o:[[.3024,.3004],["L",.3024,.1009],["L",.3047,.0997],["C",.3064,.0988,.3442,.0987,.4672,.0992],["C",.58,.0997,.633,.0996,.6462,.0988],["C",.676,.097,.7047,.0936,.7179,.0902],["C",.721,.0894,.7244,.0887,.7254,.0887],["C",.7265,.0887,.7303,.0878,.7339,.0867],["C",.7509,.0815,.7731,.0743,.7772,.0726],["C",.7797,.0716,.784,.0699,.7868,.0688],["C",.8083,.0604,.8379,.0425,.8577,.0259],["C",.8777,.0093,.8888,-.0028,.9036,-.024],["C",.9099,-.033,.9116,-.0322,.878,-.0361],["C",.8739,-.0366,.868,-.0377,.8649,-.0386],["C",.8619,-.0395,.8557,-.0412,.8513,-.0424],["C",.8367,-.0463,.8184,-.0539,.8034,-.0621],["C",.7987,-.0647,.7935,-.0675,.7918,-.0684],["C",.7842,-.0726,.7517,-.0943,.7324,-.1081],["C",.7074,-.1259,.6831,-.139,.6623,-.1459],["C",.637,-.1543,.6152,-.1592,.5902,-.1624],["C",.5724,-.1646,.5698,-.1647,.4385,-.1651],["C",.3483,-.1654,.3045,-.1658,.3037,-.1665],["C",.3027,-.1674,.3024,-.2015,.3024,-.3308],["C",.3024,-.4752,.3026,-.4944,.304,-.497],["L",.3055,-.5],["L",.402,-.5],["C",.4631,-.5,.4998,-.4996,.502,-.499],["C",.5039,-.4984,.515,-.4971,.5267,-.496],["C",.5458,-.4941,.5564,-.4926,.5796,-.4884],["C",.5867,-.4871,.6081,-.4818,.6265,-.4768],["C",.6368,-.474,.6631,-.4653,.6704,-.4622],["C",.6999,-.4499,.7227,-.439,.7384,-.4297],["C",.7908,-.3987,.8299,-.3639,.867,-.3155],["C",.8783,-.3009,.888,-.2849,.9015,-.2591],["C",.9087,-.2452,.9111,-.2405,.9131,-.2359],["C",.9142,-.2334,.9161,-.2293,.9172,-.2267],["C",.9222,-.2157,.932,-.188,.9356,-.1744],["C",.9444,-.1417,.9484,-.1189,.9519,-.0811],["C",.9555,-.0416,.9554,-.029,.951,.0202],["C",.9493,.0392,.9471,.0568,.9451,.067],["C",.9443,.0709,.9429,.0782,.942,.0832],["C",.9401,.0931,.9347,.1154,.9315,.1265],["C",.9303,.1304,.9286,.1368,.9275,.1408],["C",.9265,.1447,.9253,.1485,.9249,.1492],["C",.9245,.1499,.9238,.1519,.9233,.1536],["C",.9229,.1553,.9214,.1597,.92,.1633],["C",.9187,.1669,.9157,.1752,.9133,.1817],["C",.9081,.1961,.8869,.2393,.8775,.2545],["C",.8654,.2742,.8645,.2757,.8614,.28],["C",.8577,.2854,.8438,.3038,.8336,.3171],["C",.8244,.329,.8014,.3531,.7818,.3713],["C",.7599,.3916,.7315,.4123,.6977,.4324],["C",.6433,.4648,.5719,.4892,.5086,.4968],["C",.5037,.4975,.4992,.4984,.4986,.499],["C",.4979,.4997,.465,.5,.4,.5],["L",.3024,.5],["L",.3024,.3004]],h:[]},{o:[[-.4907,.0312],["C",-.4947,.0308,-.5001,.03,-.5028,.0294],["C",-.5054,.0288,-.5096,.0281,-.512,.0277],["C",-.5145,.0274,-.5186,.0265,-.5211,.0258],["C",-.5236,.025,-.5291,.0235,-.5333,.0223],["C",-.5571,.0153,-.5847,-8e-4,-.5999,-.0168],["C",-.6204,-.0384,-.6324,-.0621,-.6379,-.0917],["C",-.6402,-.1045,-.6405,-.1889,-.6382,-.1916],["C",-.6367,-.1933,-.6292,-.1934,-.4788,-.1941],["C",-.3711,-.1945,-.3207,-.195,-.3198,-.1958],["C",-.3188,-.1966,-.3185,-.2268,-.3185,-.3451],["C",-.3185,-.4912,-.3185,-.4935,-.3165,-.4967],["L",-.3145,-.5],["L",-.1922,-.5],["L",-.0699,-.5],["L",-.0687,-.4974],["C",-.067,-.4936,-.067,.0293,-.0688,.031],["C",-.0701,.0324,-.4776,.0326,-.4907,.0312]],h:[]}]};var Ct=new S().setRGB(.84,.88,.96);function xt(a,e){a.moveTo(e[0][0],e[0][1]);for(let t=1;t<e.length;t++){let i=e[t];i[0]==="L"?a.lineTo(i[1],i[2]):a.bezierCurveTo(i[1],i[2],i[3],i[4],i[5],i[6])}}function At(){return ye.shapes.map(a=>{let e=new nt;xt(e,a.o);for(let t of a.h){let i=new at;xt(i,t),e.holes.push(i)}return e})}function Et(a){let e=new Me;e.add(new _(new ot(30,30,30),new X({color:66314,side:He})));let t=(s,o,u,n,x)=>{let c=new _(new re(s,o),new X({color:new S(u).multiplyScalar(n),side:We}));c.position.set(...x),c.lookAt(0,0,0),e.add(c)};t(9,2.2,15002879,5,[0,7,4]),t(1.4,9,16054271,3.2,[-7,1,3]),t(12,5,12899573,1.1,[0,1.5,10]),t(1.2,9,5998320,5,[7.5,-.5,1.5]),t(10,1.2,1916044,2.6,[0,-6.5,3]),t(5,5,924997,1.6,[0,1,-9]),t(2.5,2.5,11059967,3,[4,4,7]);let i=new dt(a),r=i.fromScene(e,.035).texture;return i.dispose(),r}function Bt(){let a=document.createElement("canvas");a.width=a.height=256;let e=a.getContext("2d"),t=e.createRadialGradient(128,128,0,128,128,128);t.addColorStop(0,"rgba(176,200,255,0.85)"),t.addColorStop(.24,"rgba(84,124,235,0.36)"),t.addColorStop(.58,"rgba(22,44,120,0.10)"),t.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=t,e.fillRect(0,0,256,256);let i=new rt(a);return i.colorSpace=xe,i}var Lt=`
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
  }
  float fbm(vec2 p){
    float v = 0.0, a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 5; i++) { v += a*noise(p); p = m*p; a *= 0.5; }
    return v;
  }
`;function bt({intensity:a,seed:e,centre:t,radius:i,bottomBias:r}){return new b({transparent:!0,depthWrite:!1,blending:G,uniforms:{uTime:{value:0},uAspect:{value:1},uIntensity:{value:a},uSeed:{value:e},uCentre:{value:new p(...t)},uRadius:{value:i},uBottom:{value:r}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",fragmentShader:`
      precision mediump float;
      varying vec2 vUv;
      uniform float uTime, uAspect, uIntensity, uSeed, uRadius, uBottom;
      uniform vec2 uCentre;
      ${Lt}
      void main(){
        vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) * 2.4 + uSeed;
        float t = uTime * 0.035;
        vec2 q = vec2(fbm(p + vec2(0.0, -t)), fbm(p + vec2(5.2, 1.3) + t*0.6));
        vec2 r = vec2(fbm(p + 3.6*q + vec2(1.7, 9.2) - vec2(t*0.8, t*1.6)), fbm(p + 3.6*q + vec2(8.3, 2.8) + t));
        float f = fbm(p + 3.0*r);
        vec2 d = (vUv - uCentre) * vec2(uAspect, 1.0);
        float mask = smoothstep(uRadius, 0.0, length(d));
        mask *= mix(1.0, smoothstep(0.62, 0.05, vUv.y), uBottom);
        float s = smoothstep(0.32, 0.92, f) * mask;
        vec3 col = mix(vec3(0.015, 0.04, 0.12), vec3(0.42, 0.58, 0.98), smoothstep(0.45, 0.95, f*f + 0.2*length(r)));
        gl_FragColor = vec4(col * s * uIntensity, 1.0);
      }`})}function Ft(a){let e=new Float32Array(a*3),t=new Float32Array(a);for(let s=0;s<a;s++)e[s*3]=(Math.random()-.5)*11,e[s*3+1]=(Math.random()-.5)*8,e[s*3+2]=-3.5+Math.random()*5.5,t[s]=Math.random();let i=new se;i.setAttribute("position",new Te(e,3)),i.setAttribute("aSeed",new Te(t,1));let r=new b({transparent:!0,depthWrite:!1,blending:G,uniforms:{uTime:{value:0},uPR:{value:1},uSize:{value:26},uFade:{value:0}},vertexShader:`
      attribute float aSeed;
      uniform float uTime, uPR, uSize;
      varying float vAlpha;
      void main(){
        vec3 p = position;
        float speed = 0.08 + aSeed * 0.16;
        p.y = mod(p.y + uTime * speed + 4.0, 8.0) - 4.0;
        p.x += sin(uTime * 0.21 + aSeed * 40.0) * 0.35 + sin(p.y * 0.8 + aSeed * 9.0) * 0.12;
        p.z += cos(uTime * 0.17 + aSeed * 23.0) * 0.25;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * uPR * (0.25 + aSeed * aSeed) / -mv.z;
        float edge = smoothstep(4.0, 2.6, abs(p.y));
        vAlpha = edge * (0.25 + 0.75 * pow(abs(sin(uTime * (0.4 + aSeed) + aSeed * 31.0)), 3.0));
      }`,fragmentShader:`
      precision mediump float;
      varying float vAlpha;
      uniform float uFade;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        a *= a;
        gl_FragColor = vec4(vec3(0.74, 0.83, 1.0) * a * vAlpha * uFade, 1.0);
      }`});return new st(i,r)}function gi(a,{box:e=null,onReady:t,reducedMotion:i=!1,getProgress:r=null}={}){let s=matchMedia("(pointer: coarse)").matches,o=Math.min(innerWidth,innerHeight)<700,u=s||o,n=new gt({canvas:a,antialias:!u,alpha:!0,powerPreference:"high-performance"}),x=Math.min(devicePixelRatio||1,u?1.6:1.75);n.setPixelRatio(x),n.setClearColor(0,0),n.toneMapping=ie;let c=u?1.3:1.05;n.toneMappingExposure=c,n.outputColorSpace=xe;let g=new Me;g.environment=Et(n);let h=new ht(30,1,.1,60);h.position.set(0,0,9);let v=new be;g.add(v);let Pe=.26,ce=new lt(At(),{depth:Pe,curveSegments:u?14:22,bevelEnabled:!0,bevelThickness:.045,bevelSize:.02,bevelOffset:-.02,bevelSegments:u?4:7});ce.translate(0,0,-Pe/2),ce.computeVertexNormals();let Mt=new oe({color:Ct,metalness:1,roughness:.2,clearcoat:.5,clearcoatRoughness:.12,envMapIntensity:1.2}),Re=new oe({color:Ct.clone().multiplyScalar(.95),metalness:1,roughness:.12,envMapIntensity:1.35}),Tt=new _(ce,[Mt,Re]);v.add(Tt);let St=new oe({color:728394,metalness:.7,roughness:.2,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.5}),Ae=new _(new _e(1.42,.028,u?16:24,u?160:240),St);Ae.rotation.set(1.18,0,.32);let Ee=new _(new _e(1.62,.011,12,u?160:240),Re);Ee.rotation.set(1.3,.25,-.5);let $=new be;$.add(Ae,Ee),v.add($);let Be=new ae(15660031,2.2);Be.position.set(3,4,6);let Le=new ae(5209599,3.4);Le.position.set(-5,1.5,-4);let Fe=new ae(8037119,.8);Fe.position.set(0,-4,3);let me=new ft(7314431,2.2,7,1.6);me.position.set(.4,.3,2.6),g.add(Be,Le,Fe,me,new mt(330786,.6));let N=new it(new tt({map:Bt(),blending:G,depthWrite:!1,transparent:!0,opacity:.9}));N.position.z=-1.6,g.add(N);let L=new _(new re(1,1),bt({intensity:.62,seed:0,centre:[.5,.5],radius:.78,bottomBias:0}));L.position.z=-2.6;let F=new _(new re(1,1),bt({intensity:.26,seed:7.3,centre:[.5,.18],radius:.95,bottomBias:1}));F.position.z=1.6,g.add(L,F);let R=Ft(u?220:520);g.add(R);let A=null,J=null;u||(A=new ue(n),A.addPass(new he(g,h)),J=new W(new p(256,256),.3,.6,.88),A.addPass(J),A.addPass(new fe));let U=1,M=1,j=1,Ue=0,ze=0,De=(l,T)=>{let d=2*(h.position.z-T)*Math.tan(P.degToRad(h.fov/2));l.scale.set(d*h.aspect*1.25,d*1.25,1),l.material.uniforms.uAspect.value=h.aspect};function pe(){let l=a.getBoundingClientRect();U=Math.max(1,l.width),M=Math.max(1,l.height),n.setSize(U,M,!1),A?.setSize(U,M),h.aspect=U/M,h.updateProjectionMatrix();let m=2*h.position.z*Math.tan(P.degToRad(h.fov/2))/M,d=h.aspect<.9,E=e?e.getBoundingClientRect():{left:l.left+U*.35,top:l.top+M*.32,width:U*.3,height:M*.36},z=ye.aspect*(d?1.62:1);j=Math.min(E.width*m/z,E.height*m),Ue=(E.left+E.width/2-l.left-U/2)*m,ze=(M/2-(E.top+E.height/2-l.top))*m,v.scale.setScalar(j),N.scale.set(j*5.4,j*5.4,1),De(L,L.position.z),De(F,F.position.z),R.material.uniforms.uPR.value=n.getPixelRatio(),R.material.uniforms.uSize.value=(d?30:26)*(M/800+.4)}pe();let Ne=new ResizeObserver(pe);Ne.observe(a),e&&Ne.observe(e);let I={x:0,y:0},w={x:0,y:0};addEventListener("pointermove",l=>{l.pointerType!=="touch"&&(I.x=l.clientX/innerWidth*2-1,I.y=l.clientY/innerHeight*2-1)},{passive:!0});let Z=null,Ie=l=>{l.gamma==null||l.beta==null||(Z||(Z={b:l.beta,g:l.gamma}),I.x=P.clamp((l.gamma-Z.g)/25,-1,1),I.y=P.clamp((l.beta-Z.b)/25,-1,1))};if("DeviceOrientationEvent"in window){let l=window.DeviceOrientationEvent;if(typeof l.requestPermission=="function"){let T=()=>{l.requestPermission().then(m=>{m==="granted"&&addEventListener("deviceorientation",Ie)}).catch(()=>{})};a.closest(".hero")?.addEventListener("click",T,{once:!0})}else s&&addEventListener("deviceorientation",Ie)}let Oe=!0;new IntersectionObserver(([l])=>{Oe=l.isIntersecting},{threshold:0}).observe(a);let ee=performance.now(),Ge=0,de=0,Qe=0,Ve=!1,ge=!1,_t=l=>1-Math.pow(1-l,3),ve=0,O=i;matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change",l=>{O=l.matches});function ke(l){if(requestAnimationFrame(ke),!Oe||document.hidden){ee=l;return}let T=ge?Math.min(.05,(l-ee)/1e3):0;ee=l,Ge+=T;let m=Ge,d=_t(P.clamp((m-.15)/(O?1.1:2.4),0,1)),E=r?P.clamp(r(),0,1):P.clamp(scrollY/Math.max(1,M),0,1),z=O?.35:1,y=O?m*.55:m,q=O?0:1;ve+=(E-ve)*Math.min(1,T*5);let te=q*ve,f=te*te*(3-2*te),Ce=1-P.smoothstep(te,.45,1)*.88;w.x+=(I.x-w.x)*Math.min(1,T*2.4),w.y+=(I.y-w.y)*Math.min(1,T*2.4),v.rotation.y=z*Math.sin(y*.32)*.42*(1-f*.6)+q*w.x*.32+f*2.6+(1-d)*(O?-.25:-.9),v.rotation.x=z*Math.sin(y*.23)*.06+q*w.y*.18-f*.42,v.rotation.z=z*Math.sin(y*.17)*.025+f*.12,v.position.x=Ue*(1-f*.5)+f*.35,v.position.y=ze+z*Math.sin(y*.6)*.06+f*f*1.9,v.position.z=f*1.7,v.scale.setScalar(j*(.86+.14*d)),$.rotation.y=y*.12+f*1.4,$.rotation.z=z*Math.sin(y*.1)*.2,h.position.x=w.x*.28*q,h.position.y=-w.y*.18*q,h.lookAt(0,0,0),n.toneMappingExposure=(.05+c*d)*(.35+.65*Ce),me.intensity=(2+Math.sin(m*1.7)*.5)*d*(1-f*.8),J&&(J.strength=.3*(1-f*.75)),N.material.opacity=(.78+Math.sin(m*1.3)*.08)*d*(1-f)*(1-f),N.position.x=v.position.x,N.position.y=v.position.y,L.position.y=f*.7,F.position.y=f*-.4,R.position.y=f*2.6,R.position.z=f*1.2,L.material.uniforms.uTime.value=y+10,F.material.uniforms.uTime.value=y+40,L.material.uniforms.uIntensity.value=.62*d*Ce,F.material.uniforms.uIntensity.value=.26*d*(1-f),R.material.uniforms.uTime.value=y+5,R.material.uniforms.uFade.value=d*(.4+.6*Ce),R.rotation.y=w.x*.05,A?A.render():n.render(g,h),ge||(ge=!0,t?.()),!Ve&&m>1.5&&m<8&&(de++,T>1/38&&Qe++,de>90&&Qe/de>.5&&(Ve=!0,A=null,x=Math.min(x,1),n.setPixelRatio(x),pe()))}let wt=n.compileAsync?n.compileAsync(g,h).catch(()=>{}):Promise.resolve();return Promise.race([wt,new Promise(l=>setTimeout(l,1500))]).then(()=>{ee=performance.now(),requestAnimationFrame(ke)}),{renderer:n}}export{gi as initHero};
