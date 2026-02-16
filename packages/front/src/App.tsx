import { AppShell, Container } from "@mantine/core"

import { EventChartExercisePage } from "@exercise/front/exercise/EventChartExercisePage"

function App() {
  return (
    <AppShell padding="md">
      <Container size="lg">
        <EventChartExercisePage />
      </Container>
    </AppShell>
  )
}

export default App
