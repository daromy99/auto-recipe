// 무료 툴 목록의 단일 소스 (툴 목록 페이지와 llms.txt 가 함께 쓴다).
export interface FreeTool {
  href: string;
  name: string;
  desc: string;
}

export const FREE_TOOLS: FreeTool[] = [
  {
    href: '/tools/ai-cost-calculator',
    name: 'AI API 비용 계산기',
    desc: '프롬프트·응답 글자 수와 하루 호출 횟수를 넣으면 모델별 월 비용(USD·원)을 비교해 줍니다. 입력값은 브라우저 안에서만 계산됩니다.',
  },
  {
    href: '/tools/cron-kst',
    name: 'KST → UTC Cron 변환기',
    desc: '한국 시간 기준 실행 일정을 GitHub Actions의 UTC cron 식과 YAML 스니펫으로 바꾸고, 다음 실행 시각을 미리 보여 줍니다.',
  },
  {
    href: '/tools/token-counter',
    name: '텍스트·프롬프트 토큰 계산기',
    desc: '붙여 넣은 글을 한글·영문·기호별로 세어 토큰 수를 추정하고, 모델별 요청 1회·월 비용을 비교해 줍니다. 입력한 텍스트는 브라우저 밖으로 나가지 않습니다.',
  },
  {
    href: '/tools/robots-generator',
    name: 'robots.txt & AI 크롤러 설정 생성기',
    desc: 'GPTBot·ClaudeBot 같은 AI 크롤러를 학습용·검색용·사용자 요청용으로 나눠 허용·차단을 고르고 robots.txt를 만들어 복사합니다.',
  },
];
