import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const userId = 1;

  const result = await prisma.workoutSession.deleteMany({
    where: {
      userId,
    },
  });

  console.log(`Deleted ${result.count} workout sessions.`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
