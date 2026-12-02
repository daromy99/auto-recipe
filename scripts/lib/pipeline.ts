// 레시피 한 편에 대한 검증 파이프라인(기계 → 링크 → AI). 외부 의존(fetch, Gemini, 캐시)은 모두 주입한다.
import { checkRecipeText, type Check } from './recipe';
import { checkLinks, extractLinks, type LinkResult } from './links';
import { buildReviewPrompt, parseReviewResponse, REVIEW_PROMPT_VERSION, type ReviewIssue } from './ai-review';
import { contentHash, lookupCache, type VerifyCache } from './cache';
import { QuotaStop, type GeminiClient } from '../ai/gemini';

export type AiState =
  | { state: 'pass' | 'fail'; cached: boolean; issues: ReviewIssue[]; detail?: string }
  | { state: 'skipped'; reason: string; issues: ReviewIssue[] };

export interface RecipeReport {
  slug: string;
  /** 현재 파일의 reviewStatus (알 수 없으면 'unknown'). */
  status: 'draft' | 'verified' | 'unknown';
  machine: Check[];
  /** null 이면 확인하지 않음(offline 이거나 기계 검증 실패). */
  links: LinkResult[] | null;
  ai: AiState;
  /** pass: 모두 통과 / fail: 하나라도 실패 / incomplete: 실패는 없으나 AI 검수를 못 해 승격 불가. */
  verdict: 'pass' | 'fail' | 'incomplete';
  promoted?: boolean;
}

export interface PipelineContext {
  mode: 'offline' | 'online';
  fetch?: typeof fetch;
  /** 키가 없으면 null. */
  gemini: GeminiClient | null;
  cache: VerifyCache;
  now: () => Date;
  /** 실행 중 상태. */
  state: { quotaStopped: boolean; cacheDirty: boolean };
}

export function linkFailures(links: LinkResult[] | null): LinkResult[] {
  return (links ?? []).filter((l) => l.status === 'fail');
}

export async function verifyRecipe(slug: string, text: string, ctx: PipelineContext): Promise<RecipeReport> {
  const machine = checkRecipeText(slug, text);
  const rawStatus = machine.frontmatter?.reviewStatus;
  const status = rawStatus === 'verified' || rawStatus === 'draft' ? rawStatus : 'unknown';
  const report: RecipeReport = {
    slug,
    status,
    machine: machine.errors,
    links: null,
    ai: { state: 'skipped', reason: 'offline', issues: [] },
    verdict: 'fail',
  };

  if (machine.errors.length > 0) {
    report.ai = { state: 'skipped', reason: 'skipped: 기계 검증 실패', issues: [] };
    return report;
  }
  if (ctx.mode === 'offline') {
    report.verdict = 'pass';
    return report;
  }

  // 링크
  report.links = await checkLinks(extractLinks(machine.body), { fetch: ctx.fetch });

  // AI (캐시 → Gemini)
  const fm = machine.frontmatter!;
  const hash = contentHash(fm, machine.body);
  const hit = lookupCache(ctx.cache, slug, hash, { version: REVIEW_PROMPT_VERSION, model: ctx.gemini?.model });
  if (hit) {
    report.ai = { state: hit.aiPass ? 'pass' : 'fail', cached: true, issues: hit.issues, ...(hit.detail ? { detail: hit.detail } : {}) };
  } else if (ctx.state.quotaStopped) {
    report.ai = { state: 'skipped', reason: 'skipped: quota', issues: [] };
  } else if (!ctx.gemini) {
    report.ai = { state: 'skipped', reason: 'skipped: GEMINI_API_KEY not set', issues: [] };
  } else {
    try {
      const raw = await ctx.gemini.generate(
        buildReviewPrompt({ title: String(fm.title ?? ''), description: String(fm.description ?? ''), body: machine.body }),
        { json: true, temperature: 0 },
      );
      const parsed = parseReviewResponse(raw);
      if (!parsed.ok) {
        report.ai = { state: 'fail', cached: false, issues: [], detail: `${parsed.reason}: ${parsed.detail}` };
      } else {
        report.ai = { state: parsed.pass ? 'pass' : 'fail', cached: false, issues: parsed.issues, ...(parsed.detail ? { detail: parsed.detail } : {}) };
        ctx.cache[slug] = {
          hash,
          aiPass: parsed.pass,
          issues: parsed.issues,
          model: ctx.gemini.model,
          checkedAt: ctx.now().toISOString(),
          reviewerVersion: REVIEW_PROMPT_VERSION,
          ...(parsed.detail ? { detail: parsed.detail } : {}),
        };
        ctx.state.cacheDirty = true;
      }
    } catch (e) {
      if (e instanceof QuotaStop) {
        ctx.state.quotaStopped = true;
        report.ai = { state: 'skipped', reason: 'skipped: quota', issues: [] };
      } else {
        report.ai = { state: 'skipped', reason: `skipped: AI 호출 오류 (${(e as Error).message.slice(0, 120)})`, issues: [] };
      }
    }
  }

  if (linkFailures(report.links).length > 0 || report.ai.state === 'fail') report.verdict = 'fail';
  else if (report.ai.state === 'skipped') report.verdict = 'incomplete';
  else report.verdict = 'pass';
  return report;
}
