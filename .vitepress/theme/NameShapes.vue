<script setup lang="ts">
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "daggry/",
    "t": "What Daggry ships",
    "tone": "rose",
    "items": [
      "uses: daggry/agent",
      "produces: [daggry/pull_request]",
      "approvals: [daggry/coverage]",
      "approvals: [daggry/human]"
    ],
    "d": "Defined by the release of Daggry that your installation runs.",
    "chip": "pinned in the run lock"
  },
  {
    "who": "project/",
    "t": "What this project defines",
    "tone": "warm",
    "items": [
      "lead: project/developer",
      "runs: project/export_data",
      "approvals: [project/maintainer]",
      "freeze: [project/tests]"
    ],
    "d": "Defined in the project config, or in a folder or file beside it.",
    "chip": "pinned in the run lock"
  },
  {
    "who": "org/, ops/",
    "t": "What your tenant names",
    "tone": "cool",
    "items": [
      "lead: org/developer",
      "approvals: [org/devgate]",
      "uses: ops/tag_release",
      "produces: [ops/release_tag]"
    ],
    "d": "An alias of the tenant config: a catalog pinned at a digest, or the effects the tenant registered.",
    "chip": "pinned in the run lock"
  }
]
</script>

<template>
  <DgGrid :cols="cols" :min="240">
    A reference is an origin, a slash and a name. The origin daggry is what Daggry ships, such as daggry/agent. The origin project is what this project defines, such as project/developer. Any other origin is an alias of the tenant config, such as org/devgate for an entry of a catalog. Every reference is resolved when the run starts and pinned in the run lock.
  </DgGrid>
</template>
