import { Decision, EvaluateReason } from './enums';
import { evaluate } from './evaluate';
import { EvaluateContext } from './types';

function baseContext(overrides: Partial<EvaluateContext> = {}): EvaluateContext {
  return {
    input: {
      notificationType: 'marketing_email',
      channel: 'email',
      region: 'EU',
      datetimeUtc: '2026-05-21T12:00:00Z',
    },
    globalPolicies: [],
    userOverrides: [],
    defaults: [
      { notificationType: 'marketing_email', channel: 'email', enabled: false },
      { notificationType: 'transactional_email', channel: 'email', enabled: true },
    ],
    quietHours: null,
    ...overrides,
  };
}

describe('evaluate', () => {
  it('denies by global policy', () => {
    const result = evaluate(
      baseContext({
        input: {
          notificationType: 'marketing_sms',
          channel: 'sms',
          region: 'EU',
          datetimeUtc: '2026-05-21T12:00:00Z',
        },
        globalPolicies: [
          {
            notificationType: 'marketing_sms',
            channel: 'sms',
            region: 'EU',
            effect: 'DENY',
          },
        ],
      }),
    );
    expect(result).toEqual({
      decision: Decision.DENY,
      reason: EvaluateReason.BLOCKED_BY_GLOBAL_POLICY,
    });
  });

  it('denies by default when no override', () => {
    const result = evaluate(baseContext());
    expect(result.reason).toBe(EvaluateReason.BLOCKED_BY_DEFAULT);
  });

  it('denies by user preference', () => {
    const result = evaluate(
      baseContext({
        defaults: [
          { notificationType: 'marketing_email', channel: 'email', enabled: true },
        ],
        userOverrides: [
          { notificationType: 'marketing_email', channel: 'email', enabled: false },
        ],
      }),
    );
    expect(result.reason).toBe(EvaluateReason.BLOCKED_BY_USER_PREFERENCE);
  });

  it('denies marketing in quiet hours', () => {
    const result = evaluate(
      baseContext({
        defaults: [
          { notificationType: 'marketing_push', channel: 'push', enabled: true },
        ],
        input: {
          notificationType: 'marketing_push',
          channel: 'push',
          region: 'EU',
          datetimeUtc: '2026-05-21T21:30:00Z',
        },
        quietHours: {
          startTime: '22:00',
          endTime: '08:00',
          timezone: 'Europe/Berlin',
        },
      }),
    );
    expect(result.reason).toBe(EvaluateReason.BLOCKED_BY_QUIET_HOURS);
  });

  it('allows transactional in quiet hours', () => {
    const result = evaluate(
      baseContext({
        input: {
          notificationType: 'transactional_email',
          channel: 'email',
          region: 'EU',
          datetimeUtc: '2026-05-21T21:30:00Z',
        },
        quietHours: {
          startTime: '22:00',
          endTime: '08:00',
          timezone: 'Europe/Berlin',
        },
      }),
    );
    expect(result).toEqual({
      decision: Decision.ALLOW,
      reason: EvaluateReason.ALLOWED,
    });
  });

  it('allows when all checks pass', () => {
    const result = evaluate(
      baseContext({
        defaults: [
          { notificationType: 'marketing_email', channel: 'email', enabled: true },
        ],
      }),
    );
    expect(result.decision).toBe(Decision.ALLOW);
  });
});
