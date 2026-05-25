import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class StructuredLoggerService {
  private readonly logger = new Logger('NotificationPrefs');

  logPreferencesUpdated(payload: {
    userId: string;
    commandCount: number;
    ops: string[];
  }) {
    this.logger.log(
      JSON.stringify({ event: 'preferences.updated', ...payload }),
    );
  }

  logEvaluateDecision(payload: {
    userId: string;
    notificationType: string;
    channel: string;
    region: string;
    datetime: string;
    decision: string;
    reason: string;
  }) {
    this.logger.log(
      JSON.stringify({ event: 'evaluate.decision', ...payload }),
    );
  }
}
