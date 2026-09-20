import * as THREE from 'three';

// shortcut: real-time lights for the primitive placeholders; replace with matcaps and baked light (rendering §3) when stage art lands.
export function addPlaceholderLights(scene: THREE.Scene): void {
  const sky = new THREE.HemisphereLight(0xffffff, 0x44443a, 1.6);
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(3, 5, 4);
  scene.add(sky, key);
}
