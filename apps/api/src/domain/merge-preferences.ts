import {
  ChannelPreferenceRow,
  EffectiveChannelPreference,
} from './types';

export function mergePreferences(
  defaults: ChannelPreferenceRow[],
  userOverrides: ChannelPreferenceRow[],
): EffectiveChannelPreference[] {
  const overrideMap = new Map(
    userOverrides.map((o) => [`${o.notificationType}:${o.channel}`, o]),
  );
  const keys = new Set<string>();

  for (const d of defaults) {
    keys.add(`${d.notificationType}:${d.channel}`);
  }
  for (const o of userOverrides) {
    keys.add(`${o.notificationType}:${o.channel}`);
  }

  return Array.from(keys).map((key) => {
    const override = overrideMap.get(key);
    if (override) {
      return {
        notificationType: override.notificationType,
        channel: override.channel,
        enabled: override.enabled,
        usesDefault: false,
      };
    }
    const [notificationType, channel] = key.split(':');
    const def = defaults.find(
      (d) => d.notificationType === notificationType && d.channel === channel,
    );
    return {
      notificationType,
      channel,
      enabled: def?.enabled ?? false,
      usesDefault: true,
    };
  });
}
