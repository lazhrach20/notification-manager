import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { DefaultPreferencesRepository } from './default-preferences.repository';
import { GlobalPolicyRepository } from './global-policy.repository';
import { PreferencesRepository } from './preferences.repository';
import { UserRepository } from './user.repository';

@Global()
@Module({
  providers: [
    PrismaService,
    UserRepository,
    PreferencesRepository,
    DefaultPreferencesRepository,
    GlobalPolicyRepository,
  ],
  exports: [
    PrismaService,
    UserRepository,
    PreferencesRepository,
    DefaultPreferencesRepository,
    GlobalPolicyRepository,
  ],
})
export class PrismaModule {}
