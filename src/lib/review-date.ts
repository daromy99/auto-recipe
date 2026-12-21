// 레시피 '검수일'. frontmatter 의 verifiedAt 만 쓰고, 없으면 날짜를 만들지 않고 '검수 전'이라고 적는다.
// 상세 화면 하단 '실행 환경 및 비용'의 검수 정보에 쓴다(목록 카드는 dodonext-hq #92 이후 핵심 4요소만 보여 준다).
import { formatDotted } from './date';
import { t } from '../i18n/ui';
import type { Lang } from '../i18n';

export interface ReviewDateSource {
  reviewStatus: 'draft' | 'verified';
  verifiedAt?: string;
}

export function reviewDateLabel(recipe: ReviewDateSource, lang: Lang = 'ko'): string {
  if (recipe.reviewStatus === 'verified' && recipe.verifiedAt) {
    return t(lang, 'guides.reviewedOn', { date: formatDotted(recipe.verifiedAt) });
  }
  return t(lang, 'guides.notReviewed');
}
