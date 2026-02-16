import { PrismaClient } from "@prisma/client"

export const prisma = new PrismaClient()

export const getOrgOrThrow = async (orgId: string) => {
  const org = await prisma.org.findUnique({ where: { id: orgId } })
  if (!org) {
    throw new Error(`Organization "${orgId}" not found`)
  }
  return org
}
