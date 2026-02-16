import type { ReactNode } from "react"

import { Alert, Group, Loader } from "@mantine/core"
import type { UseQueryResult } from "@tanstack/react-query"
import { isAxiosError } from "axios"

type Props<TData, TError> = {
  query: UseQueryResult<TData, TError>
  children: (props: { data: TData }) => ReactNode
  allowNull?: boolean
  allowEmptyArray?: boolean
  errorAlert?: {
    title?: string
    message?: string
  }
  emptyAlert?: {
    title?: string
    message?: string
  }
}

const getErrorMessage = (error: unknown) => {
  if (isAxiosError(error)) {
    const backendMessage = error.response?.data?.message
    if (typeof backendMessage === "string" && backendMessage.length > 0) {
      return backendMessage
    }
    return error.message
  }

  if (error instanceof Error) {
    return error.message
  }

  return "Unknown error."
}

export const QueryWrapper = <TData, TError>({
  query,
  children,
  allowNull = false,
  allowEmptyArray = false,
  errorAlert,
  emptyAlert,
}: Props<TData, TError>) => {
  if (query.isPending) {
    return (
      <Group justify="center" mt="xl">
        <Loader />
      </Group>
    )
  }

  if (query.isError) {
    return (
      <Alert color="red" title={errorAlert?.title ?? "Could not load data"}>
        {errorAlert?.message ?? getErrorMessage(query.error)}
      </Alert>
    )
  }

  const { data } = query

  if ((data === null || data === undefined) && !allowNull) {
    return (
      <Alert color="yellow" title={emptyAlert?.title ?? "No data"}>
        {emptyAlert?.message ?? "No data available for this view."}
      </Alert>
    )
  }

  if (Array.isArray(data) && data.length === 0 && !allowEmptyArray) {
    return (
      <Alert color="yellow" title={emptyAlert?.title ?? "No data"}>
        {emptyAlert?.message ?? "No data available for this view."}
      </Alert>
    )
  }

  return children({ data: data as TData })
}
