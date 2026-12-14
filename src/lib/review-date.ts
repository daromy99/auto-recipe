// 카드에 적는 '검수일'. frontmatter 의 verifiedAt 만 쓰고, 없으면 날짜를 만들지 않고 '검수 전'이라고 적는다.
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
