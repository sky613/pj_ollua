import * as THREE from 'three';

import { NOISE_GLSL } from './glsl';
import type { SceneFactory } from './GLScene';
import type { Tween } from './tween';

export interface FoamCupColors {
  rim: string;
  coffee: string;
  foam: string;
}

/** 거품 최대 반지름 (컵 지름 = 2). 2D 컵의 CIRCLE / CUP 비율과 같다 */
export const FOAM_MAX = 0.886;

const FOAM_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uFoam;
uniform vec3 uCrema;
varying vec2 vPos;
${NOISE_GLSL}
// 가장 가까운 셀 중심까지 거리: 작은 기포 무늬
float bubbles(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float d = 1.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 o = vec2(hash(i + g), hash(i + g + 17.0));
      d = min(d, length(g + o - f));
    }
  }
  return d;
}
void main() {
  float r = length(vPos);
  // 가장자리가 천천히 일렁인다 (각도 대신 단위원 좌표로 noise 를 읽어 이음매가 없다)
  vec2 dir = r > 0.0 ? vPos / r : vec2(1.0, 0.0);
  float edge = 0.975 + 0.02 * noise(dir * 1.6 + vec2(uTime * 0.35, 7.0));
  float alpha = 1.0 - smoothstep(edge - 0.025, edge, r);
  float b = bubbles(vPos * 22.0 + vec2(uTime * 0.03, 0.0));
  float rimLine = smoothstep(0.4, 0.5, b) * 0.035;
  // 가장자리로 갈수록 크레마(카멜) 빛이 비친다
  float crema = smoothstep(0.6, 1.0, r) * 0.32;
  float grain = 0.05 * fbm(vPos * 5.0 + uTime * 0.02);
  vec3 col = mix(uFoam, uCrema, clamp(crema + rimLine + grain, 0.0, 1.0));
  gl_FragColor = vec4(col, alpha);
}
`;

const FOAM_VERT = /* glsl */ `
varying vec2 vPos;
void main() {
  vPos = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/**
 * 위에서 본 컵: 카멜 테두리, 안쪽 흰 입술, 커피, 그리고 들이쉬면 테두리까지 차오르는 거품.
 * foam tween 값(0.62~1)은 숨쉬기 단계와 같은 시점에 바뀐다.
 */
export function createFoamCupScene(colors: FoamCupColors, foam: Tween): SceneFactory {
  return ({ renderer, width, height }) => {
    const scene = new THREE.Scene();
    const aspect = width / height;
    const camera = new THREE.OrthographicCamera(-aspect, aspect, 1, -1, 0.1, 10);
    camera.position.z = 5;

    const rimGeo = new THREE.RingGeometry(0.93, 1, 128);
    const rim = new THREE.Mesh(rimGeo, new THREE.MeshBasicMaterial({ color: colors.rim }));
    const lipGeo = new THREE.RingGeometry(0.915, 0.93, 128);
    const lip = new THREE.Mesh(lipGeo, new THREE.MeshBasicMaterial({ color: colors.foam, transparent: true, opacity: 0.55 }));
    const coffeeGeo = new THREE.CircleGeometry(0.915, 128);
    const coffee = new THREE.Mesh(coffeeGeo, new THREE.MeshBasicMaterial({ color: colors.coffee }));
    const foamGeo = new THREE.CircleGeometry(1, 128);
    const foamMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uFoam: { value: new THREE.Color(colors.foam) },
        uCrema: { value: new THREE.Color(colors.rim) },
      },
      vertexShader: FOAM_VERT,
      fragmentShader: FOAM_FRAG,
      transparent: true,
    });
    const foamMesh = new THREE.Mesh(foamGeo, foamMat);
    coffee.position.z = 0;
    foamMesh.position.z = 0.1;
    lip.position.z = 0.2;
    rim.position.z = 0.2;
    scene.add(coffee, foamMesh, lip, rim);

    return {
      frame(now) {
        const r = FOAM_MAX * foam.value(now);
        foamMesh.scale.set(r, r, 1);
        foamMat.uniforms.uTime.value = now / 1000;
        renderer.render(scene, camera);
      },
      dispose() {
        [rimGeo, lipGeo, coffeeGeo, foamGeo].forEach((g) => g.dispose());
        [rim.material, lip.material, coffee.material, foamMat].forEach((m) => m.dispose());
      },
    };
  };
}
