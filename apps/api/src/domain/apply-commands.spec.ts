import { applyCommands } from './apply-commands';

describe('apply-commands', () => {
  it('is idempotent for repeated set_channel', () => {
    const cmd = {
      op: 'set_channel' as const,
      notificationType: 'marketing_email',
      channel: 'email',
      enabled: false,
    };
    const once = applyCommands([cmd], [], null);
    const twice = applyCommands([cmd], once.channelUpdates, once.quietHours);
    expect(twice).toEqual(once);
  });

  it('sets quiet hours', () => {
    const result = applyCommands(
      [
        {
          op: 'set_quiet_hours',
          start: '22:00',
          end: '08:00',
          timezone: 'Europe/Berlin',
        },
      ],
      [],
      null,
    );
    expect(result.quietHours).toEqual({
      startTime: '22:00',
      endTime: '08:00',
      timezone: 'Europe/Berlin',
    });
  });
});
