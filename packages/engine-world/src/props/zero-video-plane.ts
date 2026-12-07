import { Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, VideoTexture } from 'three';

import { zeroUrl } from '@long18/engine-world/zero/zero-assets';

/** A looping muted clip from `public/assets/zero/videos/` on a plane (`width` x `height` world units); plays only while visible. */
export function buildVideoPlane(file: string, width: number, height: number) {
  const video = document.createElement('video');
  video.src = zeroUrl(`videos/${file}`);
  video.loop = true;
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  const texture = new VideoTexture(video);
  texture.colorSpace = SRGBColorSpace;
  const geometry = new PlaneGeometry(width, height);
  const material = new MeshBasicMaterial({ map: texture, fog: false });
  const mesh = new Mesh(geometry, material);
  return {
    mesh,
    /** Play while the plane shows, pause when it does not. */
    setVisible(visible: boolean) {
      mesh.visible = visible;
      if (visible && video.paused) void video.play().catch(() => {});
      if (!visible && !video.paused) video.pause();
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
