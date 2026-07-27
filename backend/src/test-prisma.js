import prisma from "./prisma/client.js";

async function main() {

  const roles = await prisma.role.findMany();

  console.log(roles);

}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });