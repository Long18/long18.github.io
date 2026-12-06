import {
  CanvasTexture,
  CircleGeometry,
  type Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
} from 'three';

import type { ActorPose } from './actor-types';
import { resolveSkillCoinFace } from '@long18/stages/stack/skill-icons';
import { SCENE_COLOURS, hexToCss } from '@long18/styles/scene-palette';

const CARD = { w: 0.9, h: 0.62, frame: 0.035, radius: 0.07, shadow: 0.05 };
const COIN = { r: 0.22, ring: 0.03 };
const INK = hexToCss(SCENE_COLOURS.inkBlack);
const PAPER = hexToCss(SCENE_COLOURS.inkPaper);

function roundedRect(w: number, h: number, r: number): Shape {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Crops a loaded cover to the card's aspect, like `object-fit: cover`. */
function coverCrop(texture: Texture): void {
  const img = texture.image as { width: number; height: number };
  const ratio = (img.width / img.height) / ((CARD.w - 2 * CARD.frame) / (CARD.h - 2 * CARD.frame));
  if (ratio > 1) texture.repeat.set(1 / ratio, 1);
  else texture.repeat.set(1, ratio);
  texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2);
}

function coinTexture(ref: string): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d');
  if (g) {
    g.fillStyle = PAPER;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = INK;
    const face = resolveSkillCoinFace({ name: ref, icon: ref, mark: null });
    if (face.kind === 'icon') {
      g.translate(28, 28);
      g.scale(72 / 24, 72 / 24);
      g.fill(new Path2D(face.path));
    } else {
      g.font = '700 56px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(face.text, 64, 68);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export type PropSlot = { card: Mesh; coin: Mesh };

/** Card and coin props: shared geometries, materials cached by `ref` (cover url or skill name). */
export function createPropKit() {
  const frameGeo = new ShapeGeometry(roundedRect(CARD.w, CARD.h, CARD.radius), 6);
  const imageGeo = new PlaneGeometry(CARD.w - 2 * CARD.frame, CARD.h - 2 * CARD.frame);
  const coinGeo = new CircleGeometry(COIN.r, 32);
  const ringGeo = new CircleGeometry(COIN.r + COIN.ring, 32);
  const ink = new MeshBasicMaterial({ color: INK });
  const cards = new Map<string, MeshBasicMaterial>();
  const coins = new Map<string, MeshBasicMaterial>();
  const loader = new TextureLoader();
  let disposed = false;
  // A cover that fails to load leaves the card as plain ink; a result that arrives after dispose is dropped.
  const cardMaterial = (url: string): MeshBasicMaterial => {
    const m = new MeshBasicMaterial();
    const t = loader.load(
      url,
      (loaded) => {
        if (disposed) loaded.dispose();
        else coverCrop(loaded);
      },
      undefined,
      () => {
        m.map = null;
        m.color.set(INK);
        m.needsUpdate = true;
        t.dispose();
      },
    );
    t.colorSpace = SRGBColorSpace;
    m.map = t;
    return m;
  };
  // Lookups allocate nothing once a ref is cached; a miss builds its texture once.
  const material = (map: Map<string, MeshBasicMaterial>, ref: string, make: (ref: string) => MeshBasicMaterial) => {
    let m = map.get(ref);
    if (!m) {
      m = make(ref);
      map.set(ref, m);
    }
    return m;
  };
  const coinMaterial = (ref: string) => new MeshBasicMaterial({ map: coinTexture(ref) });

  return {
    /** Per pooled actor, never per frame. */
    mount(parent: Group): PropSlot {
      const shadow = new Mesh(frameGeo, ink);
      shadow.position.set(CARD.shadow, -CARD.shadow, -0.02);
      const frame = new Mesh(frameGeo, ink);
      frame.position.z = -0.01;
      const card = new Mesh(imageGeo, ink);
      card.add(frame, shadow);
      const ring = new Mesh(ringGeo, ink);
      ring.position.z = -0.01;
      const coin = new Mesh(coinGeo, ink);
      coin.add(ring);
      parent.add(card, coin);
      return { card, coin };
    },
    set(slot: PropSlot, prop: ActorPose['prop']): void {
      slot.card.visible = prop?.kind === 'card';
      slot.coin.visible = prop?.kind === 'coin';
      if (prop?.kind === 'card') slot.card.material = material(cards, prop.ref, cardMaterial);
      if (prop?.kind === 'coin') slot.coin.material = material(coins, prop.ref, coinMaterial);
    },
    /** Half height of the prop, in actor heights, so it sits on the hand. */
    half(prop: ActorPose['prop']): number {
      return prop?.kind === 'card' ? CARD.h / 2 : COIN.r;
    },
    dispose() {
      disposed = true;
      for (const g of [frameGeo, imageGeo, coinGeo, ringGeo]) g.dispose();
      ink.dispose();
      for (const m of [...cards.values(), ...coins.values()]) {
        m.map?.dispose();
        m.dispose();
      }
      cards.clear();
      coins.clear();
    },
  };
}

export type PropKit = ReturnType<typeof createPropKit>;
