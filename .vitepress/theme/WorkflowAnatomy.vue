<script setup lang="ts">
import DgRows from './DgRows.vue'
const rows = [
  {
    "code": "format: daggry/workflow@1\nworkflow:\n  name: \"issue to PR\"\n  inputs:  [daggry/work_item]\n  outputs: [daggry/merge_commit]",
    "chips": [
      {
        "t": "run-lock"
      },
      {
        "t": "work-item"
      }
    ],
    "note": "The header says what a run starts and ends with. The start of a run seals what it pinned and the objective."
  },
  {
    "code": "pm:\n  uses: daggry/agent\n  lead: project/product_manager\n  produces: [daggry/spec]\n  approvals: [project/product_owner]",
    "tone": "cool",
    "chips": [
      {
        "t": "spec"
      },
      {
        "t": "approval"
      },
      {
        "t": "input"
      }
    ],
    "note": "Each try is a new spec with its own digest and the specialist that wrote it. A yes is bound to that digest. Any other reply is input."
  },
  {
    "code": "test_writer:\n  produces: [daggry/change]\n  approvals: [daggry/fails_on_baseline]\n  freeze: [project/tests]",
    "tone": "cool",
    "chips": [
      {
        "t": "change"
      },
      {
        "t": "measurement"
      },
      {
        "t": "verdict"
      }
    ],
    "note": "The tests it wrote are frozen. The verdict shows that each fails on the baseline."
  },
  {
    "code": "dev:\n  consumes: [daggry/plan, daggry/change]\n  produces: [daggry/change]\n  approvals: [org/devgate, daggry/coverage]\n  attempts: 5",
    "tone": "rose",
    "chips": [
      {
        "t": "change"
      },
      {
        "t": "measurement"
      },
      {
        "t": "verdict"
      }
    ],
    "note": "Validators decide, on each version. A non-pass sends the findings back, for up to 5 tries."
  },
  {
    "code": "open:\n  uses: daggry/open_pull_request\n  produces: [daggry/pull_request]",
    "tone": "ok",
    "chips": [
      {
        "t": "observation"
      }
    ],
    "note": "What was delivered: a draft pull request."
  },
  {
    "code": "merge:\n  uses: daggry/merge_pull_request\n  produces: [daggry/merge_commit]\n  approvals: [project/maintainer]",
    "tone": "warm",
    "chips": [
      {
        "t": "approval"
      },
      {
        "t": "observation"
      }
    ],
    "note": "A maintainer's yes, bound to the digest of the change. Then the merge."
  }
]
</script>

<template>
  <DgRows :rows="rows" left="in the workflow" right="sealed in the trail">
    The parts of the workflow issue_to_pr and what each seals. Each excerpt leaves out some lines. The header names what a run starts and ends with, and the start of a run seals the run lock and the work item. The agent step pm seals a spec for each try, and its person validator seals an approval bound to the digest of that spec, or an input. The step test_writer seals a change with frozen tests, and measurements and a verdict that show the tests fail on the baseline. The step dev seals a change, and its validators seal measurements and verdicts about that change. The effect step open seals an observation of the draft pull request. The effect step merge seals a maintainer's approval and then an observation of the merge.
  </DgRows>
</template>
