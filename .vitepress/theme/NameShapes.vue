<script setup lang="ts">
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "name@N",
    "t": "A published name",
    "tone": "cool",
    "items": [
      "uses: \"agent@1\"",
      "approvals: [\"devgate@3\"]",
      "produces: [\"pull_request@1\"]",
      "approvals: [\"human@3\"]"
    ],
    "d": "Defined by what Daggry ships, by a catalog your tenant allows, or as an effect your tenant registered.",
    "chip": "pinned in the run lock, by digest"
  },
  {
    "who": "no @",
    "t": "A bare name",
    "tone": "warm",
    "items": [
      "lead: \"developer\"",
      "runs: \"export_data\"",
      "approvals: [\"maintainer\"]",
      "freeze: [\"tests\"]"
    ],
    "d": "Defined in this project: the project config, or a folder or file beside it.",
    "chip": "pinned in the run lock, by digest"
  }
]
</script>

<template>
  <DgGrid :cols="cols" :min="240">
    The two shapes of a name. A published name, such as agent@1, devgate@3 or human@3, ends in a version and is defined by what Daggry ships, by a catalog your tenant allows, or as an effect your tenant registered. A bare name, such as developer, export_data, maintainer or tests, has no version and is defined in this project: in the project config, or in a folder or file beside it. Nothing is searched in an order. Both are resolved when the run starts and pinned in the run lock by digest.
  </DgGrid>
</template>
