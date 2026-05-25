import { PolicyEffect, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DEFAULTS = [
  { notificationType: 'transactional_email', channel: 'email', enabled: true },
  { notificationType: 'marketing_email', channel: 'email', enabled: false },
  { notificationType: 'marketing_sms', channel: 'sms', enabled: true },
  { notificationType: 'marketing_push', channel: 'push', enabled: true },
];

async function main() {
  for (const row of DEFAULTS) {
    await prisma.defaultPreference.upsert({
      where: {
        notificationType_channel: {
          notificationType: row.notificationType,
          channel: row.channel,
        },
      },
      create: row,
      update: { enabled: row.enabled },
    });
  }

  await prisma.globalPolicy.upsert({
    where: {
      notificationType_channel_region: {
        notificationType: 'marketing_sms',
        channel: 'sms',
        region: 'EU',
      },
    },
    create: {
      notificationType: 'marketing_sms',
      channel: 'sms',
      region: 'EU',
      effect: PolicyEffect.DENY,
    },
    update: { effect: PolicyEffect.DENY },
  });

  for (const id of ['user-seed-1', 'user-seed-2']) {
    await prisma.user.upsert({
      where: { id },
      create: { id },
      update: {},
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
