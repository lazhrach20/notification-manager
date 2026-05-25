import { Module } from '@nestjs/common';
import { StructuredLoggerService } from '../common/structured-logger.service';
import { PreferencesController } from './preferences.controller';
import { PreferencesService } from './preferences.service';

@Module({
  controllers: [PreferencesController],
  providers: [PreferencesService, StructuredLoggerService],
})
export class PreferencesModule {}
