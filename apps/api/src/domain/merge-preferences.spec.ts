import { mergePreferences } from './merge-preferences';

describe('merge-preferences', () => {
  const defaults = [
    { notificationType: 'transactional_email', channel: 'email', enabled: true },
    { notificationType: 'marketing_email', channel: 'email', enabled: false },
  ];

  it('uses defaults when no override', () => {
    const result = mergePreferences(defaults, []);
    const marketing = result.find((r) => r.notificationType === 'marketing_email');
    expect(marketing?.enabled).toBe(false);
    expect(marketing?.usesDefault).toBe(true);
  });

  it('applies user override', () => {
    const result = mergePreferences(defaults, [
      { notificationType: 'marketing_email', channel: 'email', enabled: false },
    ]);
    const marketing = result.find((r) => r.notificationType === 'marketing_email');
    expect(marketing?.usesDefault).toBe(false);
  });
});
