import {
  Decision,
  EvaluateReason,
  isTransactionalType,
} from './enums';
import { isWithinQuietHours } from './quiet-hours';
import { EvaluateContext, EvaluateResult } from './types';

function findEnabled(
  rows: Array<{ notificationType: string; channel: string; enabled: boolean }>,
  notificationType: string,
  channel: string,
): boolean | undefined {
  return rows.find(
    (r) => r.notificationType === notificationType && r.channel === channel,
  )?.enabled;
}

export function evaluate(context: EvaluateContext): EvaluateResult {
  const { input, globalPolicies, userOverrides, defaults, quietHours } =
    context;

  const globalDeny = globalPolicies.find(
    (p) =>
      p.notificationType === input.notificationType &&
      p.channel === input.channel &&
      p.region === input.region &&
      p.effect === 'DENY',
  );
  if (globalDeny) {
    return {
      decision: Decision.DENY,
      reason: EvaluateReason.BLOCKED_BY_GLOBAL_POLICY,
    };
  }

  const userOverride = userOverrides.find(
    (o) =>
      o.notificationType === input.notificationType &&
      o.channel === input.channel,
  );
  if (userOverride && !userOverride.enabled) {
    return {
      decision: Decision.DENY,
      reason: EvaluateReason.BLOCKED_BY_USER_PREFERENCE,
    };
  }

  if (!userOverride) {
    const defaultEnabled = findEnabled(
      defaults,
      input.notificationType,
      input.channel,
    );
    if (defaultEnabled === false) {
      return {
        decision: Decision.DENY,
        reason: EvaluateReason.BLOCKED_BY_DEFAULT,
      };
    }
  }

  if (
    quietHours &&
    !isTransactionalType(input.notificationType) &&
    isWithinQuietHours(
      quietHours.startTime,
      quietHours.endTime,
      quietHours.timezone,
      input.datetimeUtc,
    )
  ) {
    return {
      decision: Decision.DENY,
      reason: EvaluateReason.BLOCKED_BY_QUIET_HOURS,
    };
  }

  return {
    decision: Decision.ALLOW,
    reason: EvaluateReason.ALLOWED,
  };
}
