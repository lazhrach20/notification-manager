import { Module } from '@nestjs/common';
import { EvaluateModule } from './evaluate/evaluate.module';
import { PreferencesModule } from './preferences/preferences.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule, PreferencesModule, EvaluateModule],
})
export class AppModule {}
