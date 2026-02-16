import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

const main = async () => {
  const org = await prisma.org.upsert({
    where: { id: "org_demo" },
    update: { name: "Demo Org" },
    create: { id: "org_demo", name: "Demo Org" },
  })

  await prisma.event.upsert({
    where: { id: "evt_launch" },
    update: {},
    create: {
      id: "evt_launch",
      title: "Product launch",
      date: "2026-01-25",
      notes: "Initial launch milestone",
      orgId: org.id,
    },
  })

  await prisma.event.upsert({
    where: { id: "evt_incident" },
    update: {},
    create: {
      id: "evt_incident",
      title: "Infra incident",
      date: "2026-02-03",
      notes: "Short outage affecting one service",
      orgId: org.id,
    },
  })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
