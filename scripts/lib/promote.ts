// 승격: reviewStatus 줄만 verified 로 바꾸고 verifiedAt 을 그 바로 아래에 넣는다. 나머지 바이트는 그대로 둔다.

/**
 * 자동 승격 조건. AI 가 만든 초안이 사람 검수 없이 `verified`(색인·광고·사이트맵 노출)로
 * 넘어가지 않도록, 운영자가 프런트매터에 `reviewApproved: true` 를 남긴 레시피만 승격한다.
 */
export function isApprovedForPromotion(frontmatter: Record<string, unknown> | null | undefined): boolean {
  return frontmatter?.reviewApproved === true;
}

/** `--promote` 가 이 레시피를 승격해도 되는지. (draft + 검수 통과 + 운영자 승인) */
export function canPromote(report: { status: string; verdict: string }, frontmatter: Record<string, unknown> | null | undefined): boolean {
  return report.status === 'draft' && report.verdict === 'pass' && isApprovedForPromotion(frontmatter);
}

/** 프런트매터 영역(첫 `---` 줄 ~ 다음 `---` 줄)의 줄 인덱스 범위를 찾는다. */
function frontmatterRange(lines: string[]): { start: number; end: number } | null {
  if (!/^---[ \t]*\r?$/.test(lines[0] ?? '')) return null;
  for (let i = 1; i < lines.length; i++) if (/^---[ \t]*\r?$/.test(lines[i])) return { start: 1, end: i };
  return null;
}

export function promoteSource(text: string, verifiedAt: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(verifiedAt)) throw new Error(`verifiedAt 형식 오류: ${verifiedAt}`);
  const lines = text.split('\n'); // 각 줄 끝의 \r 은 그대로 유지된다
  const range = frontmatterRange(lines);
  if (!range) throw new Error('프런트매터를 찾을 수 없습니다');

  const statusIdx = lines.findIndex((l, i) => i >= range.start && i < range.end && /^reviewStatus:/.test(l));
  if (statusIdx === -1) throw new Error('reviewStatus 줄을 찾을 수 없습니다');
  const eol = lines[statusIdx].endsWith('\r') ? '\r' : '';

  // 기존 verifiedAt 줄은 제거하고(여러 줄 값이 아닌 단일 줄만) 새로 넣는다.
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (i === statusIdx) {
      out.push(`reviewStatus: verified${eol}`, `verifiedAt: ${verifiedAt}${eol}`);
    } else if (i >= range.start && i < range.end && /^verifiedAt:/.test(lines[i])) {
      continue;
    } else {
      out.push(lines[i]);
    }
  }
  return out.join('\n');
}
