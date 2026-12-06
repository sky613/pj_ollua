import * as THREE from 'three';

import type { SceneFactory } from './GLScene';
import type { Tween } from './tween';

export interface HandsColors {
  skin: string;
  shade: string;
}

const FINGERS = [
  { x: -0.39, len: [0.34, 0.28] },
  { x: -0.13, len: [0.42, 0.33] },
  { x: 0.13, len: [0.4, 0.31] },
  { x: 0.38, len: [0.3, 0.25] },
];
const R = 0.115;

interface Joint {
  base: THREE.Group;
  tip: THREE.Group;
}

/** 캡슐로 만든 단순한 손. 손바닥이 보는 쪽을 향한다. 왼손은 x 를 뒤집어 만든다. */
function buildHand(material: THREE.Material, geos: THREE.BufferGeometry[]) {
  const hand = new THREE.Group();
  const palmGeo = new THREE.CapsuleGeometry(0.5, 0.35, 8, 24);
  geos.push(palmGeo);
  const palm = new THREE.Mesh(palmGeo, material);
  palm.scale.set(1.05, 1, 0.42);
  hand.add(palm);

  const joints: Joint[] = [];
  for (const f of FINGERS) {
    const base = new THREE.Group();
    base.position.set(f.x, 0.5, 0);
    const g1 = new THREE.CapsuleGeometry(R, f.len[0], 6, 16);
    const g2 = new THREE.CapsuleGeometry(R * 0.95, f.len[1], 6, 16);
    geos.push(g1, g2);
    const s1 = new THREE.Mesh(g1, material);
    s1.position.y = f.len[0] / 2 + R;
    base.add(s1);
    const tip = new THREE.Group();
    tip.position.y = f.len[0] + R;
    const s2 = new THREE.Mesh(g2, material);
    s2.position.y = f.len[1] / 2 + R;
    tip.add(s2);
    base.add(tip);
    hand.add(base);
    joints.push({ base, tip });
  }

  // 엄지: 손바닥 옆에서 바깥으로 비스듬히
  const thumb = new THREE.Group();
  thumb.position.set(0.5, -0.12, 0.05);
  const tg = new THREE.CapsuleGeometry(R * 1.1, 0.36, 6, 16);
  geos.push(tg);
  const tm = new THREE.Mesh(tg, material);
  tm.position.y = 0.18 + R;
  thumb.add(tm);
  hand.add(thumb);

  return { hand, joints, thumb };
}

/**
 * 곤지곤지: 두 손이 박자에 맞춰 쥐었다 편다.
 * fist(0 펴기 ~ 1 쥐기) 와 pulse(센 박자 순간의 살짝 커짐) 는 페이서 박자와 같은 시점에 바뀐다.
 */
export function createHandsScene(colors: HandsColors, fist: Tween, pulse: Tween): SceneFactory {
  return ({ renderer, width, height }) => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);
    camera.position.set(0, 0.25, 5.6);
    camera.lookAt(0, 0.35, 0);

    scene.add(new THREE.HemisphereLight('#FFFFFF', colors.shade, 1.7));
    const key = new THREE.DirectionalLight('#FFFFFF', 1.6);
    key.position.set(2, 3, 5);
    scene.add(key);

    const geos: THREE.BufferGeometry[] = [];
    const material = new THREE.MeshStandardMaterial({ color: colors.skin, roughness: 0.85, metalness: 0 });
    const right = buildHand(material, geos);
    const left = buildHand(material, geos);
    right.hand.position.set(0.82, -0.25, 0);
    right.hand.rotation.set(0, -0.18, -0.08);
    left.hand.position.set(-0.82, -0.25, 0);
    left.hand.scale.x = -1;
    left.hand.rotation.set(0, 0.18, 0.08);
    const root = new THREE.Group();
    root.add(right.hand, left.hand);
    scene.add(root);

    // 화면이 좁으면 두 손이 모두 들어오도록 줄인다
    const fit = Math.min(1, (width / height) / 1.05);
    root.scale.setScalar(fit);

    return {
      frame(now) {
        const f = fist.value(now);
        const p = pulse.value(now);
        for (const h of [right, left]) {
          for (const j of h.joints) {
            j.base.rotation.x = f * 1.45;
            j.tip.rotation.x = f * 1.75;
          }
          h.thumb.rotation.set(f * 0.9, 0, -0.75 + f * 0.85);
        }
        root.scale.setScalar(fit * p);
        renderer.render(scene, camera);
      },
      dispose() {
        geos.forEach((g) => g.dispose());
        material.dispose();
      },
    };
  };
}
