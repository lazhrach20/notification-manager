export type Decision = "allow" | "deny";

export type EvaluateReason =
  | "allowed"
  | "blocked_by_global_policy"
  | "blocked_by_user_preference"
  | "blocked_by_default"
  | "blocked_by_quiet_hours";

export type Channel = "email" | "sms" | "push" | "messenger";
export type Region = "EU" | "US";

/** Known types from seed / demo scenarios */
export const NOTIFICATION_TYPES = [
  "transactional_email",
  "marketing_email",
  "marketing_sms",
  "marketing_push",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const NOTIFICATION_TYPE_CHANNEL: Record<NotificationType, Channel> = {
  transactional_email: "email",
  marketing_email: "email",
  marketing_sms: "sms",
  marketing_push: "push",
};

export const CHANNELS: Channel[] = ["email", "sms", "push", "messenger"];

export interface EffectiveChannelPreference {
  notificationType: string;
  channel: string;
  enabled: boolean;
  usesDefault: boolean;
}

export interface QuietHoursResponse {
  startTime: string;
  endTime: string;
  timezone: string;
}

export interface PreferencesResponse {
  userId: string;
  preferences: EffectiveChannelPreference[];
  quietHours: QuietHoursResponse | null;
}

export type PreferenceCommand =
  | {
      op: "set_channel";
      notificationType: string;
      channel: string;
      enabled: boolean;
    }
  | {
      op: "set_quiet_hours";
      start: string;
      end: string;
      timezone: string;
    };

export interface PostPreferencesRequest {
  commands: PreferenceCommand[];
}

export interface EvaluateRequest {
  userId: string;
  notificationType: string;
  channel: string;
  region: string;
  datetime: string;
}

export interface EvaluateResponse {
  decision: Decision;
  reason: EvaluateReason;
}

export interface ApiErrorBody {
  statusCode: number;
  message: string;
  traceId?: string;
}

/** POST body uses start/end; GET returns startTime/endTime */
export function quietHoursToPostCommand(
  start: string,
  end: string,
  timezone: string,
): PreferenceCommand {
  return { op: "set_quiet_hours", start, end, timezone };
}

export function quietHoursFromResponse(
  qh: QuietHoursResponse | null,
): { start: string; end: string; timezone: string } | null {
  if (!qh) return null;
  return {
    start: qh.startTime,
    end: qh.endTime,
    timezone: qh.timezone,
  };
}
