import { prisma } from '@/lib/prisma';

async function main(): Promise<void> {
  const email = process.argv[2]?.trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Usage: npm run admin:promote -- user@example.com');
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, role: true },
  });

  if (!user) {
    throw new Error(`No GymTracker account found for ${email}. Register the account first.`);
  }

  if (user.role === 'ADMIN') {
    console.log(`${email} is already an administrator.`);
    return;
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { role: 'ADMIN' },
  });

  console.log(`Administrator access granted to ${email}.`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Failed to promote administrator.');
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
