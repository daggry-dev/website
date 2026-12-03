<script setup lang="ts">
import DgRows from './DgRows.vue'
const rows = [
  {
    "t": "The run starts",
    "chips": [
      {
        "t": "run-lock"
      },
      {
        "t": "work-item"
      }
    ],
    "note": "What the run pinned, with the groups and their members, and the objective: what was asked, and who asked. Also one record for each run input a person hands in."
  },
  {
    "t": "An agent or command step",
    "d": "A specialist works, or your command runs.",
    "tone": "cool",
    "chips": [
      {
        "t": "spec"
      },
      {
        "t": "plan"
      },
      {
        "t": "change"
      }
    ],
    "note": "Each kind in produces, one version for each try that sealed it. An agent step's records carry the specialist and the digest of its folder. With freeze: also the frozen files, and a measurement for each criterion."
  },
  {
    "t": "Its approvals",
    "d": "Validators measure, judges decide, a person approves.",
    "tone": "rose",
    "chips": [
      {
        "t": "measurement"
      },
      {
        "t": "verdict"
      },
      {
        "t": "observation"
      },
      {
        "t": "approval"
      },
      {
        "t": "input"
      }
    ],
    "note": "One measurement for each validator, one verdict for each judge and for each list of validators that stand next to each other, one observation for each threshold, and an approval or an input for each reply. Each is bound to the version it judges."
  },
  {
    "t": "An effect step",
    "d": "Daggry delivers.",
    "tone": "ok",
    "chips": [
      {
        "t": "observation"
      }
    ],
    "note": "After its approvals: what was delivered, such as the pull request."
  },
  {
    "t": "A step at its bound",
    "d": "The step has used its attempts.",
    "tone": "warm",
    "chips": [
      {
        "t": "observation"
      },
      {
        "t": "approval"
      }
    ],
    "note": "The event attempts-exhausted. With a person listed, the run waits, and a grant of one more allowance is sealed as an approval. With no person, the run fails."
  },
  {
    "t": "At any time",
    "d": "Whatever the step.",
    "chips": [
      {
        "t": "input"
      },
      {
        "t": "observation"
      }
    ],
    "note": "An input for each comment from a person who can write. An observation for a path put back (the step goes on), for a stale step that will run again, for a wait that expired and for a step that fails the run."
  }
]
</script>

<template>
  <DgRows :rows="rows" left="in a run" right="records sealed">
    What each part of a run adds to the evidence trail. The start of a run seals a run lock and the work item, which holds the objective, and one record for each run input. An agent or command step seals each kind it produces, such as a spec, a plan or a change, one version for each try; an agent step's records carry the specialist and the digest of its folder, and with freeze the step also seals the frozen files and a measurement for each criterion. Its approvals seal one measurement for each validator, one verdict for each judge and for each list of validators that stand next to each other, one observation for each threshold and an approval or an input for each reply. An effect step seals an observation of what it delivered. A step that has used its attempts seals an observation, and a person's grant of one more allowance is sealed as an approval. At any time, a comment is sealed as an input, and a path put back, a stale step, an expired wait or a failed step as an observation.
  </DgRows>
</template>
