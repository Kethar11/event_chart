import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

const main = async () => {
  await prisma.org.upsert({
    where: { id: "org_demo" },
    update: {
      name: "Demo Org",
      events: [
        {
          id: "evt_launch",
          title: "Product launch",
          date: "2026-01-25",
          notes: "Initial launch milestone",
        },
        {
          id: "evt_incident",
          title: "Infra incident",
          date: "2026-02-03",
          notes: "Short outage affecting one service",
        },
      ],
    },
    create: {
      id: "org_demo",
      name: "Demo Org",
      events: [
        {
          id: "evt_launch",
          title: "Product launch",
          date: "2026-01-25",
          notes: "Initial launch milestone",
        },
        {
          id: "evt_incident",
          title: "Infra incident",
          date: "2026-02-03",
          notes: "Short outage affecting one service",
        },
      ],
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
