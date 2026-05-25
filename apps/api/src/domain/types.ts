import { Channel, Decision, EvaluateReason } from './enums';

export interface ChannelPreferenceRow {
  notificationType: string;
  channel: string;
  enabled: boolean;
}

export interface EffectiveChannelPreference extends ChannelPreferenceRow {
  usesDefault: boolean;
}

export interface QuietHoursConfig {
  startTime: string;
  endTime: string;
  timezone: string;
}

export type PreferenceCommand =
  | {
      op: 'set_channel';
      notificationType: string;
      channel: string;
      enabled: boolean;
    }
  | {
      op: 'set_quiet_hours';
      start: string;
      end: string;
      timezone: string;
    };

export interface EvaluateInput {
  notificationType: string;
  channel: string;
  region: string;
  datetimeUtc: string;
}

export interface EvaluateContext {
  input: EvaluateInput;
  globalPolicies: Array<{
    notificationType: string;
    channel: string;
    region: string;
    effect: 'ALLOW' | 'DENY';
  }>;
  userOverrides: ChannelPreferenceRow[];
  defaults: ChannelPreferenceRow[];
  quietHours: QuietHoursConfig | null;
}

export interface EvaluateResult {
  decision: Decision;
  reason: EvaluateReason;
}
