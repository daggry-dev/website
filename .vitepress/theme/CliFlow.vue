<script setup lang="ts">
import DgRows from './DgRows.vue'
const rows = [
  {
    "code": "daggry inspect",
    "chips": [],
    "note": "Prints what Daggry made of a workflow file: the order of the steps and every reference. Seals nothing."
  },
  {
    "code": "daggry run",
    "tone": "cool",
    "chips": [
      {
        "t": "work_item"
      },
      {
        "t": "run_lock"
      }
    ],
    "note": "A run starts. The work item holds the objective, and the run lock follows when the first job starts. Each step then seals its own records."
  },
  {
    "code": "daggry runs",
    "chips": [],
    "note": "Lists the runs, and filters by state, workspace, trigger, date or item. Seals nothing."
  },
  {
    "code": "daggry status",
    "chips": [],
    "note": "Reads the state of the run. Seals nothing."
  },
  {
    "code": "daggry logs",
    "chips": [],
    "note": "Lists the sealed records of the run, with time and reason, and shows a superseded approval."
  },
  {
    "code": "daggry show",
    "chips": [],
    "note": "Prints one record in full: the author, the route, the times, the phrase read as a yes and the whole body. Seals nothing."
  },
  {
    "code": "daggry usage",
    "chips": [],
    "note": "Prints spend for each project, trigger or workflow. Seals nothing."
  },
  {
    "code": "daggry approve",
    "tone": "warm",
    "chips": [
      {
        "t": "approval"
      }
    ],
    "note": "Your yes, bound to the digest you give, or your answer to a head question."
  },
  {
    "code": "daggry stop",
    "tone": "warm",
    "chips": [
      {
        "t": "observation"
      }
    ],
    "note": "Stops a run in any state that is not final, or every open run of a trigger."
  },
  {
    "code": "daggry tenant apply",
    "tone": "warm",
    "chips": [
      {
        "t": "observation"
      }
    ],
    "note": "Loads the tenant config, and seals its digest and what changed."
  },
  {
    "code": "daggry key rotate",
    "tone": "warm",
    "chips": [
      {
        "t": "observation"
      }
    ],
    "note": "Starts a new signing key. The old key signs the record that names the new one."
  },
  {
    "code": "daggry export",
    "chips": [],
    "note": "Writes the trail, the stored files and the public key to a directory. Seals nothing."
  },
  {
    "code": "daggry verify",
    "tone": "ok",
    "chips": [],
    "note": "Recomputes every digest, link and signature on your machine, or on an exported directory with a key you pinned. Prints the head. Seals nothing."
  }
]
</script>

<template>
  <DgRows :rows="rows" left="you run" right="in the trail">
    The commands and what each does to the evidence trail. <code>daggry inspect</code> reads a workflow file and starts nothing. <code>daggry run</code> starts a run, which seals the work item and, when the first job starts, the run lock. <code>daggry runs</code>, <code>daggry status</code>, <code>daggry logs</code>, <code>daggry show</code>, and <code>daggry usage</code> read. <code>daggry approve</code> seals an approval bound to the digest you give. <code>daggry stop</code> stops a run and seals that it stopped. <code>daggry tenant apply</code> loads the tenant config and seals what changed. <code>daggry key rotate</code> starts a new signing key and seals that it changed. <code>daggry export</code> writes the trail to a directory. <code>daggry verify</code> recomputes the trail on your machine and prints its head.
  </DgRows>
</template>
