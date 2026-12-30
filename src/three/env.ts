import * as THREE from 'three';

/** Lingkungan pantulan bawah laut buatan (tanpa HDRI eksternal agar bisa offline). */
export function makeEnvScene(): THREE.Scene {
  const s = new THREE.Scene();
  const geo = new THREE.SphereGeometry(30, 32, 20);
  const pos = geo.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const top = new THREE.Color('#d8f6ff');
  const mid = new THREE.Color('#2f86d6');
  const bot = new THREE.Color('#03132f');
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 30;
    if (y > 0) c.copy(mid).lerp(top, Math.pow(y, 0.7));
    else c.copy(mid).lerp(bot, Math.pow(-y, 0.6));
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (x: number, y: number, z: number, w: number, h: number, intensity: number, color = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  panel(0, 18, 4, 22, 22, 3.6);
  panel(14, 6, 12, 10, 10, 4, '#eafcff');
  panel(-16, 4, 8, 8, 12, 2.5, '#9fe6ff');
  panel(0, 2, -18, 20, 8, 2, '#7fd4ff');
  return s;
}

export function applyEnv(gl: THREE.WebGLRenderer, scene: THREE.Scene) {
  const pm = new THREE.PMREMGenerator(gl);
  const env = pm.fromScene(makeEnvScene(), 0.03).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.55;
  return () => {
    scene.environment = null;
    env.dispose();
    pm.dispose();
  };
}

export function addLights(scene: THREE.Object3D) {
  const hemi = new THREE.HemisphereLight('#cfefff', '#0a2a5e', 0.75);
  const key = new THREE.DirectionalLight('#ffffff', 1.9);
  key.position.set(3, 7, 6);
  const fill = new THREE.DirectionalLight('#8fdcff', 0.7);
  fill.position.set(-5, 1, 4);
  const rim = new THREE.DirectionalLight('#6fd0ff', 1.3);
  rim.position.set(-1, 3, -7);
  scene.add(hemi, key, fill, rim);
}
