import * as THREE from 'three';

/** Uniform bersama satu ekor ikan (animasi renang). */
export interface FishUniforms {
  uTime: { value: number };
  uSwim: { value: number };
  uSwimFreq: { value: number };
  uWaveK: { value: number };
  uX0: { value: number };
  uLen: { value: number };
  [k: string]: { value: unknown };
}

export interface CutUniforms {
  uCut: { value: number };
  uWinA: { value: THREE.Vector4 };
  uWinB: { value: THREE.Vector4 };
  uGlow: { value: THREE.Color };
  uCaustic: { value: number };
  [k: string]: { value: unknown };
}

export interface FlexUniforms {
  uFlexAmp: { value: number };
  uFlexFreq: { value: number };
  uFlexStatic: { value: number };
}

/**
 * Menyisipkan animasi ke material standar Three.js:
 *  - lenturan sirip / denyut organ lewat atribut aFlex
 *  - gelombang renang sepanjang tubuh
 *  - (opsional) jendela potongan anatomi + cahaya kaustik
 */
export function patchMaterial(mat: THREE.Material, fishU: FishUniforms, cutU?: CutUniforms): FlexUniforms {
  const flex: FlexUniforms = { uFlexAmp: { value: 1 }, uFlexFreq: { value: 3 }, uFlexStatic: { value: 0 } };
  mat.userData.flex = flex;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, fishU, flex, cutU ?? {});
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec4 aFlex;
        uniform float uTime, uSwim, uSwimFreq, uWaveK, uX0, uLen, uFlexAmp, uFlexFreq, uFlexStatic;
        varying vec3 vFishPos; varying vec3 vFishN; varying vec2 vFishUv;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vFishPos = position; vFishN = normal; vFishUv = uv;
        transformed += aFlex.xyz * (uFlexAmp * sin(uTime * uFlexFreq + aFlex.w) + uFlexStatic);
        float fs = clamp((position.x - uX0) / uLen, 0.0, 1.6);
        transformed.z += uSwim * (0.012 + 0.1 * fs * fs) * uLen * sin(uTime * uSwimFreq - fs * uWaveK);`
      );
    if (cutU) {
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uCut, uTime, uCaustic; uniform vec4 uWinA, uWinB; uniform vec3 uGlow;
          varying vec3 vFishPos; varying vec3 vFishN; varying vec2 vFishUv;
          float winD(vec2 uv, vec4 w){ vec2 d = abs(uv - w.xy) / (w.zw * uCut + 1e-5); return d.x*d.x*d.x + d.y*d.y*d.y; }
          float caus(vec2 p, float t){
            float v = sin(p.x*3.1+t)+sin(p.y*2.7-t*1.3)+sin((p.x+p.y)*2.3+t*0.7)+sin(length(p*1.9)-t*1.1);
            return pow(clamp(0.5+0.125*v,0.0,1.0), 3.0);
          }`
        )
        .replace(
          '#include <map_fragment>',
          `float wd = 10.0;
          if (uCut > 0.01) { wd = min(winD(vFishUv, uWinA), winD(vFishUv, uWinB)); if (wd < 1.0) discard; }
          #include <map_fragment>
          if (uCut > 0.01) { float rim = 1.0 - smoothstep(1.0, 1.28, wd); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.82, 0.3, 0.3), rim); }`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          totalEmissiveRadiance += uGlow;
          totalEmissiveRadiance += caus(vFishPos.xz * 1.6, uTime * 1.4) * smoothstep(-0.1, 0.9, normalize(vFishN).y) * uCaustic * vec3(0.5, 0.8, 0.9);`
        );
    }
  };
  mat.customProgramCacheKey = () => (cutU ? 'fish-cut' : 'fish');
  return flex;
}

export type GridFn = (a: number, b: number, p: THREE.Vector3, f: THREE.Vector4) => void;

/** Lembaran berparameter (a,b) — dipakai untuk sirip, tutup insang, filamen insang. */
export function gridGeo(nA: number, nB: number, fn: GridFn): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const fl: number[] = [];
  const idx: number[] = [];
  const p = new THREE.Vector3();
  const f = new THREE.Vector4();
  for (let i = 0; i <= nA; i++) {
    for (let j = 0; j <= nB; j++) {
      f.set(0, 0, 0, 0);
      fn(i / nA, j / nB, p, f);
      pos.push(p.x, p.y, p.z);
      uv.push(i / nA, j / nB);
      fl.push(f.x, f.y, f.z, f.w);
    }
  }
  for (let i = 0; i < nA; i++) {
    for (let j = 0; j < nB; j++) {
      const a = i * (nB + 1) + j;
      const b = a + nB + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aFlex', new THREE.Float32BufferAttribute(fl, 4));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Tabung dengan jari-jari bervariasi di sepanjang kurva (usus, lambung, pembuluh, sungut). */
export function tubeGeo(
  pts: THREE.Vector3[],
  rFn: (t: number) => number,
  tubular = 40,
  radial = 10,
  flex?: (t: number, f: THREE.Vector4) => void,
  radialFlex = 0
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const fr = curve.computeFrenetFrames(tubular, false);
  const pos: number[] = [];
  const uv: number[] = [];
  const fl: number[] = [];
  const idx: number[] = [];
  const P = new THREE.Vector3();
  const f = new THREE.Vector4();
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular;
    curve.getPointAt(t, P);
    const N = fr.normals[i];
    const B = fr.binormals[i];
    const r = rFn(t);
    f.set(0, 0, 0, 0);
    if (flex) flex(t, f);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cx = Math.cos(a);
      const sx = Math.sin(a);
      const dx = N.x * cx + B.x * sx;
      const dy = N.y * cx + B.y * sx;
      const dz = N.z * cx + B.z * sx;
      pos.push(P.x + dx * r, P.y + dy * r, P.z + dz * r);
      uv.push(t, j / radial);
      if (radialFlex) fl.push(dx * r * radialFlex, dy * r * radialFlex, dz * r * radialFlex, 0);
      else fl.push(f.x, f.y, f.z, f.w);
    }
  }
  for (let i = 0; i < tubular; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = a + radial + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aFlex', new THREE.Float32BufferAttribute(fl, 4));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Elipsoid organ; radialFlex > 0 membuatnya bisa berdenyut / mengembang. */
export function blobGeo(c: THREE.Vector3, rx: number, ry: number, rz: number, rotZ = 0, radialFlex = 0): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 22, 16);
  g.scale(rx, ry, rz);
  if (rotZ) g.rotateZ(rotZ);
  const n = g.attributes.position.count;
  const fl = new Float32Array(n * 4);
  if (radialFlex) {
    const p = g.attributes.position;
    for (let i = 0; i < n; i++) {
      fl[i * 4] = p.getX(i) * radialFlex;
      fl[i * 4 + 1] = p.getY(i) * radialFlex;
      fl[i * 4 + 2] = p.getZ(i) * radialFlex;
    }
  }
  g.setAttribute('aFlex', new THREE.BufferAttribute(fl, 4));
  g.translate(c.x, c.y, c.z);
  return g;
}
