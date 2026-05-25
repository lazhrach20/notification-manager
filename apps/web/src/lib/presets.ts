import type { EvaluateRequest } from "./types";

export type EvaluatePresetId = "t1" | "t2" | "t3" | "t4" | "t5";

export interface EvaluatePreset {
  id: EvaluatePresetId;
  label: string;
  setupHint: string;
  expectedHint: string;
  values: Omit<EvaluateRequest, "userId"> & { userId?: string };
  /** If true, generate a fresh userId on apply (T1 lazy-create). */
  freshUserId?: boolean;
}

const T3_DATETIME = "2026-05-21T21:30:00Z";
const T4_DATETIME = "2026-05-21T12:00:00Z";

export const EVALUATE_PRESETS: EvaluatePreset[] = [
  {
    id: "t1",
    label: "T1 — дефолты",
    setupHint:
      "Вкладка «Настройки»: новый userId → «Загрузить» (lazy-create). Evaluate не обязателен.",
    expectedHint:
      "GET: transactional_email on, marketing_email off, usesDefault: true",
    freshUserId: true,
    values: {
      notificationType: "transactional_email",
      channel: "email",
      region: "EU",
      datetime: T4_DATETIME,
    },
  },
  {
    id: "t2",
    label: "T2 — user off",
    setupHint:
      "«Настройки»: POST marketing_email/email enabled:false, затем evaluate оба типа.",
    expectedHint:
      "marketing_email → deny / blocked_by_user_preference; transactional_email → allow",
    values: {
      userId: "user-seed-1",
      notificationType: "marketing_email",
      channel: "email",
      region: "EU",
      datetime: T4_DATETIME,
    },
  },
  {
    id: "t3",
    label: "T3 — quiet hours",
    setupHint:
      "«Настройки»: quiet hours 22:00–08:00 Europe/Berlin, затем evaluate ниже.",
    expectedHint:
      "marketing_push @ 21:30Z → blocked_by_quiet_hours; transactional_email → allow",
    values: {
      userId: "user-seed-1",
      notificationType: "marketing_push",
      channel: "push",
      region: "EU",
      datetime: T3_DATETIME,
    },
  },
  {
    id: "t4",
    label: "T4 — global policy",
    setupHint: "«Настройки»: загрузить user-seed-1 (GET достаточно).",
    expectedHint:
      "marketing_sms + EU @ 12:00Z → deny / blocked_by_global_policy",
    values: {
      userId: "user-seed-1",
      notificationType: "marketing_sms",
      channel: "sms",
      region: "EU",
      datetime: T4_DATETIME,
    },
  },
  {
    id: "t5",
    label: "T5 — idempotency",
    setupHint:
      "«Настройки»: двойной POST disable marketing_email, затем evaluate как T2.",
    expectedHint: "GET стабилен; evaluate marketing → deny, transactional → allow",
    values: {
      userId: "user-seed-1",
      notificationType: "marketing_email",
      channel: "email",
      region: "EU",
      datetime: T4_DATETIME,
    },
  },
];

export function newDemoUserId(prefix: string): string {
  return `${prefix}-${Date.now()}`;
}
