import { Tabs } from 'expo-router';

import { NavPill } from '@/components/NavPill';
import { setFabCompact } from '@/lib/fabState';

export default function TabLayout() {
  return (
    <Tabs
      // 탭을 옮기면 숨쉬기 버튼 글자를 다시 펼친다
      screenListeners={{ focus: () => setFabCompact(false) }}
      // 풍경이 탭바 뒤까지 보이도록 탭바는 화면 위에 뜬 유리 알약으로 그린다
      tabBar={(props) => <NavPill {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}>
      {/* 탭 이름은 옆 사람이 봐도 용도가 드러나지 않는 말로 쓴다 (PRODUCT.md 원칙 1) */}
      <Tabs.Screen name="home" options={{ title: '홈' }} />
      <Tabs.Screen name="calm" options={{ title: '쉬어가기' }} />
      {/* 이겨낸 이야기는 내용이 준비될 때까지 탭에서 숨긴다 (NavPill 의 TABS 에 없음) */}
      <Tabs.Screen name="stories" options={{ href: null }} />
      <Tabs.Screen name="me" options={{ title: '나' }} />
    </Tabs>
  );
}
