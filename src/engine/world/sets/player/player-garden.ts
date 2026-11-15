import { Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, VideoTexture } from 'three';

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
  return {
    mesh,
    show(amount: number) {
      material.opacity = amount;
      mesh.visible = amount > 0.01;
      if (mesh.visible && video.paused) void video.play().catch(() => {});
      if (!mesh.visible && !video.paused) video.pause();
    },
    dispose() {
      video.pause();
      video.removeAttribute('src');
      video.load();
      texture.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
