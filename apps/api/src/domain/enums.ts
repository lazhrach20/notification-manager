export enum Channel {
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  MESSENGER = 'messenger',
}

export enum Region {
  EU = 'EU',
  US = 'US',
}

export enum Decision {
  ALLOW = 'allow',
  DENY = 'deny',
}

export enum EvaluateReason {
  ALLOWED = 'allowed',
  BLOCKED_BY_GLOBAL_POLICY = 'blocked_by_global_policy',
  BLOCKED_BY_USER_PREFERENCE = 'blocked_by_user_preference',
  BLOCKED_BY_DEFAULT = 'blocked_by_default',
  BLOCKED_BY_QUIET_HOURS = 'blocked_by_quiet_hours',
}

export function isTransactionalType(notificationType: string): boolean {
  return notificationType.startsWith('transactional_');
}
