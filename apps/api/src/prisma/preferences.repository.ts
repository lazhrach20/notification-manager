import { Injectable } from '@nestjs/common';
import { ChannelPreferenceRow, QuietHoursConfig } from '../domain/types';
import { PrismaService } from './prisma.service';

@Injectable()
export class PreferencesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getUserOverrides(userId: string): Promise<ChannelPreferenceRow[]> {
    const rows = await this.prisma.userChannelPreference.findMany({
      where: { userId },
    });
    return rows.map((r) => ({
      notificationType: r.notificationType,
      channel: r.channel,
      enabled: r.enabled,
    }));
  }

  async getQuietHours(userId: string): Promise<QuietHoursConfig | null> {
    const row = await this.prisma.userQuietHours.findUnique({ where: { userId } });
    if (!row) return null;
    return {
      startTime: row.startTime,
      endTime: row.endTime,
      timezone: row.timezone,
    };
  }

  async savePreferences(
    userId: string,
    overrides: ChannelPreferenceRow[],
    quietHours: QuietHoursConfig | null,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      for (const pref of overrides) {
        await tx.userChannelPreference.upsert({
          where: {
            userId_notificationType_channel: {
              userId,
              notificationType: pref.notificationType,
              channel: pref.channel,
            },
          },
          create: {
            userId,
            notificationType: pref.notificationType,
            channel: pref.channel,
            enabled: pref.enabled,
          },
          update: { enabled: pref.enabled },
        });
      }

      if (quietHours) {
        await tx.userQuietHours.upsert({
          where: { userId },
          create: {
            userId,
            startTime: quietHours.startTime,
            endTime: quietHours.endTime,
            timezone: quietHours.timezone,
          },
          update: {
            startTime: quietHours.startTime,
            endTime: quietHours.endTime,
            timezone: quietHours.timezone,
          },
        });
      }
    });
  }
}
