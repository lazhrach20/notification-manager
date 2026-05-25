import { isWithinQuietHours } from './quiet-hours';

describe('quiet-hours', () => {
  it('blocks inside same-day window', () => {
    expect(
      isWithinQuietHours('09:00', '17:00', 'Europe/Berlin', '2026-05-21T10:00:00Z'),
    ).toBe(true);
  });

  it('allows outside same-day window', () => {
    expect(
      isWithinQuietHours('09:00', '17:00', 'Europe/Berlin', '2026-05-21T20:00:00Z'),
    ).toBe(false);
  });

  it('handles overnight window 22:00-08:00', () => {
    const berlinLate = '2026-05-21T21:30:00Z';
    expect(
      isWithinQuietHours('22:00', '08:00', 'Europe/Berlin', berlinLate),
    ).toBe(true);
  });

  it('allows transactional morning after overnight end', () => {
    expect(
      isWithinQuietHours('22:00', '08:00', 'Europe/Berlin', '2026-05-21T06:00:00Z'),
    ).toBe(false);
  });
});
