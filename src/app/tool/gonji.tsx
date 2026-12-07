import { Redirect } from 'expo-router';

/** 이전 링크로 들어와도 제거된 도구를 실행하지 않는다. */
export default function GonjiScreen() {
  return <Redirect href="/(tabs)/calm" />;
}
