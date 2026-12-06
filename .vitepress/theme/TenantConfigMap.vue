<script setup lang="ts">
import DgRows from './DgRows.vue'
const rows = [
  {
    "code": "groups:\n  maintainers: [github:anna, github:ben]",
    "tone": "cool",
    "chips": [],
    "note": "Who can say yes, as GitHub logins. Any one member of a group can say yes."
  },
  {
    "code": "engines:\n  coder:\n    uses: daggry/claude-code\n    credential: model-credential\n    fallback: [...]",
    "tone": "cool",
    "chips": [],
    "note": "The engine that specialists run on, the variable that holds its credential and the engines to try when it does not answer."
  },  {
    "code": "registries:\n  acme:\n    host: registry.acme.example\n    credential: registry-credential",
    "tone": "cool",
    "chips": [],
    "note": "A private registry for images, and the variable that holds the credential that pulls from it."
  },

  {
    "code": "default_group: maintainers\ndefaults:\n  require_approval: [plan]",
    "tone": "warm",
    "chips": [
      {
        "t": "approval"
      }
    ],
    "note": "Where every run asks a person, whatever the workflow lists."
  },
  {
    "code": "catalogs:\n  org:\n    source: example/factory-catalog\n    digest: \"<digest>\"\n    ...",
    "tone": "cool",
    "chips": [],
    "note": "What every project shares, such as the list devgate, pinned at a digest under an alias."
  },
  {
    "code": "rubrics:\n  - \"<digest>\"",
    "tone": "warm",
    "chips": [],
    "note": "The rubrics a tenant admin approved. A model's verdict counts only for a listed rubric, and never alone."
  },
  {
    "code": "limits:\n  attempts: 8\n  run_max_spend: 150\n  run_timeout: 7200\n  unit: eur",
    "tone": "rose",
    "chips": [],
    "note": "A number for everything that repeats, spend and the time of a run included. A project can lower one, never raise it."
  },
  {
    "code": "defaults:\n  start: [maintainers]\n  triggers: ...",
    "chips": [],
    "note": "The settings for every repository: who can start a run, what starts one and which workflows it can use."
  },
  {
    "code": "projects:\n  example/handbook:\n    start: [docs_team]",
    "chips": [],
    "note": "An entry replaces a setting for one repository, whole."
  }
]
</script>

<template>
  <DgRows :rows="rows" left="the tenant config" right="what it gives a run">
    The main keys of a tenant config and what each gives a run. Groups say who can say yes, as GitHub logins, and any one member of a group can say yes. Engines name the coding-agent engine and its credential. The default group and the forced approvals say where every run asks a person, whatever the workflow lists, and each approval is sealed. Catalogs hold what projects share, pinned at a digest. Rubrics list the model rubrics that count. Limits give a number to everything that repeats. Defaults say who can start a run, what starts one and which workflows it can use, for every repository. A project entry replaces one setting for one repository.
  </DgRows>
</template>
