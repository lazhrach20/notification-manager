import { BadRequestException, Injectable } from '@nestjs/common';
import { applyCommands } from '../domain/apply-commands';
import { mergePreferences } from '../domain/merge-preferences';
import { PreferenceCommand, QuietHoursConfig } from '../domain/types';
import { StructuredLoggerService } from '../common/structured-logger.service';
import { DefaultPreferencesRepository } from '../prisma/default-preferences.repository';
import { PreferencesRepository } from '../prisma/preferences.repository';
import { UserRepository } from '../prisma/user.repository';
import { PreferenceCommandDto } from './dto/preference-commands.dto';

@Injectable()
export class PreferencesService {
  constructor(
    private readonly users: UserRepository,
    private readonly preferences: PreferencesRepository,
    private readonly defaults: DefaultPreferencesRepository,
    private readonly logger: StructuredLoggerService,
  ) {}

  private mapCommands(dtos: PreferenceCommandDto[]): PreferenceCommand[] {
    return dtos.map((dto) => {
      if (dto.op === 'set_channel') {
        if (
          !dto.notificationType ||
          !dto.channel ||
          dto.enabled === undefined
        ) {
          throw new BadRequestException(
            'set_channel requires notificationType, channel, enabled',
          );
        }
        return {
          op: 'set_channel',
          notificationType: dto.notificationType,
          channel: dto.channel,
          enabled: dto.enabled,
        };
      }
      if (!dto.start || !dto.end || !dto.timezone) {
        throw new BadRequestException(
          'set_quiet_hours requires start, end, timezone',
        );
      }
      return {
        op: 'set_quiet_hours',
        start: dto.start,
        end: dto.end,
        timezone: dto.timezone,
      };
    });
  }

  async getPreferences(userId: string) {
    await this.users.findOrCreate(userId);
    const defaultRows = await this.defaults.findAll();
    const overrides = await this.preferences.getUserOverrides(userId);
    const quietHours = await this.preferences.getQuietHours(userId);
    const effective = mergePreferences(defaultRows, overrides);

    return {
      userId,
      preferences: effective,
      quietHours,
    };
  }

  async updatePreferences(userId: string, dtos: PreferenceCommandDto[]) {
    await this.users.findOrCreate(userId);
    const commands = this.mapCommands(dtos);
    const existingOverrides = await this.preferences.getUserOverrides(userId);
    const existingQuietHours = await this.preferences.getQuietHours(userId);
    const applied = applyCommands(
      commands,
      existingOverrides,
      existingQuietHours,
    );

    await this.preferences.savePreferences(
      userId,
      applied.channelUpdates,
      applied.quietHours,
    );

    this.logger.logPreferencesUpdated({
      userId,
      commandCount: commands.length,
      ops: commands.map((c) => c.op),
    });

    return this.getPreferences(userId);
  }
}
