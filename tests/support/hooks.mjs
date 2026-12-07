// node:test 용 module hook. 앱 코드와 같은 import 규칙을 Node 에서 쓰게 한다.
// - '@/x' → src/x  (tsconfig paths)
// - 확장자 없는 상대 경로 → .ts / .tsx / index.ts
// - .ts 파일은 ESM + type stripping 으로 읽는다
import { existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SRC = new URL('../../src/', import.meta.url);
const EXTS = ['.ts', '.tsx', '/index.ts'];

function tryFile(url) {
  const p = fileURLToPath(url);
  if (existsSync(p) && statSync(p).isFile()) return url;
  for (const ext of EXTS) {
    const candidate = new URL(url.href + ext);
    if (existsSync(fileURLToPath(candidate))) return candidate;
  }
  return null;
}

export async function resolve(specifier, context, next) {
  let base = null;
  if (specifier.startsWith('@/')) base = new URL(specifier.slice(2), SRC);
  else if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL?.startsWith('file:'))
    base = new URL(specifier, context.parentURL);
  if (base) {
    const found = tryFile(base);
    if (found) return { url: found.href, shortCircuit: true };
  }
  return next(specifier, context);
}

export async function load(url, context, next) {
  if (url.startsWith('file:') && url.endsWith('.ts')) {
    return next(url, { ...context, format: 'module-typescript' });
  }
  return next(url, context);
}
