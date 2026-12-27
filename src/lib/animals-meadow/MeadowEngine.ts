import * as THREE from "three";
import { ANIMALS, type TapItem } from "@/data/animals";
import { ANIMAL_PHOTOS } from "@/data/photos";
import { ToyScene, type PickInfo, type ToyOptions } from "@/lib/toy3d/ToyScene";
import { makeBubble } from "@/lib/toy3d/bubble";
import { addMeadow, type Drifter } from "@/lib/toy3d/scenery";
import { Spring } from "@/lib/toy3d/spring";
import { loadCutout, shadowTexture } from "./cutout";
import { placeAnimals } from "./layout";

export interface MeadowOptions extends ToyOptions {
  onTap?: (p: { id: string; index: number; label: string; phrase: string; found: number }) => void;
  onMilestone?: (p: { found: number }) => void;
}

interface Slot {
  item: TapItem;
  index: number;
  /** Stands at the animal's feet and faces the child */
  outer: THREE.Group;
  photo: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  hit: THREE.Mesh;
  aspect: number;
  /** Size of its space, and of the picture in it */
  cellW: number;
  cellH: number;
  w: number;
  h: number;
  y: number;
  vy: number;
  squash: Spring;
  grow: Spring;
  tilt: Spring;
  frontUntil: number;
  bubble: { sprite: THREE.Sprite; dispose: () => void; life: number } | null;
}

/** How far in front of the camera the animals stand. They all share one distance, so none is smaller for being "far". */
const DIST = 14;
/** Little animals are a little smaller, but still easy to tap. */
const SIZE: Record<string, number> = { chick: 0.78, frog: 0.8, duck: 0.86, cat: 0.92 };
const BUBBLE_TIME = 1.8;

/** The Animals game: real animals, cut out of their photos, standing in a 3D meadow. A tap makes one hop and call. */
export class MeadowEngine extends ToyScene {
  private slots: Slot[] = [];
  private scenery: Drifter;
  private found = new Set<string>();
  private lastMilestone = 0;
  private gone = false;
  private shadowTex = shadowTexture();

  constructor(container: HTMLElement, private opts: MeadowOptions = {}) {
    super(container, 0xa9dcff, opts);
    this.scenery = addMeadow(this.stage.scene);
    ANIMALS.forEach((item, index) => {
      const outer = new THREE.Group();
      // The pictures are drawn over the scenery (no depth test), so a tree or flower never covers an animal.
      const plane = (extra: THREE.MeshBasicMaterialParameters, order: number) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, visible: false, ...extra }));
        m.renderOrder = order;
        outer.add(m);
        return m;
      };
      const shadow = plane({ map: this.shadowTex }, 1);
      const photo = plane({ premultipliedAlpha: true }, 2);
      photo.geometry.translate(0, 0.5, 0); // squash and hop from the feet
      const slot: Slot = { item, index, outer, photo, shadow, hit: null!, aspect: 1, cellW: 1, cellH: 1, w: 1, h: 1, y: 0, vy: 0, squash: new Spring(0, 0, 220, 9), grow: new Spring(1, 1, 120, 13), tilt: new Spring(0, 0, 160, 6), frontUntil: 0, bubble: null };
      slot.hit = this.hitBox(slot, 1, 1, 0.1);
      outer.add(slot.hit);
      this.stage.scene.add(outer);
      this.pickables.push(outer);
      this.slots.push(slot);
      void loadCutout(ANIMAL_PHOTOS[item.id].src, item.emoji).then(({ tex, aspect }) => {
        if (this.gone) return tex.dispose();
        slot.aspect = aspect;
        photo.material.map = tex;
        photo.material.visible = shadow.material.visible = true;
        photo.material.needsUpdate = true;
        this.fit(slot);
      });
    });
    this.start();
  }

  protected onResize() {
    const cam = this.stage.camera;
    const halfV = (cam.fov * Math.PI) / 360;
    // Look down enough for the grass to reach most of the way up, so every animal stands on it.
    cam.position.set(0, 13, 12);
    cam.rotation.set(-(Math.atan(13 / 72) + Math.atan(0.66 * Math.tan(halfV))), 0, 0);
    cam.updateMatrixWorld();
    const W = this.container.clientWidth || 1;
    const H = this.container.clientHeight || 1;
    const unit = (this.stage.halfHeightAt(DIST) * 2) / H; // world size of one pixel
    placeAnimals(this.slots.length, W, H).forEach((p, i) => {
      const s = this.slots[i];
      s.outer.position.set((p.x - W / 2) * unit, (H / 2 - p.y) * unit, -DIST).applyMatrix4(cam.matrixWorld);
      s.outer.quaternion.copy(cam.quaternion);
      s.cellW = p.w * unit;
      s.cellH = p.h * unit;
      s.hit.scale.set(s.cellW, s.cellH, 1);
      s.hit.position.y = s.cellH * 0.44;
      this.fit(s);
    });
  }

  /** The largest size that fits the animal's space. */
  private fit(s: Slot) {
    const size = SIZE[s.item.id] ?? 1;
    s.w = Math.min(s.cellW * 0.9, s.cellH * 0.88 * s.aspect) * size;
    s.h = s.w / s.aspect;
  }

  /** Keyboard / screen reader equivalent of tapping an animal. */
  activate(id: string) {
    const s = this.slots.find((x) => x.item.id === id);
    if (s) this.celebrate(s);
  }

  protected onDown(info: PickInfo | null) {
    const slot = info?.owner as Slot | undefined;
    if (slot) this.celebrate(slot);
  }

  private celebrate(s: Slot) {
    s.grow.target = 1.16;
    s.frontUntil = this.time + BUBBLE_TIME;
    if (!this.reduced) {
      if (s.y === 0) s.vy = s.h * 3.2;
      s.tilt.kick(s.index % 2 ? 1.6 : -1.6);
      const at = new THREE.Vector3(0, s.h * 0.8, 0.5).applyQuaternion(s.outer.quaternion).add(s.outer.position);
      this.confetti.burst(at, [0xff6b9a, 0xffd93d, 0xffffff, 0x6bcb77], 22, 5);
    }
    this.dropBubble(s);
    const b = makeBubble(s.item.phrase);
    b.sprite.renderOrder = 20;
    b.sprite.scale.set(0.01, 0.01, 1);
    s.outer.add(b.sprite);
    s.bubble = { ...b, life: BUBBLE_TIME };
    this.found.add(s.item.id);
    this.opts.onTap?.({ id: s.item.id, index: s.index, label: s.item.label, phrase: s.item.phrase, found: this.found.size });
    if (this.found.size % 5 === 0 && this.found.size !== this.lastMilestone) {
      this.lastMilestone = this.found.size;
      this.opts.onMilestone?.({ found: this.found.size });
    }
  }

  private dropBubble(s: Slot) {
    if (!s.bubble) return;
    s.outer.remove(s.bubble.sprite);
    s.bubble.dispose();
    s.bubble = null;
  }

  protected update(dt: number) {
    this.scenery.update(dt);
    for (const s of this.slots) {
      if (s.frontUntil && this.time > s.frontUntil) {
        s.grow.target = 1;
        s.frontUntil = 0;
      }
      if (s.vy || s.y) {
        s.vy -= s.h * 13 * dt;
        s.y += s.vy * dt;
        if (s.y <= 0) {
          s.y = s.vy = 0;
          s.squash.kick(4);
        }
      }
      const grow = s.grow.step(dt);
      const squash = s.squash.step(dt);
      // A slow breath and sway, each animal in its own time
      const breath = this.reduced ? 0 : Math.sin(this.time * 1.9 + s.index * 1.7) * 0.012;
      const sway = this.reduced ? 0 : Math.sin(this.time * 0.9 + s.index * 2.3) * 0.012;
      s.photo.position.y = s.y;
      s.photo.scale.set(s.w * grow * (1 + squash * 0.35 - breath), s.h * grow * (1 - squash * 0.45 + breath), 1);
      s.photo.rotation.z = s.tilt.step(dt) + sway;
      s.photo.renderOrder = s.frontUntil ? 10 : 2;
      const shade = 1 - Math.min(0.5, s.y / s.h);
      s.shadow.scale.set(s.w * grow * 1.05 * shade, s.w * 0.2 * shade, 1);
      s.shadow.position.y = s.h * 0.03;
      if (s.bubble) {
        s.bubble.life -= dt;
        const k = Math.max(0, Math.min(1, (BUBBLE_TIME - s.bubble.life) * 6, s.bubble.life * 3));
        const w = Math.min(s.cellW, 3.4) * k * (2 - k);
        s.bubble.sprite.scale.set(w, w * 0.39, 1);
        s.bubble.sprite.position.y = s.h * 1.16 + Math.min(s.cellW, 3.4) * 0.17;
        if (s.bubble.life <= 0) this.dropBubble(s);
      }
    }
  }

  protected onDestroy() {
    this.gone = true;
    this.shadowTex.dispose();
    for (const s of this.slots) {
      s.bubble?.dispose();
      s.photo.material.map?.dispose();
    }
  }
}
