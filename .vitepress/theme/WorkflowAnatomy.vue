<script setup lang="ts">
import DgRows from './DgRows.vue'
const rows = [
  {
    "code": "format: \"daggry/workflow@1\"\nworkflow:\n  name: \"issue to PR\"\n  inputs:  [\"work_item@1\"]\n  outputs: [\"merge_commit@1\"]",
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
    "code": "pm:\n  uses: \"agent@1\"\n  lead: \"product_manager\"\n  produces: [\"spec@1\"]\n  approvals: [\"product_owner\"]",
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
    "code": "test_writer:\n  produces: [\"change@1\"]\n  approvals: [\"fails_on_baseline@1\"]\n  freeze: [\"tests\"]",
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
    "code": "dev:\n  consumes: [\"plan@1\", \"change@1\"]\n  produces: [\"change@1\"]\n  approvals: [\"devgate@3\", \"coverage@1\"]\n  attempts: 5",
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
    "note": "Code decides, on each version. A non-pass sends the findings back, for up to 5 tries."
  },
  {
    "code": "open:\n  uses: \"open_pull_request@1\"\n  produces: [\"pull_request@1\"]",
    "tone": "ok",
    "chips": [
      {
        "t": "observation"
      }
    ],
    "note": "What was delivered: a draft pull request."
  },
  {
    "code": "merge:\n  uses: \"merge_pull_request@1\"\n  produces: [\"merge_commit@1\"]\n  approvals: [\"maintainer\"]",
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
    The parts of the workflow issue_to_pr and what each seals. Each excerpt leaves out some lines. The header names what a run starts and ends with, and the start of a run seals the run lock and the work item. The agent step pm seals a spec for each try, and its approver seals an approval bound to the digest of that spec, or an input. The step test_writer seals a change with frozen tests, and measurements and a verdict that show the tests fail on the baseline. The step dev seals a change, and its validators and judges seal measurements and verdicts about that change. The effect step open seals an observation of the draft pull request. The effect step merge seals a maintainer's approval and then an observation of the merge.
  </DgRows>
</template>
