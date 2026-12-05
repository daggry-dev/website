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
    "code": "engines:\n  <engine>:\n    uses: daggry/<engine>\n    credential: model-credential",
    "tone": "cool",
    "chips": [],
    "note": "The engine that specialists run on, and the stored secret it uses."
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
    "note": "What projects share, such as the list devgate, pinned at a digest under an alias."
  },
  {
    "code": "limits:\n  attempts: 8\n  wait: 1209600",
    "tone": "rose",
    "chips": [],
    "note": "A number for everything that repeats. A project can lower one, never raise it."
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
    The main keys of a tenant config and what each gives a run. Groups say who can say yes, as GitHub logins, and any one member of a group can say yes. Engines name the coding-agent engine and its credential. The default group and the forced approvals say where every run asks a person, whatever the workflow lists, and each approval is sealed. Catalogs hold what projects share, pinned at a digest. Limits give a number to everything that repeats. Defaults say who can start a run, what starts one and which workflows it can use, for every repository. A project entry replaces one setting for one repository.
  </DgRows>
</template>
