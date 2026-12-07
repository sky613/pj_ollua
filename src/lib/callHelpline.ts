import { Alert, Linking } from 'react-native';

import type { Helpline } from '@/config/helplines';

/** 도움받을 곳 전화 연결. 열 수 없으면 번호를 알려 준다 */
export async function callHelpline(h: Helpline) {
  const url = `tel:${h.dial}`;
  try {
    const ok = await Linking.canOpenURL(url);
    if (!ok) throw new Error('unsupported');
    await Linking.openURL(url);
  } catch {
    Alert.alert('전화 연결을 열 수 없어요', `이 번호로 직접 전화해 주세요: ${h.number}`);
  }
}
