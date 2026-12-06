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
      "The image and the setup commands",
      "Areas and protected paths",
      "Commands and services",
      "Validators: code, a model or a person",
      "Named lists of validators",
      "Kinds",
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
      "Validators and named lists",
      "Kinds"
    ],
    "chip": "each entry has a name"
  },
  {
    "who": "comes with a release",
    "t": "What Daggry ships",
    "tone": "rose",
    "items": [
      "The agent step and the command step",
      "The effects that open and merge a pull request",
      "The record kinds",
      "Validators such as daggry/coverage, daggry/rubric, daggry/limit and daggry/human",
      "The defaults"
    ],
    "chip": "holds nothing of yours"
  },
  {
    "who": "the tenant admin writes",
    "t": "Tenant config",
    "tone": "cool",
    "items": [
      "Groups",
      "Where a person must approve",
      "The catalogs it pins for every project",
      "Engines and registries, with the names of their credential variables",
      "Limits",
      "Triggers and settings of repositories"
    ],
    "chip": "held outside every run"
  }
]
</script>

<template>
  <DgGrid :cols="cols">
    Each thing lives in one of five places. The workflow file holds a title, a purpose, what a run starts and ends with, and the steps: who does each, what it needs and makes, what must pass on it, what it freezes and how many tries it gets. It names things and defines none. The project config holds what is true of one project: the image, areas and protected paths, commands and services, validators and named lists of validators, kinds, and specialists as folders. A validator is code, a model or a person. A catalog holds what several projects share, each entry under a name: workflows, specialists, commands, validators and named lists, and kinds. What Daggry ships comes with a release: the agent step and the command step, the effects that open and merge a pull request, the record kinds, validators such as daggry/coverage and daggry/human, and the defaults. The tenant config holds groups, where a person must approve, the catalogs it pins for every project, engines and registries, with the names of their credential variables, limits, and the triggers and settings of repositories. It is held outside every run.
  </DgGrid>
</template>
