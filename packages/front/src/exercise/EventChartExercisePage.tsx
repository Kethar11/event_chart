import type { ChartPoint, EventItem } from "@exercise/types"
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  Code,
  Group,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core"
import { useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { QueryWrapper } from "./QueryWrapper"
import { useChartQuery } from "./queries"

const ORG_ID = "org_demo"

const getPointValueForDate = (points: ChartPoint[], date: string) => {
  const exactMatch = points.find((point) => point.date === date)
  if (exactMatch) return exactMatch.value
  return points[points.length - 1]?.value ?? 0
}

export const EventChartExercisePage = () => {
  const query = useChartQuery(ORG_ID)

  const [eventToEdit, setEventToEdit] = useState<EventItem | null>(null)

  const openEditFlow = (event: EventItem) => {
    setEventToEdit(event)
    // TODO: Open a modal / form pre-filled with this event's data.
  }

  return (
    <QueryWrapper
      query={query}
      errorAlert={{
        title: "Could not load exercise data",
        message: "Ensure the backend is running and the database is seeded.",
      }}
    >
      {({ data }) => {
        const eventMarkers = data.events.map((event) => ({
          event,
          value: getPointValueForDate(data.points, event.date),
        }))

        return (
          <Stack gap="md">
            <Stack gap={2}>
              <Title order={2}>Event from Chart Exercise</Title>
              <Text c="dimmed" size="sm">
                Build create/edit event flows directly from chart interactions.
              </Text>
            </Stack>

            <Alert color="blue" title="Scope">
              <Stack gap={4}>
                <Text size="sm">
                  Applicants must implement create and edit event flows across
                  frontend and backend.
                </Text>
                <Text size="sm">
                  Starter endpoints are exposed at <Code>POST /api/events</Code>{" "}
                  and <Code>PATCH /api/events/:eventId</Code>.
                </Text>
                <Text size="sm">
                  No annotation logic is included in this starter on purpose.
                </Text>
              </Stack>
            </Alert>

            <Card withBorder radius="md" p="md">
              <Stack gap="xs">
                <Group justify="space-between">
                  <Title order={4}>30-day trend</Title>
                  <Badge>{data.org.name}</Badge>
                </Group>
                <Text size="sm" c="dimmed">
                  Click any point on the line to start creating an event. Click
                  orange markers to edit an event.
                </Text>
                <Group gap="sm">
                  <Badge variant="light" w="fit-content">
                    Selected point:
                  </Badge>
                  {eventToEdit && (
                    <Badge variant="light" color="orange" w="fit-content">
                      Editing: {eventToEdit.title}
                    </Badge>
                  )}
                </Group>
              </Stack>

              <Box w="100%" h={340}>
                <ResponsiveContainer>
                  <BarChart data={data.points}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" minTickGap={24} />
                    <YAxis />
                    <Tooltip />
                    <Bar
                      onClick={(e) => console.log(e)}
                      type="monotone"
                      dataKey="value"
                      strokeWidth={2}
                    />
                    {eventMarkers.map(({ event, value }) => (
                      <ReferenceDot
                        key={event.id}
                        x={event.date}
                        y={value}
                        r={6}
                        onClick={() => console.log("coucou")}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Card>

            <Card withBorder radius="md" p="md">
              <Stack gap="sm">
                <Title order={5}>Current events</Title>
                {data.events.length === 0 ? (
                  <Text size="sm" c="dimmed">
                    No events yet.
                  </Text>
                ) : (
                  <Table striped highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Date</Table.Th>
                        <Table.Th>Title</Table.Th>
                        <Table.Th>Notes</Table.Th>
                        <Table.Th>Action</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {data.events.map((event) => (
                        <Table.Tr key={event.id}>
                          <Table.Td>{event.date}</Table.Td>
                          <Table.Td>{event.title}</Table.Td>
                          <Table.Td>{event.notes ?? "-"}</Table.Td>
                          <Table.Td>
                            <Button
                              size="xs"
                              variant="light"
                              onClick={() => openEditFlow(event)}
                            >
                              Edit
                            </Button>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                )}
              </Stack>
            </Card>

            {/* ----------------------------------------------------------
                TODO: Add create-event and edit-event modals here.

                Suggested approach:
                - Use Mantine <Modal> for dialogs
                - Use @mantine/form with zod validation for the form
                - Fields: title (string, required), date (YYYY-MM-DD), notes (optional)
                - Wire forms to your mutation hooks from queries.ts
                - Close the modal and refresh chart data on success
                - Show error feedback on failure

                Useful packages (already installed):
                  @mantine/core, @mantine/form, @mantine/hooks,
                  mantine-form-zod-resolver, zod
                ---------------------------------------------------------- */}
          </Stack>
        )
      }}
    </QueryWrapper>
  )
}
