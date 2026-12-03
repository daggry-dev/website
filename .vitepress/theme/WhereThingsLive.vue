<script setup lang="ts">
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "the workflow's author writes",
    "t": "Workflow file",
    "tone": "cool",
    "items": [
      "A title and a purpose",
      "What a run starts and ends with",
      "The steps, and who does each",
      "What each step needs and makes",
      "What must pass on each step",
      "What a step freezes, and its tries"
    ],
    "chip": "names things, defines none"
  },
  {
    "who": "the project owner writes",
    "t": "Project config",
    "tone": "cool",
    "items": [
      "Areas and protected paths",
      "Commands",
      "Validators, judges and checks",
      "Kinds and thresholds",
      "Approvers, each bound to a group",
      "Specialists, as folders"
    ],
    "chip": "read from the baseline"
  },
  {
    "who": "a publisher writes",
    "t": "Catalog",
    "tone": "cool",
    "items": [
      "Workflows",
      "Specialists",
      "Commands",
      "Validators, judges and checks",
      "Kinds and thresholds"
    ],
    "chip": "each entry has a version"
  },
  {
    "who": "comes with a release",
    "t": "What Daggry ships",
    "tone": "rose",
    "items": [
      "The agent step and the command step",
      "The effects that open and merge a pull request",
      "The record kinds",
      "Judges such as coverage@1",
      "The approver human@3",
      "The defaults"
    ],
    "chip": "holds nothing of yours"
  },
  {
    "who": "the tenant admin writes",
    "t": "Tenant config",
    "tone": "cool",
    "items": [
      "People and groups",
      "Where a person must approve",
      "The catalogs it allows",
      "Engines and their credentials",
      "Limits and runners",
      "Projects and their triggers"
    ],
    "chip": "held outside every run"
  }
]
</script>

<template>
  <DgGrid :cols="cols">
    Where each thing lives, in five places. The workflow file holds a title, a purpose, what a run starts and ends with, and the steps: who does each, what it needs and makes, what must pass on it, what it freezes and how many tries it gets. It names things and defines none. The project config holds what is true of one project: areas and protected paths, commands, validators, judges and checks, kinds and thresholds, approvers that are each bound to a group, and specialists as folders. A catalog holds what several projects share, each entry with a version: workflows, specialists, commands, validators, judges and checks, kinds and thresholds. What Daggry ships comes with a release: the agent step and the command step, the effects that open and merge a pull request, the record kinds, judges such as coverage@1, the approver human@3 and the defaults. The tenant config holds people and groups, where a person must approve, the catalogs it allows, engines and their credentials, limits and runners, and the projects with their triggers. It is held outside every run.
  </DgGrid>
</template>
