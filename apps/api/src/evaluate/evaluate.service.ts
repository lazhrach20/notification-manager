import { Injectable, NotFoundException } from '@nestjs/common';
import { evaluate } from '../domain/evaluate';
import { StructuredLoggerService } from '../common/structured-logger.service';
import { DefaultPreferencesRepository } from '../prisma/default-preferences.repository';
import { GlobalPolicyRepository } from '../prisma/global-policy.repository';
import { PreferencesRepository } from '../prisma/preferences.repository';
import { UserRepository } from '../prisma/user.repository';
import { EvaluateRequestDto } from './dto/evaluate.dto';

@Injectable()
export class EvaluateService {
  constructor(
    private readonly users: UserRepository,
    private readonly preferences: PreferencesRepository,
    private readonly defaults: DefaultPreferencesRepository,
    private readonly policies: GlobalPolicyRepository,
    private readonly logger: StructuredLoggerService,
  ) {}

  async evaluateRequest(dto: EvaluateRequestDto) {
    const exists = await this.users.exists(dto.userId);
    if (!exists) {
      throw new NotFoundException(`User ${dto.userId} not found`);
    }

    const [globalPolicies, userOverrides, defaultRows, quietHours] =
      await Promise.all([
        this.policies.findAll(),
        this.preferences.getUserOverrides(dto.userId),
        this.defaults.findAll(),
        this.preferences.getQuietHours(dto.userId),
      ]);

    const result = evaluate({
      input: {
        notificationType: dto.notificationType,
        channel: dto.channel,
        region: dto.region,
        datetimeUtc: dto.datetime,
      },
      globalPolicies: globalPolicies.map((p) => ({
        notificationType: p.notificationType,
        channel: p.channel,
        region: p.region,
        effect: p.effect,
      })),
      userOverrides,
      defaults: defaultRows,
      quietHours,
    });

    this.logger.logEvaluateDecision({
      userId: dto.userId,
      notificationType: dto.notificationType,
      channel: dto.channel,
      region: dto.region,
      datetime: dto.datetime,
      decision: result.decision,
      reason: result.reason,
    });

    return result;
  }
}
