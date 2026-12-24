/** 탭 목록에서 키보드로 옮겨 갈 다음 탭 번호. 이동 키가 아니면 undefined. 양 끝에서는 반대쪽으로 돈다. */
export function nextTabIndex(key: string, current: number, count: number): number | undefined {
  if (count < 1) return undefined;
  if (key === 'ArrowRight') return (current + 1) % count;
  if (key === 'ArrowLeft') return (current - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return undefined;
}
