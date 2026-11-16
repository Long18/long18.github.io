import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Sprite, SpriteMaterial, SRGBColorSpace, VideoTexture } from 'three';

import { zeroUrl } from '../../zero/zero-assets';

/** The garden behind the hands: Zero's looping background clip on a plane far behind the subject, faded in with `show(0..1)`. */
export function buildPlayerGarden() {
  const video = document.createElement('video');
  video.src = zeroUrl('videos/stage2_background_video-desktop.mp4');
  video.loop = true;
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  const texture = new VideoTexture(video);
  texture.colorSpace = SRGBColorSpace;
  const geometry = new PlaneGeometry(110, 62);
  const material = new MeshBasicMaterial({ map: texture, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const mesh = new Mesh(geometry, material);
  mesh.position.set(-1, 6, -32);
  mesh.visible = false;
  // Pink petals drift down in front of the garden; they share its fade.
  const petalCanvas = document.createElement('canvas');
  petalCanvas.width = petalCanvas.height = 64;
  const pg = petalCanvas.getContext('2d');
  if (pg) {
    pg.fillStyle = '#f4a3c0';
    pg.beginPath();
    pg.ellipse(32, 32, 14, 26, 0.5, 0, Math.PI * 2);
    pg.fill();
  }
  const petalTex = new CanvasTexture(petalCanvas);
  const petals = new Group();
  const petalMats: SpriteMaterial[] = [];
  const drift = Array.from({ length: 36 }, (_, i) => {
    const mat = new SpriteMaterial({ map: petalTex, transparent: true, depthWrite: false, fog: false, opacity: 0 });
    petalMats.push(mat);
    const sprite = new Sprite(mat);
    sprite.scale.setScalar(0.18 + (i % 5) * 0.07);
    petals.add(sprite);
    return { sprite, x: ((i * 29) % 17) / 17 * 8 - 4, z: -2 + ((i * 13) % 9) * 0.5, phase: i / 36 };
  });
  mesh.add(petals);
  petals.position.set(1, -6, 30); // the group sits in front of the plane, in world terms near the subject
  return {
    mesh,
    tick(time: number) {
      for (const d of drift) {
        const f = (d.phase + time * 0.04) % 1;
        d.sprite.position.set(d.x + Math.sin(time * 0.7 + d.phase * 9) * 0.5, 4.5 - f * 7, d.z);
        d.sprite.material.rotation = time * 0.8 + d.phase * 6;
      }
    },
    show(amount: number) {
      material.opacity = amount;
      for (const m of petalMats) m.opacity = amount;
      mesh.visible = amount > 0.01;
      if (mesh.visible && video.paused) void video.play().catch(() => {});
      if (!mesh.visible && !video.paused) video.pause();
    },
    dispose() {
      video.pause();
      video.removeAttribute('src');
      video.load();
      texture.dispose();
      petalTex.dispose();
      for (const m of petalMats) m.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
