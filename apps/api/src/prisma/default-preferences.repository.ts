import { Injectable } from '@nestjs/common';
import { ChannelPreferenceRow } from '../domain/types';
import { PrismaService } from './prisma.service';

@Injectable()
export class DefaultPreferencesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<ChannelPreferenceRow[]> {
    const rows = await this.prisma.defaultPreference.findMany();
    return rows.map((r) => ({
      notificationType: r.notificationType,
      channel: r.channel,
      enabled: r.enabled,
    }));
  }
}
