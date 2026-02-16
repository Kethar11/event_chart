export type ChartPoint = {
  date: string
  value: number
}

export type EventItem = {
  id: string
  title: string
  date: string
  notes?: string
}

export type ChartApiResponse = {
  org: {
    id: string
    name: string
  }
  points: ChartPoint[]
  events: EventItem[]
}

export type CreateEventRequest = {
  orgId: string
  title: string
  date: string
  notes?: string
}

export type UpdateEventRequest = {
  orgId: string
  title?: string
  date?: string
  notes?: string
}
