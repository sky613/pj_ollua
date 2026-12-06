import * as THREE from 'three';

import { NOISE_GLSL } from './glsl';
import type { SceneFactory } from './GLScene';

export interface SteamColors {
  rim: string;
  coffee: string;
  steam: string;
}

const STEAM_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const STEAM_FRAG = /* glsl */ `
uniform float uTime;
uniform float uSeed;
uniform vec3 uColor;
varying vec2 vUv;
${NOISE_GLSL}
void main() {
  float y = vUv.y;
  // 위로 갈수록 옆으로 흔들리고 넓어지는 한 가닥
  float cx = 0.5 + sin(y * 4.0 + uTime * 0.35 + uSeed) * 0.08 * y + (fbm(vec2(y * 2.0, uTime * 0.08 + uSeed)) - 0.5) * 0.22 * y;
  float w = 0.05 + 0.2 * y;
  float body = 1.0 - smoothstep(0.0, 1.0, abs(vUv.x - cx) / w);
  float n = fbm(vec2(vUv.x * 3.0 + uSeed, y * 4.0 - uTime * 0.18));
  float a = body * n * smoothstep(0.0, 0.12, y) * pow(1.0 - y, 1.3) * 0.8;
  gl_FragColor = vec4(uColor, a);
}
`;

/** 명상 중 보는 장면: 비스듬히 본 컵 위로 김 세 가닥이 천천히 오른다. */
export function createSteamScene(colors: SteamColors): SceneFactory {
  return ({ renderer, width, height }) => {
    const scene = new THREE.Scene();
    const aspect = width / height;
    const camera = new THREE.OrthographicCamera(-aspect, aspect, 1, -1, 0.1, 10);
    camera.position.z = 5;

    // 컵 윗면을 비스듬히: 타원 테두리 + 커피
    const cupY = -0.72;
    const cupW = Math.min(0.55, aspect * 0.42);
    const rimGeo = new THREE.RingGeometry(0.88, 1, 96);
    const rim = new THREE.Mesh(rimGeo, new THREE.MeshBasicMaterial({ color: colors.rim }));
    const coffeeGeo = new THREE.CircleGeometry(0.88, 96);
    const coffee = new THREE.Mesh(coffeeGeo, new THREE.MeshBasicMaterial({ color: colors.coffee }));
    for (const m of [rim, coffee]) {
      m.scale.set(cupW, cupW * 0.32, 1);
      m.position.set(0, cupY, 0);
    }
    rim.position.z = 0.1;
    scene.add(coffee, rim);

    const steamGeo = new THREE.PlaneGeometry(1, 1);
    const wisps = [-0.18, 0.02, 0.2].map((dx, i) => {
      const mat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uSeed: { value: i * 3.7 + 1.3 }, uColor: { value: new THREE.Color(colors.steam) } },
        vertexShader: STEAM_VERT,
        fragmentShader: STEAM_FRAG,
        transparent: true,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(steamGeo, mat);
      const h = 1.55 - i * 0.12;
      mesh.scale.set(cupW * 1.4, h, 1);
      mesh.position.set(dx * cupW * 2, cupY + h / 2, 0.2 + i * 0.01);
      scene.add(mesh);
      return mat;
    });

    return {
      frame(now) {
        const t = now / 1000;
        for (const w of wisps) w.uniforms.uTime.value = t;
        renderer.render(scene, camera);
      },
      dispose() {
        [rimGeo, coffeeGeo, steamGeo].forEach((g) => g.dispose());
        [rim.material, coffee.material, ...wisps].forEach((m) => m.dispose());
      },
    };
  };
}
