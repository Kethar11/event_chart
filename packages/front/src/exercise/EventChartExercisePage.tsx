import type { ChartPoint, EventItem } from "@exercise/types"
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  Code,
  Group,
  Modal,
  Stack,
  Table,
  Text,
  Textarea,
  TextInput,
  Title,
} from "@mantine/core"
import { useForm } from "@mantine/form"
import { zodResolver } from "mantine-form-zod-resolver"
import { useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { z } from "zod"

import { QueryWrapper } from "./QueryWrapper"
import { useChartQuery, useCreateEventMutation, useUpdateEventMutation } from "./queries"

const ORG_ID = "org_demo"

const eventFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(120, "Title is too long"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  notes: z.string().max(800, "Notes are too long").optional(),
})

const getPointValueForDate = (points: ChartPoint[], date: string) => {
  const exactMatch = points.find((point) => point.date === date)
  if (exactMatch) return exactMatch.value
  return points[points.length - 1]?.value ?? 0
}

export const EventChartExercisePage = () => {
  const query = useChartQuery(ORG_ID)

  const [eventToEdit, setEventToEdit] = useState<EventItem | null>(null)
  const [createModalDate, setCreateModalDate] = useState<string | null>(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  const createEventMutation = useCreateEventMutation(ORG_ID)
  const updateEventMutation = useUpdateEventMutation(ORG_ID)

  const createForm = useForm({
    initialValues: {
      title: "",
      date: "",
      notes: "",
    },
    validate: zodResolver(eventFormSchema),
  })

  const editForm = useForm({
    initialValues: {
      title: "",
      date: "",
      notes: "",
    },
    validate: zodResolver(eventFormSchema),
  })

  const openCreateFlowForDate = (date: string) => {
    setCreateModalDate(date)
    createForm.setValues({
      title: "",
      date,
      notes: "",
    })
    setIsCreateModalOpen(true)
  }

  const openEditFlow = (event: EventItem) => {
    setEventToEdit(event)
    editForm.setValues({
      title: event.title,
      date: event.date,
      notes: event.notes ?? "",
    })
    setIsEditModalOpen(true)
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

              <Box w="100%" h={340} style={{ minHeight: 340, minWidth: 0 }}>
                <ResponsiveContainer width="100%" height={340}>
                  <BarChart data={data.points}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" minTickGap={24} />
                    <YAxis />
                    <Tooltip />
                    <Bar
                      onClick={(entry) => {
                        if (entry && "activeLabel" in entry && typeof entry.activeLabel === "string") {
                          openCreateFlowForDate(entry.activeLabel)
                        }
                      }}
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
                        onClick={() => openEditFlow(event)}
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
            <Modal
              opened={isCreateModalOpen}
              onClose={() => setIsCreateModalOpen(false)}
              title="Create event"
              centered
            >
              <form
                onSubmit={createForm.onSubmit((values) => {
                  createEventMutation.mutate(
                    {
                      title: values.title,
                      date: values.date,
                      notes: values.notes || undefined,
                    },
                    {
                      onSuccess: () => {
                        setIsCreateModalOpen(false)
                        setCreateModalDate(null)
                        createForm.reset()
                      },
                    },
                  )
                })}
              >
                <Stack gap="sm">
                  <TextInput
                    label="Title"
                    placeholder="Short description"
                    withAsterisk
                    {...createForm.getInputProps("title")}
                  />
                  <TextInput
                    label="Date"
                    placeholder="YYYY-MM-DD"
                    withAsterisk
                    description={
                      createModalDate ? `Selected from chart: ${createModalDate}` : undefined
                    }
                    {...createForm.getInputProps("date")}
                  />
                  <Textarea
                    label="Notes"
                    placeholder="Optional context"
                    autosize
                    minRows={2}
                    {...createForm.getInputProps("notes")}
                  />
                  <Group justify="flex-end" mt="md">
                    <Button
                      variant="default"
                      onClick={() => {
                        setIsCreateModalOpen(false)
                        setCreateModalDate(null)
                        createForm.reset()
                      }}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" loading={createEventMutation.isLoading}>
                      Create
                    </Button>
                  </Group>
                </Stack>
              </form>
            </Modal>
            <Modal
              opened={isEditModalOpen && eventToEdit !== null}
              onClose={() => {
                setIsEditModalOpen(false)
                setEventToEdit(null)
              }}
              title="Edit event"
              centered
            >
              {eventToEdit && (
                <form
                  onSubmit={editForm.onSubmit((values) => {
                    updateEventMutation.mutate(
                      {
                        eventId: eventToEdit.id,
                        title: values.title,
                        date: values.date,
                        notes: values.notes || undefined,
                      },
                      {
                        onSuccess: () => {
                          setIsEditModalOpen(false)
                          setEventToEdit(null)
                        },
                      },
                    )
                  })}
                >
                  <Stack gap="sm">
                    <TextInput
                      label="Title"
                      placeholder="Short description"
                      withAsterisk
                      {...editForm.getInputProps("title")}
                    />
                    <TextInput
                      label="Date"
                      placeholder="YYYY-MM-DD"
                      withAsterisk
                      {...editForm.getInputProps("date")}
                    />
                    <Textarea
                      label="Notes"
                      placeholder="Optional context"
                      autosize
                      minRows={2}
                      {...editForm.getInputProps("notes")}
                    />
                    <Group justify="flex-end" mt="md">
                      <Button
                        variant="default"
                        onClick={() => {
                          setIsEditModalOpen(false)
                          setEventToEdit(null)
                        }}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" loading={updateEventMutation.isLoading}>
                        Save changes
                      </Button>
                    </Group>
                  </Stack>
                </form>
              )}
            </Modal>
          </Stack>
        )
      }}
    </QueryWrapper>
  )
}
