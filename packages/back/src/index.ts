import "dotenv/config"

import cors from "cors"
import express from "express"
import type { ChartApiResponse } from "@exercise/types"
import { z } from "zod"

import { chartPoints } from "./exercise/chartData"
import { getOrgOrThrow, prisma } from "./exercise/orgEvents"

const app = express()
const port = Number(process.env.PORT ?? 3001)

const createEventBodySchema = z.object({
  orgId: z.string().min(1),
  title: z.string().min(1).max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().max(800).optional(),
})

const updateEventBodySchema = createEventBodySchema.partial().extend({
  orgId: z.string().min(1),
})

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PATCH", "OPTIONS"],
  }),
)
app.use(express.json())

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true })
})

app.get("/api/chart", async (req, res, next) => {
  try {
    const orgIdFromQuery = req.query.orgId
    const orgId =
      typeof orgIdFromQuery === "string" && orgIdFromQuery.length > 0
        ? orgIdFromQuery
        : "org_demo"

    const org = await getOrgOrThrow(orgId)
    const events = await prisma.event.findMany({
      where: { orgId: org.id },
      orderBy: { date: "asc" },
    })

    const payload: ChartApiResponse = {
      org: { id: org.id, name: org.name },
      points: chartPoints,
      events: events.map((e) => ({
        id: e.id,
        title: e.title,
        date: e.date,
        notes: e.notes ?? undefined,
      })),
    }

    res.status(200).json(payload)
  } catch (error) {
    next(error)
  }
})

app.post("/api/events", async (req, res) => {
  const parsedBody = createEventBodySchema.safeParse(req.body)
  if (!parsedBody.success) {
    return res.status(400).json({
      message: "Invalid request body.",
      issues: parsedBody.error.issues,
    })
  }

  const body = parsedBody.data

  try {
    // Ensure org exists
    const org = await getOrgOrThrow(body.orgId)

    const createdEvent = await prisma.event.create({
      data: {
        orgId: org.id,
        title: body.title,
        date: body.date,
        notes: body.notes ?? null,
      },
    })

    return res.status(201).json({
      id: createdEvent.id,
      title: createdEvent.title,
      date: createdEvent.date,
      notes: createdEvent.notes ?? undefined,
    })
  } catch (error) {
    return res.status(500).json({
      message: error instanceof Error ? error.message : "Failed to create event",
    })
  }
})

app.patch("/api/events/:eventId", async (req, res) => {
  const { eventId } = req.params
  if (!eventId) {
    return res.status(400).json({ message: "Missing eventId path param." })
  }

  const parsedBody = updateEventBodySchema.safeParse(req.body)
  if (!parsedBody.success) {
    return res.status(400).json({
      message: "Invalid request body.",
      issues: parsedBody.error.issues,
    })
  }

  const body = parsedBody.data

  try {
    // Ensure org exists
    const org = await getOrgOrThrow(body.orgId)

    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: {
        orgId: org.id,
        title: body.title,
        date: body.date,
        notes: body.notes ?? null,
      },
    })

    return res.status(200).json({
      id: updatedEvent.id,
      title: updatedEvent.title,
      date: updatedEvent.date,
      notes: updatedEvent.notes ?? undefined,
    })
  } catch (error) {
    if (error instanceof Error && "code" in error && (error as { code: string }).code === "P2025") {
      return res.status(404).json({ message: "Event not found" })
    }

    return res.status(500).json({
      message: error instanceof Error ? error.message : "Failed to update event",
    })
  }
})

app.use(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (error instanceof Error) {
      return res.status(500).json({ message: error.message })
    }
    return res.status(500).json({ message: "Unknown server error" })
  },
)

app.listen(port, "0.0.0.0", () => {
  console.log(`Exercise API running on http://localhost:${port}`)
})
