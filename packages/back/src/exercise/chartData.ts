import type { ChartPoint } from "@exercise/types"

const formatDate = (date: Date) => date.toISOString().slice(0, 10)

const buildChartPoints = (): ChartPoint[] => {
  const today = new Date()
  const points: ChartPoint[] = []

  for (let offset = 29; offset >= 0; offset -= 1) {
    const date = new Date(today)
    date.setUTCDate(today.getUTCDate() - offset)

    const dayIndex = 29 - offset
    const seasonalPart = Math.sin(dayIndex / 4) * 12
    const trendPart = dayIndex * 0.75
    const value = Math.round(80 + seasonalPart + trendPart)

    points.push({
      date: formatDate(date),
      value,
    })
  }

  return points
}

export const chartPoints = buildChartPoints()
