// 레시피 실행 비용 등급. "읽고 복사하는 데는 돈이 들지 않는다"와
// "실행에 유료 구독·API가 필요한가"를 화면에서 한눈에 구분하려고 쓴다.
//
// 원천은 두 곳뿐이다.
//  - src/data/tools.json 의 pricing (도구별 무료/무료 티어/유료)
//  - 레시피 frontmatter 의 accessCost·accessNote (도구만으로 판단이 어려운 예외만)
// 도구 목록으로 유추한 값이 실제 레시피와 다르면 frontmatter 로 덮어쓴다.
import toolsData from '../data/tools.json';
import type { CostLevel } from './filter';
import type { Tool } from './taxonomy';

/** 실행 비용 등급. free = 결제 없이 실행 가능, paid = 유료 구독이나 API 키가 필요. */
export type AccessTier = 'free' | 'paid';

/** tools.json 의 pricing 문자열을 등급으로 옮긴 값. */
export type ToolPricing = 'free' | 'free-tier' | 'paid';

export interface AccessInfo {
  tier: AccessTier;
  /** 유료 도구 (이미 구독 중이면 추가 결제 없음). */
  paidTools: Tool[];
  /** 무료 티어가 있어 한도 안에서는 0원인 도구. */
  freeTierTools: Tool[];
  /** 도구 전부가 무료인지 (무료 티어 포함 여부는 freeTierTools 로 구분). */
  allFree: boolean;
}

type ToolEntry = { pricing: string };
const table = toolsData as Record<string, ToolEntry>;

/** tools.json 의 pricing 표기(무료 / 무료 티어 있음 / 유료)를 등급으로 옮긴다. */
export function toolPricing(tool: Tool): ToolPricing {
  const pricing = table[tool]?.pricing ?? '무료';
  if (pricing === '유료') return 'paid';
  if (pricing === '무료 티어 있음') return 'free-tier';
  return 'free';
}

/**
 * 레시피 도구 목록으로 실행 비용 등급을 정한다.
 * - 유료 도구가 하나라도 있으면 paid (frontmatter accessCost 로 덮어쓸 수 있다).
 * - 그 밖에는 free. 무료 티어 도구는 freeTierTools 로 따로 알려 준다.
 */
export function accessFor(tools: Tool[], override?: AccessTier): AccessInfo {
  const paidTools: Tool[] = [];
  const freeTierTools: Tool[] = [];
  for (const tool of tools) {
    const pricing = toolPricing(tool);
    if (pricing === 'paid') paidTools.push(tool);
    else if (pricing === 'free-tier') freeTierTools.push(tool);
  }
  const tier: AccessTier = override ?? (paidTools.length > 0 ? 'paid' : 'free');
  return { tier, paidTools, freeTierTools, allFree: paidTools.length === 0 && freeTierTools.length === 0 };
}

/** 레시피 frontmatter(tools·accessCost)로 등급을 정한다. 카드·목록·상세가 같은 함수를 쓴다. */
export function accessForRecipe(recipe: { tools: Tool[]; accessCost?: AccessTier }): AccessInfo {
  return accessFor(recipe.tools, recipe.accessCost);
}

/** 목록 비용 필터 값. 무료 등급을 '완전 무료'와 '무료 한도 안에서 0원'으로 한 번 더 나눈다. */
export function costLevelFor(recipe: { tools: Tool[]; accessCost?: AccessTier }): CostLevel {
  const access = accessForRecipe(recipe);
  if (access.tier === 'paid') return 'paid';
  return access.allFree ? 'free' : 'free-tier';
}

/** 카드·목록에서 쓰는 한 줄 등급 표기 키. */
export function accessTierLabelKey(tier: AccessTier): 'cost.tierPaid' | 'cost.tierFree' {
  return tier === 'paid' ? 'cost.tierPaid' : 'cost.tierFree';
}
