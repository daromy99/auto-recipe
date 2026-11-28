import { describe, expect, it } from 'vitest';
import { collapseRuns, explainUtcCron, kstToUtcCron, nextRunsKst } from '../src/lib/cron';

describe('kstToUtcCron - daily', () => {
  it('KST 06:00 → 0 21 * * *', () => {
    expect(kstToUtcCron({ kind: 'daily', hour: 6, minute: 0 }).cron).toBe('0 21 * * *');
  });
  it('KST 10:30 → 30 1 * * *', () => {
    expect(kstToUtcCron({ kind: 'daily', hour: 10, minute: 30 }).cron).toBe('30 1 * * *');
  });
  it('KST 09:00 → UTC 00:00', () => {
    expect(kstToUtcCron({ kind: 'daily', hour: 9, minute: 0 }).cron).toBe('0 0 * * *');
  });
  it('정각이면 경고, 아니면 경고 없음', () => {
    expect(kstToUtcCron({ kind: 'daily', hour: 6, minute: 0 }).warnings.join(' ')).toContain('정각');
    expect(kstToUtcCron({ kind: 'daily', hour: 6, minute: 7 }).warnings).toEqual([]);
  });
  it('utcDescription 이 있다', () => {
    expect(kstToUtcCron({ kind: 'daily', hour: 6, minute: 7 }).utcDescription).toContain('UTC 21:07');
  });
});

describe('kstToUtcCron - weekly', () => {
  it('월요일 KST 06:00 → 일요일(0) UTC 21:00', () => {
    expect(kstToUtcCron({ kind: 'weekly', days: [1], hour: 6, minute: 0 }).cron).toBe('0 21 * * 0');
  });
  it('일요일 KST 08:00 → 토요일(6) UTC 23:00', () => {
    expect(kstToUtcCron({ kind: 'weekly', days: [0], hour: 8, minute: 15 }).cron).toBe('15 23 * * 6');
  });
  it('평일 KST 09:00 은 요일이 그대로이고 1-5 로 합쳐진다', () => {
    expect(kstToUtcCron({ kind: 'weekly', days: [1, 2, 3, 4, 5], hour: 9, minute: 0 }).cron).toBe('0 0 * * 1-5');
  });
  it('평일 KST 06:00 → 일~목(0-4)', () => {
    expect(kstToUtcCron({ kind: 'weekly', days: [5, 1, 3, 2, 4], hour: 6, minute: 30 }).cron).toBe('30 21 * * 0-4');
  });
  it('불연속 요일은 콤마, 7개 모두면 *', () => {
    expect(kstToUtcCron({ kind: 'weekly', days: [1, 3], hour: 9, minute: 5 }).cron).toBe('5 0 * * 1,3');
    expect(kstToUtcCron({ kind: 'weekly', days: [0, 1, 2, 3, 4, 5, 6], hour: 9, minute: 5 }).cron).toBe('5 0 * * *');
  });
  it('토요일 새벽 → 금요일, 일요일 새벽 → 토요일 (경계)', () => {
    expect(kstToUtcCron({ kind: 'weekly', days: [0, 1], hour: 0, minute: 5 }).cron).toBe('5 15 * * 0,6');
  });
  it('요일이 비었거나 범위 밖이면 에러', () => {
    expect(() => kstToUtcCron({ kind: 'weekly', days: [], hour: 6, minute: 0 })).toThrow();
    expect(() => kstToUtcCron({ kind: 'weekly', days: [7], hour: 6, minute: 0 })).toThrow();
  });
});

describe('kstToUtcCron - monthly', () => {
  it('매월 1일 KST 06:00 → 28-31 + 경고', () => {
    const r = kstToUtcCron({ kind: 'monthly', day: 1, hour: 6, minute: 0 });
    expect(r.cron).toBe('0 21 28-31 * *');
    expect(r.warnings.join(' ')).toContain('KST');
    expect(r.warnings.length).toBeGreaterThanOrEqual(1);
  });
  it('매월 15일 KST 06:00 → 14일 UTC 21:00', () => {
    expect(kstToUtcCron({ kind: 'monthly', day: 15, hour: 6, minute: 0 }).cron).toBe('0 21 14 * *');
  });
  it('매월 1일 KST 10:00 은 날짜 이동 없음', () => {
    const r = kstToUtcCron({ kind: 'monthly', day: 1, hour: 10, minute: 5 });
    expect(r.cron).toBe('5 1 1 * *');
    expect(r.warnings).toEqual([]);
  });
  it('15일 06:07 은 경고 없음', () => {
    expect(kstToUtcCron({ kind: 'monthly', day: 15, hour: 6, minute: 7 }).warnings).toEqual([]);
  });
  it('일이 범위 밖이면 에러', () => {
    expect(() => kstToUtcCron({ kind: 'monthly', day: 0, hour: 6, minute: 0 })).toThrow();
    expect(() => kstToUtcCron({ kind: 'monthly', day: 32, hour: 6, minute: 0 })).toThrow();
  });
});

describe('kstToUtcCron - everyNHours', () => {
  it('6시간마다(KST 0·6·12·18) → 0 3,9,15,21 * * *', () => {
    expect(kstToUtcCron({ kind: 'everyNHours', n: 6, minuteOffset: 0 }).cron).toBe('0 3,9,15,21 * * *');
  });
  it('12시간마다 17분', () => {
    expect(kstToUtcCron({ kind: 'everyNHours', n: 12, minuteOffset: 17 }).cron).toBe('17 3,15 * * *');
  });
  it('1시간마다는 *', () => {
    expect(kstToUtcCron({ kind: 'everyNHours', n: 1, minuteOffset: 7 }).cron).toBe('7 * * * *');
  });
  it('24의 약수가 아니면 에러', () => {
    expect(() => kstToUtcCron({ kind: 'everyNHours', n: 5, minuteOffset: 0 })).toThrow();
    expect(() => kstToUtcCron({ kind: 'everyNHours', n: 0, minuteOffset: 0 })).toThrow();
    expect(() => kstToUtcCron({ kind: 'everyNHours', n: 24, minuteOffset: 0 })).toThrow();
  });
});

describe('입력 검증', () => {
  it('시·분 범위 밖/소수는 에러', () => {
    expect(() => kstToUtcCron({ kind: 'daily', hour: 24, minute: 0 })).toThrow();
    expect(() => kstToUtcCron({ kind: 'daily', hour: -1, minute: 0 })).toThrow();
    expect(() => kstToUtcCron({ kind: 'daily', hour: 6, minute: 60 })).toThrow();
    expect(() => kstToUtcCron({ kind: 'daily', hour: 6.5, minute: 0 })).toThrow();
    expect(() => kstToUtcCron({ kind: 'daily', hour: Number.NaN, minute: 0 })).toThrow();
  });
});

describe('collapseRuns', () => {
  it('3개 이상 연속만 범위로', () => {
    expect(collapseRuns([1, 2, 3, 4, 5])).toBe('1-5');
    expect(collapseRuns([1, 2])).toBe('1,2');
    expect(collapseRuns([0, 2, 3, 4, 6])).toBe('0,2-4,6');
  });
});

describe('explainUtcCron', () => {
  it('0 21 * * * → 매일 오전 6시', () => {
    const r = explainUtcCron('0 21 * * *');
    expect(r.supported).toBe(true);
    if (r.supported) {
      expect(r.description).toContain('매일 오전 6시');
      expect(r.notes.join(' ')).toContain('다음 날');
    }
  });
  it('0 0 * * 1-5 → 평일 오전 9시', () => {
    const r = explainUtcCron('0 0 * * 1-5');
    expect(r.supported && r.description).toContain('평일');
    expect(r.supported && r.description).toContain('오전 9시');
  });
  it('요일 이동: 0 21 * * 0 → 월요일 오전 6시', () => {
    const r = explainUtcCron('0 21 * * 0');
    expect(r.supported && r.description).toContain('월요일');
    expect(r.supported && r.description).toContain('오전 6시');
  });
  it('날짜 이동: 0 21 14 * * → 매월 15일 오전 6시', () => {
    const r = explainUtcCron('0 21 14 * *');
    expect(r.supported && r.description).toContain('15일');
  });
  it('0 3,9,15,21 * * * → 6시간마다', () => {
    const r = explainUtcCron('0 3,9,15,21 * * *');
    expect(r.supported && r.description).toContain('6시간마다');
  });
  it('*/n 간격과 범위 지원', () => {
    expect(explainUtcCron('*/15 * * * *').supported).toBe(true);
    expect(explainUtcCron('0 0-6/2 * * *').supported).toBe(true);
    const r = explainUtcCron('30 * * * *');
    expect(r.supported && r.description).toContain('매시 30분');
  });
  it('지원하지 않는 표현', () => {
    for (const e of ['@daily', '0 0 L * *', '0 0 * * MON', '0 0 */2 * *', '* * * *', '60 * * * *', '0 24 * * *', '']) {
      const r = explainUtcCron(e);
      expect(r.supported).toBe(false);
      if (!r.supported) expect(r.reason.length).toBeGreaterThan(0);
    }
  });
});

describe('nextRunsKst', () => {
  const from = new Date('2026-11-29T00:00:00Z'); // KST 2026.11.29(일) 09:00
  it('매일 KST 06:00 → 다음 날 아침부터', () => {
    expect(nextRunsKst('0 21 * * *', from, 3)).toEqual(['2026.11.30(월) 06:00', '2026.12.01(화) 06:00', '2026.12.02(수) 06:00']);
  });
  it('기본 5개, 오름차순, 중복 없음', () => {
    const r = nextRunsKst('0 3,9,15,21 * * *', from);
    expect(r).toHaveLength(5);
    expect(new Set(r).size).toBe(5);
    expect(r[0]).toBe('2026.11.29(일) 12:00');
  });
  it('평일 KST 09:00', () => {
    expect(nextRunsKst('0 0 * * 1-5', from, 2)).toEqual(['2026.11.30(월) 09:00', '2026.12.01(화) 09:00']);
  });
  it('매월 31일 (건너뛰는 달 포함)', () => {
    const r = nextRunsKst('0 0 31 * *', from, 2);
    expect(r).toEqual(['2026.12.31(목) 09:00', '2027.01.31(일) 09:00']);
  });
  it('지금 정각과 같은 시각은 제외하고 그 다음부터', () => {
    expect(nextRunsKst('0 0 * * *', from, 1)).toEqual(['2026.11.30(월) 09:00']);
  });
  it('지원하지 않는 식이면 빈 배열', () => {
    expect(nextRunsKst('@daily', from)).toEqual([]);
  });
});
