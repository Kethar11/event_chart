import { PrismaClient } from "@prisma/client"
import type { EventItem } from "@exercise/types"
import { z } from "zod"

const prisma = new PrismaClient()

const orgEventSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().max(800).optional(),
})

export type OrgEvent = z.infer<typeof orgEventSchema>

const orgEventsSchema = z.array(orgEventSchema)

export const parseOrgEvents = (raw: unknown): EventItem[] => {
  const parsed = orgEventsSchema.safeParse(raw)
  if (!parsed.success) {
    return []
  }

  return parsed.data
}

export const getOrgOrThrow = async (orgId: string) => {
  const org = await prisma.org.findUnique({ where: { id: orgId } })
  if (!org) {
    throw new Error(`Organization "${orgId}" not found`)
  }
  return org
}
