import type { ChartApiResponse } from "@exercise/types"
import { useQuery } from "@tanstack/react-query"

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

// ---------------------------------------------------------------------------
// TODO: Implement useCreateEventMutation
//
// This hook should use useMutation from @tanstack/react-query to:
//   1. POST to /api/events with a CreateEventRequest body (see @exercise/types)
//   2. Invalidate the ["chart", orgId] query on success so the chart refreshes
//   3. Show a success notification via showNotification (@mantine/notifications)
//   4. Show an error notification on failure
//
// Useful packages already installed: axios, @tanstack/react-query,
// @mantine/notifications. The apiClient (./apiClient) is pre-configured.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// TODO: Implement useUpdateEventMutation
//
// Same packages apply as above.
// ---------------------------------------------------------------------------
