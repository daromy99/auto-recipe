// 레시피 하단 피드백 박스: 👍 / 오류 제보 → POST /api/feedback.

type Kind = 'up' | 'issue';

const MESSAGES = {
  upOk: '고맙습니다! 반영했어요.',
  issueOk: '제보가 접수되었습니다. 고맙습니다.',
  rate: '잠시 후 다시 시도해 주세요.',
  unavailable: '지금은 제보를 받을 수 없어요.',
  empty: '내용을 한 줄 적어 주세요.',
  already: '이미 눌러 주셨어요. 고맙습니다!',
} as const;

const storageKey = (slug: string) => `feedback:up:${slug}`;

function readFlag(slug: string): boolean {
  try {
    return localStorage.getItem(storageKey(slug)) === '1';
  } catch {
    return false;
  }
}
function writeFlag(slug: string) {
  try {
    localStorage.setItem(storageKey(slug), '1');
  } catch {
    /* 저장소를 못 써도 동작에는 영향 없음 */
  }
}

/** 상태 코드를 사용자 문구로. null 이면 성공. */
export function messageForStatus(status: number): string | null {
  if (status >= 200 && status < 300) return null;
  if (status === 429) return MESSAGES.rate;
  return MESSAGES.unavailable;
}

async function send(payload: { slug: string; kind: Kind; message?: string; website?: string }): Promise<number> {
  try {
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.status;
  } catch {
    return 0;
  }
}

function init(root: HTMLElement) {
  const slug = root.dataset.slug ?? '';
  const up = root.querySelector<HTMLButtonElement>('[data-feedback-up]');
  const toggle = root.querySelector<HTMLButtonElement>('[data-feedback-issue-toggle]');
  const form = root.querySelector<HTMLFormElement>('[data-feedback-form]');
  const status = root.querySelector<HTMLElement>('[data-feedback-status]');
  const counter = root.querySelector<HTMLElement>('[data-feedback-count]');
  if (!slug || !up || !toggle || !form || !status) return;
  const input = form.querySelector<HTMLInputElement>('input[name="message"]')!;
  const honeypot = form.querySelector<HTMLInputElement>('input[name="website"]')!;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;

  const say = (text: string) => {
    status.textContent = text;
  };

  if (readFlag(slug)) {
    up.disabled = true;
    say(MESSAGES.already);
  }

  up.addEventListener('click', async () => {
    if (up.disabled) return;
    up.disabled = true;
    const code = await send({ slug, kind: 'up' });
    const err = messageForStatus(code);
    if (err) {
      up.disabled = false;
      say(err);
      return;
    }
    writeFlag(slug);
    say(MESSAGES.upOk);
  });

  toggle.addEventListener('click', () => {
    const open = form.hidden;
    form.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) input.focus();
  });

  input.addEventListener('input', () => {
    if (counter) counter.textContent = String([...input.value].length);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const message = input.value.trim();
    if (!message) {
      say(MESSAGES.empty);
      return;
    }
    submit.disabled = true;
    const code = await send({ slug, kind: 'issue', message, website: honeypot.value });
    submit.disabled = false;
    const err = messageForStatus(code);
    if (err) {
      say(err);
      return;
    }
    input.value = '';
    if (counter) counter.textContent = '0';
    form.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    say(MESSAGES.issueOk);
  });
}

document.querySelectorAll<HTMLElement>('[data-feedback]').forEach(init);
