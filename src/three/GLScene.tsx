import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform, StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import * as THREE from 'three';

export interface SceneContext {
  renderer: THREE.WebGLRenderer;
  /** drawing buffer 크기 (px) */
  width: number;
  height: number;
}

export interface SceneHandle {
  /** 매 프레임 호출된다. renderer.render 까지 여기서 한다 */
  frame(now: number): void;
  dispose(): void;
}

export type SceneFactory = (ctx: SceneContext) => SceneHandle;

interface GLSceneProps {
  factory: SceneFactory;
  /** false 면 렌더 루프를 멈추고 마지막 프레임을 둔다 (일시정지, 배터리) */
  active: boolean;
  /** 지우기 색. 투명 대신 뒤 배경과 같은 색으로 칠한다 (Android 투명 GLView 회피) */
  background: string;
  /** GL 을 쓸 수 없거나 초기화에 실패하면 대신 보여 줄 2D 화면 */
  fallback: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** 배터리를 위해 30fps 로 제한 */
const FRAME_MS = 1000 / 30;

function webglAvailable(): boolean {
  if (Platform.OS !== 'web') return true;
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

interface Loop {
  raf: number;
  last: number;
  running: boolean;
  render: ((now: number) => void) | null;
  dispose: (() => void) | null;
}

/**
 * expo-gl 위에 three.js 장면 하나를 띄운다.
 * - 크기를 잰 뒤 GLView 를 만들고, 실패하면 fallback 을 보여 준다
 * - active 가 false 이거나 앱이 백그라운드면 루프를 멈춘다
 */
export function GLScene({ factory, active, background, fallback, style }: GLSceneProps) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [failed, setFailed] = useState(() => !webglAvailable());
  const [ready, setReady] = useState(false);
  const loop = useRef<Loop>({ raf: 0, last: 0, running: false, render: null, dispose: null });

  const start = () => {
    const l = loop.current;
    if (l.running || !l.render) return;
    l.running = true;
    const tick = (now: number) => {
      if (!l.running) return;
      l.raf = requestAnimationFrame(tick);
      if (now - l.last < FRAME_MS - 2) return;
      l.last = now;
      l.render?.(now);
    };
    l.raf = requestAnimationFrame(tick);
  };

  const stop = () => {
    const l = loop.current;
    l.running = false;
    cancelAnimationFrame(l.raf);
  };

  useEffect(() => {
    if (!ready) return;
    if (active && AppState.currentState === 'active') start();
    else stop();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && active) start();
      else stop();
    });
    return () => {
      sub.remove();
      stop();
    };
  }, [active, ready]);

  useEffect(() => {
    const l = loop.current;
    return () => {
      l.running = false;
      cancelAnimationFrame(l.raf);
      l.render = null;
      l.dispose?.();
      l.dispose = null;
    };
  }, []);

  const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
    try {
      const w = gl.drawingBufferWidth;
      const h = gl.drawingBufferHeight;
      // 네이티브에는 DOM canvas 가 없어 three 가 읽는 필드만 흉내 낸다
      const canvas =
        Platform.OS === 'web'
          ? (gl.canvas as HTMLCanvasElement)
          : ({
              width: w,
              height: h,
              clientWidth: w,
              clientHeight: h,
              style: {},
              addEventListener: () => {},
              removeEventListener: () => {},
            } as unknown as HTMLCanvasElement);
      const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true });
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      renderer.setClearColor(background, 1);
      const scene = factory({ renderer, width: w, height: h });
      const l = loop.current;
      l.render = (now) => {
        scene.frame(now);
        gl.endFrameEXP();
      };
      l.dispose = () => {
        scene.dispose();
        renderer.dispose();
      };
      l.render(performance.now());
      setReady(true);
    } catch {
      setFailed(true);
    }
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0 && !size) setSize({ w: width, h: height });
  };

  if (failed) return <View style={style}>{fallback}</View>;

  return (
    <View style={style} onLayout={onLayout} pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants">
      {size ? <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} /> : null}
    </View>
  );
}
