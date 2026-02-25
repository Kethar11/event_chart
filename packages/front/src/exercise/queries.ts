import type {
  ChartApiResponse,
  CreateEventRequest,
  UpdateEventRequest,
  EventItem,
} from "@exercise/types"
import { showNotification } from "@mantine/notifications"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "./apiClient"

export const useChartQuery = (orgId: string) => {
  return useQuery({
    queryKey: ["chart", orgId],
    queryFn: async () => {
      const response = await apiClient.get<ChartApiResponse>("/api/chart", {
        params: { orgId },
      })
      return response.data
    },
  })
}

export const useCreateEventMutation = (orgId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: Omit<CreateEventRequest, "orgId">) => {
      const body: CreateEventRequest = {
        orgId,
        ...payload,
      }

      const response = await apiClient.post<EventItem>("/api/events", body)
      return response.data
    },
    onSuccess: () => {
      showNotification({
        title: "Event created",
        message: "The event was created successfully.",
        color: "green",
      })

      queryClient.invalidateQueries({ queryKey: ["chart", orgId] })
    },
    onError: (error) => {
      const message =
        (error as { response?: { data?: { message?: string } } }).response?.data?.message ??
        "Failed to create event."

      showNotification({
        title: "Could not create event",
        message,
        color: "red",
      })
    },
  })
}

export const useUpdateEventMutation = (orgId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (
      params: { eventId: string } & Omit<UpdateEventRequest, "orgId">,
    ) => {
      const { eventId, ...payload } = params

      const body: UpdateEventRequest = {
        orgId,
        ...payload,
      }

      const response = await apiClient.patch<EventItem>(
        `/api/events/${encodeURIComponent(eventId)}`,
        body,
      )
      return response.data
    },
    onSuccess: () => {
      showNotification({
        title: "Event updated",
        message: "The event was updated successfully.",
        color: "green",
      })

      queryClient.invalidateQueries({ queryKey: ["chart", orgId] })
    },
    onError: (error) => {
      const message =
        (error as { response?: { data?: { message?: string } } }).response?.data?.message ??
        "Failed to update event."

      showNotification({
        title: "Could not update event",
        message,
        color: "red",
      })
    },
  })
}
