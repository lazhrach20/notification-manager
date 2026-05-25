import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/http-exception.filter';
import { resetUserData } from './helpers/test-db.setup';

describe('Evaluate API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  async function ensureUser(userId: string) {
    await request(app.getHttpServer())
      .get(`/api/users/${userId}/preferences`)
      .expect(200);
  }

  describe('T3 — quiet hours', () => {
    const userId = 'e2e-user-t3';

    beforeEach(async () => {
      await resetUserData(userId);
      await ensureUser(userId);
      await request(app.getHttpServer())
        .post(`/api/users/${userId}/preferences`)
        .send({
          commands: [
            {
              op: 'set_quiet_hours',
              start: '22:00',
              end: '08:00',
              timezone: 'Europe/Berlin',
            },
          ],
        })
        .expect(201);
    });

    it('denies marketing_push inside quiet hours', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/evaluate')
        .send({
          userId,
          notificationType: 'marketing_push',
          channel: 'push',
          region: 'EU',
          datetime: '2026-05-21T21:30:00Z',
        })
        .expect(200);

      expect(res.body).toEqual({
        decision: 'deny',
        reason: 'blocked_by_quiet_hours',
      });
    });

    it('allows transactional_email inside quiet hours', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/evaluate')
        .send({
          userId,
          notificationType: 'transactional_email',
          channel: 'email',
          region: 'EU',
          datetime: '2026-05-21T21:30:00Z',
        })
        .expect(200);

      expect(res.body).toEqual({
        decision: 'allow',
        reason: 'allowed',
      });
    });
  });

  describe('T4 — global policy', () => {
    const userId = 'e2e-user-t4';

    beforeEach(async () => {
      await resetUserData(userId);
      await ensureUser(userId);
    });

    it('denies marketing_sms in EU', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/evaluate')
        .send({
          userId,
          notificationType: 'marketing_sms',
          channel: 'sms',
          region: 'EU',
          datetime: '2026-05-21T12:00:00Z',
        })
        .expect(200);

      expect(res.body).toEqual({
        decision: 'deny',
        reason: 'blocked_by_global_policy',
      });
    });
  });
});
