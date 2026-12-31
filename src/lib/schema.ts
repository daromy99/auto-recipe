import { z } from 'astro/zod';
import { GOALS, LEVELS, TOOLS, TOPICS } from './taxonomy';

// YAML 은 따옴표 없는 2026-11-29 를 Date 로 파싱하므로 문자열로 되돌린 뒤 검증한다.
const ymd = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD 형식이어야 합니다'),
);

export const RecipeSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1).max(160),
    tools: z.array(z.enum(TOOLS)).min(1),
    level: z.enum(LEVELS),
    goals: z.array(z.enum(GOALS)).min(1),
    // 사용자 언어 기준 주제(여러 개 허용). 첫 번째가 대표 주제다.
    topics: z.array(z.enum(TOPICS)).min(1),
    // 같은 흐름의 레시피 묶음(budget·card·writing·persona·desktop·digest). 2편 이상인 묶음만 쓴다.
    series: z.string().min(1).max(40).optional(),
    reviewStatus: z.enum(['draft', 'verified']),
    verifiedAt: ymd.optional(),
    // 운영자가 "이 초안은 내가 검수했으니 자동 승격해도 된다"고 남기는 표시. 없으면 승격되지 않는다.
    reviewApproved: z.boolean().optional(),
    updatedAt: ymd,
    estimatedMinutes: z.number().int().positive().optional(),
    prerequisites: z.array(z.string()).default([]),
    monthlyCost: z.string().min(1).max(20),
    // 실행 비용 등급. 도구 목록(src/data/tools.json)으로 유추한 값이 실제와 다를 때만 적는다.
    // 없으면 src/lib/access.ts 가 도구 pricing 으로 정한다.
    accessCost: z.enum(['free', 'paid']).optional(),
    // 이 레시피만의 비용 예외 설명 (예: "Claude Code 구독이 이미 있어야 합니다").
    accessNote: z.string().min(1).max(120).optional(),
    alwaysOnPc: z.boolean(),
    requiredAccounts: z.array(z.string().min(1)).min(1),
    featured: z.boolean().default(false),
    // 'beginner' = 입문 가이드(/guides), 'dev' = 개발자용(/dev). 생략하면 dev.
    track: z.enum(['beginner', 'dev']).default('dev'),
    // ── 표준 9요소 템플릿(선택). 없으면 기존 7섹션 레시피로 동작한다. ──
    // 'longform' = 프롬프트 템플릿과 구분되는 심층 비교·실전 실패기 가이드(① 한눈에 보는 결론 ~ ⑨ 함께 보면 좋은 가이드).
    template: z.enum(['nine', 'longform']).optional(),
    // ① 해결할 문제 한 줄
    problem: z.string().min(1).max(160).optional(),
    // ② 예상 결과 한 줄
    outcome: z.string().min(1).max(160).optional(),
    // ④ 개인정보 보호 팁(가명·임의 수치 안내) 한 줄
    privacyTip: z.string().min(1).max(220).optional(),
    // ⑧ 한계·주의사항 목록
    limits: z.array(z.string().min(1).max(160)).min(1).max(5).optional(),
    // ⑨ 관련 레시피 slug (실제 존재하는 레시피)
    relatedSlugs: z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)).max(4).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.reviewStatus === 'verified' && !v.verifiedAt) {
      ctx.addIssue({ code: 'custom', path: ['verifiedAt'], message: 'reviewStatus: verified 이면 verifiedAt 이 필요합니다' });
    }
    if (v.template === 'longform') {
      if (!v.problem) ctx.addIssue({ code: 'custom', path: ['problem'], message: 'template: longform 이면 problem 이 필요합니다' });
      if (!v.outcome) ctx.addIssue({ code: 'custom', path: ['outcome'], message: 'template: longform 이면 outcome 이 필요합니다' });
      if (!v.limits || v.limits.length === 0) ctx.addIssue({ code: 'custom', path: ['limits'], message: 'template: longform 이면 limits 가 1개 이상 필요합니다' });
      if (!v.relatedSlugs || v.relatedSlugs.length < 2) ctx.addIssue({ code: 'custom', path: ['relatedSlugs'], message: 'template: longform 이면 relatedSlugs 가 2개 이상 필요합니다' });
    }
  });

export type Recipe = z.infer<typeof RecipeSchema>;
