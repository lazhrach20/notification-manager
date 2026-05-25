import {
  ChannelPreferenceRow,
  PreferenceCommand,
  QuietHoursConfig,
} from './types';

export interface ApplyCommandsResult {
  channelUpdates: ChannelPreferenceRow[];
  quietHours: QuietHoursConfig | null;
}

export function applyCommands(
  commands: PreferenceCommand[],
  existingOverrides: ChannelPreferenceRow[],
  existingQuietHours: QuietHoursConfig | null,
): ApplyCommandsResult {
  const overrideMap = new Map(
    existingOverrides.map((o) => [
      `${o.notificationType}:${o.channel}`,
      { ...o },
    ]),
  );
  let quietHours = existingQuietHours ? { ...existingQuietHours } : null;

  for (const cmd of commands) {
    if (cmd.op === 'set_channel') {
      const key = `${cmd.notificationType}:${cmd.channel}`;
      overrideMap.set(key, {
        notificationType: cmd.notificationType,
        channel: cmd.channel,
        enabled: cmd.enabled,
      });
    } else if (cmd.op === 'set_quiet_hours') {
      quietHours = {
        startTime: cmd.start,
        endTime: cmd.end,
        timezone: cmd.timezone,
      };
    }
  }

  return {
    channelUpdates: Array.from(overrideMap.values()),
    quietHours,
  };
}

export function commandsAreIdempotent(
  commands: PreferenceCommand[],
  existingOverrides: ChannelPreferenceRow[],
  existingQuietHours: QuietHoursConfig | null,
): boolean {
  const before = applyCommands([], existingOverrides, existingQuietHours);
  const after = applyCommands(commands, existingOverrides, existingQuietHours);
  const applied = applyCommands(commands, after.channelUpdates, after.quietHours);
  return JSON.stringify(applied) === JSON.stringify(after);
}
