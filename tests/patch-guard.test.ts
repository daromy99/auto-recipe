import { describe, expect, it } from 'vitest';
import { applyPatch, buildAllowlist, collectSourceUrls, hostOf, MAX_EDITS } from '../scripts/lib/patch-guard';

const ALLOWED = new Set(['docs.example.com', 'code.claude.com']);
const ctx = { allowedHosts: ALLOWED, today: '2026-12-01' };

const filler = '이 문장은 본문 길이를 늘리기 위한 설명입니다. '.repeat(40);
const source = [
  '---',
  'title: "테스트"',
  'description: "설명"',
  'reviewStatus: verified',
  'verifiedAt: 2026-11-29',
  'updatedAt: 2026-11-29',
  '---',
  '',
  '## ① 한눈에 요약',
  '',
  `명령은 foo --bar 입니다. ${filler}`,
  '',
  '### 세부',
  '',
  '옵션 abc 를 쓰세요. [문서](https://docs.example.com/a) 참고.',
  '',
  '```bash',
  '# 주석 제목처럼 보이는 줄',
  'foo --bar',
  '```',
  '',
].join('\n');

const good = { find: '명령은 foo --bar 입니다.', replace: '명령은 foo --baz 입니다.', reason: '옵션명 수정', evidenceUrl: 'https://docs.example.com/a' };

function reasons(edits: unknown, src = source): string[] {
  const r = applyPatch(src, edits, ctx);
  return r.ok ? [] : r.reasons;
}

describe('patch-guard', () => {
  it('정상 패치: 본문만 바뀌고 updatedAt 만 오늘로', () => {
    const r = applyPatch(source, [good], ctx);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.text).toContain('foo --baz');
    expect(r.text).toContain('updatedAt: 2026-12-01');
    expect(r.text).toContain('reviewStatus: verified');
    expect(r.text).toContain('verifiedAt: 2026-11-29');
    expect(r.text.replace('updatedAt: 2026-12-01', 'updatedAt: 2026-11-29').replace('foo --baz', 'foo --bar')).toBe(source);
  });
  it('이미 쓰인 호스트의 URL 은 허용', () => {
    const r = applyPatch(source, [{ ...good, replace: '명령은 [문서](https://code.claude.com/x) 의 foo 입니다.', evidenceUrl: 'https://code.claude.com/x' }], ctx);
    expect(r.ok).toBe(true);
  });
  it('프런트매터를 건드리면 거부', () => {
    const r = reasons([{ ...good, find: 'reviewStatus: verified', replace: 'reviewStatus: draft' }]);
    expect(r.join()).toContain('프런트매터');
  });
  it('find 가 0번 또는 2번 이상이면 거부', () => {
    expect(reasons([{ ...good, find: '없는 문장' }]).join()).toContain('정확히 1번');
    expect(reasons([{ ...good, find: 'foo --bar' }]).join()).toContain('2번');
  });
  it('변경량이 15% 를 넘으면 거부', () => {
    const r = reasons([{ ...good, find: filler.trim(), replace: '' }]);
    expect(r.join()).toContain('15%');
  });
  it('제목이 삭제·변경되면 거부, 코드 펜스 안의 # 줄은 제목이 아님', () => {
    expect(reasons([{ ...good, find: '### 세부', replace: '세부' }]).join()).toContain('제목');
    expect(reasons([{ ...good, find: '### 세부', replace: '### 다른 제목' }]).join()).toContain('제목');
    expect(applyPatch(source, [{ ...good, find: '# 주석 제목처럼 보이는 줄', replace: '# 다른 주석' }], ctx).ok).toBe(true);
  });
  it('허용 목록 밖 URL 을 추가하면 거부', () => {
    expect(reasons([{ ...good, replace: '명령은 https://evil.test/x 입니다.' }]).join()).toContain('evil.test');
  });
  it('evidenceUrl 이 없거나 허용 밖이면 거부', () => {
    expect(reasons([{ ...good, evidenceUrl: undefined }]).join()).toContain('evidenceUrl');
    expect(reasons([{ ...good, evidenceUrl: 'https://evil.test/doc' }]).join()).toContain('evidenceUrl');
  });
  it('콘텐츠 안전 검사에 걸리면 거부', () => {
    expect(reasons([{ ...good, replace: '명령은 문의 someone@gmail.com 입니다.' }]).join()).toContain('콘텐츠 안전');
  });
  it('원문에 없던 광고성 단어는 거부, 이미 있던 단어는 허용', () => {
    expect(reasons([{ ...good, replace: '명령은 광고 foo 입니다.' }]).join()).toContain('광고');
    expect(reasons([{ ...good, replace: '명령은 affiliate foo 입니다.' }]).join()).toContain('affiliate');
    const withWord = source.replace('옵션 abc', '제휴 옵션 abc');
    expect(applyPatch(withWord, [{ ...good, replace: '명령은 제휴 foo 입니다.' }], ctx).ok).toBe(true);
  });
  it('편집이 8개를 넘으면 거부', () => {
    const many = Array.from({ length: MAX_EDITS + 1 }, () => good);
    expect(reasons(many).join()).toContain('8개');
  });
  it('형식 오류', () => {
    expect(reasons('x').join()).toContain('배열');
    expect(reasons([{ find: '', replace: 'a' }]).join()).toContain('문자열');
  });
  it('HTML/스크립트성 내용은 거부', () => {
    expect(reasons([{ ...good, replace: '<script>alert(1)</script>' }]).join()).toContain('HTML');
  });
});

describe('허용 호스트 목록', () => {
  it('tools / pricing / 레시피 본문에서 모은다', () => {
    const set = buildAllowlist({
      tools: { a: { url: 'https://Tool.example.com/x' }, b: {} },
      pricingUrls: collectSourceUrls({ m: [{ sourceUrl: 'https://price.example.com/p' }] }),
      recipeTexts: ['보세요 https://docs.example.org/a). 끝'],
    });
    expect([...set].sort()).toEqual(['docs.example.org', 'price.example.com', 'tool.example.com']);
    expect(hostOf('not a url')).toBeNull();
    expect(hostOf('ftp://x.example.com')).toBeNull();
  });
});
