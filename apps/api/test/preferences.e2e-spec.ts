import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/http-exception.filter';
import { resetUserData } from './helpers/test-db.setup';

describe('Preferences API (e2e)', () => {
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

  describe('T1 — new user defaults', () => {
    const userId = 'e2e-user-t1';

    beforeEach(async () => {
      await resetUserData(userId);
    });

    it('returns default preferences on first GET', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/users/${userId}/preferences`)
        .expect(200);

      expect(res.body.userId).toBe(userId);
      const transactional = res.body.preferences.find(
        (p: { notificationType: string }) =>
          p.notificationType === 'transactional_email',
      );
      const marketing = res.body.preferences.find(
        (p: { notificationType: string }) =>
          p.notificationType === 'marketing_email',
      );
      expect(transactional.enabled).toBe(true);
      expect(transactional.usesDefault).toBe(true);
      expect(marketing.enabled).toBe(false);
      expect(marketing.usesDefault).toBe(true);
    });
  });

  describe('T2 — change settings', () => {
    const userId = 'e2e-user-t2';

    beforeEach(async () => {
      await resetUserData(userId);
    });

    it('disables marketing_email, keeps transactional_email on', async () => {
      await request(app.getHttpServer())
        .get(`/api/users/${userId}/preferences`)
        .expect(200);

      await request(app.getHttpServer())
        .post(`/api/users/${userId}/preferences`)
        .send({
          commands: [
            {
              op: 'set_channel',
              notificationType: 'marketing_email',
              channel: 'email',
              enabled: false,
            },
          ],
        })
        .expect(201);

      const res = await request(app.getHttpServer())
        .get(`/api/users/${userId}/preferences`)
        .expect(200);

      const marketing = res.body.preferences.find(
        (p: { notificationType: string }) =>
          p.notificationType === 'marketing_email',
      );
      const transactional = res.body.preferences.find(
        (p: { notificationType: string }) =>
          p.notificationType === 'transactional_email',
      );
      expect(marketing.enabled).toBe(false);
      expect(marketing.usesDefault).toBe(false);
      expect(transactional.enabled).toBe(true);
    });
  });

  describe('T5 — idempotency', () => {
    const userId = 'e2e-user-t5';
    const payload = {
      commands: [
        {
          op: 'set_channel',
          notificationType: 'marketing_email',
          channel: 'email',
          enabled: false,
        },
      ],
    };

    beforeEach(async () => {
      await resetUserData(userId);
    });

    it('double POST yields stable state', async () => {
      await request(app.getHttpServer())
        .get(`/api/users/${userId}/preferences`)
        .expect(200);

      const first = await request(app.getHttpServer())
        .post(`/api/users/${userId}/preferences`)
        .send(payload)
        .expect(201);

      const second = await request(app.getHttpServer())
        .post(`/api/users/${userId}/preferences`)
        .send(payload)
        .expect(201);

      expect(second.body).toEqual(first.body);
    });
  });
});
