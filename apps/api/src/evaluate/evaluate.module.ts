import { Module } from '@nestjs/common';
import { StructuredLoggerService } from '../common/structured-logger.service';
import { EvaluateController } from './evaluate.controller';
import { EvaluateService } from './evaluate.service';

@Module({
  controllers: [EvaluateController],
  providers: [EvaluateService, StructuredLoggerService],
})
export class EvaluateModule {}
