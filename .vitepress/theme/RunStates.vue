<script setup lang="ts">
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "moving",
    "t": "The run is working",
    "tone": "cool",
    "items": [
      "queued: no job is active, and the run waits for its repository, a trigger slot or a free job",
      "running: a job is active or an effect is being applied, so the run holds the repository"
    ]
  },
  {
    "who": "paused",
    "t": "The run waits",
    "tone": "warm",
    "items": [
      "waiting: no runner works and the run holds nothing. A person is needed, for an approval, an answer, a grant, an input, a workflow's approval, a head that is not Daggry's or a blocked merge, or required status checks are running",
      "parked: no runner works and the run holds nothing. An engine does not answer"
    ]
  },
  {
    "who": "ended",
    "t": "The run is over",
    "tone": "rose",
    "items": [
      "succeeded",
      "failed: attempts, spend, the run time or the parking time ran out, a command step failed, or a check at the first job refused the run",
      "stopped: a person, a removed label, a closed issue or an expired wait"
    ]
  }
]
</script>

<template>
  <DgGrid :cols="cols">
    A run is queued, then running. It pauses as waiting when a person is needed, or as parked when an engine does not answer. It then waits in the queue again, behind urgent runs and ahead of runs that were only accepted. Stop works in every state that is not final. It ends as succeeded, failed or stopped.
  </DgGrid>
</template>
