<script setup lang="ts">
import DgRows from './DgRows.vue'
const rows = [
  {
    "code": "people:\n  anna: { github: 4411, cli: anna }\ngroups:\n  maintainers: [anna, ben]",
    "tone": "cool",
    "chips": [],
    "note": "Who Daggry listens to. Any one member of a group can say yes."
  },
  {
    "code": "approval:\n  require: [plan]\n  default_group: maintainers",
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
    "code": "limits:\n  attempts: { default: 3, max: 8 }\n  wait: 1209600",
    "tone": "rose",
    "chips": [],
    "note": "A number for everything that repeats. A project can lower one, never raise it."
  },
  {
    "code": "projects:\n  example/shop-web:\n    start: [maintainers, product_owners]\n    triggers: ...",
    "chips": [],
    "note": "Who can start a run on a repository, what starts one and which workflows it can use."
  }
]
</script>

<template>
  <DgRows :rows="rows" left="the tenant config" right="what it gives a run">
    The main sections of a tenant config and what each gives a run. People and groups say who Daggry listens to, and any one member of a group can say yes. Approval says where every run asks a person, whatever the workflow lists, and each approval is sealed. Catalogs hold what projects share, pinned at a digest. Limits give a number to everything that repeats. Projects say who can start a run on a repository, what starts one and which workflows it can use.
  </DgRows>
</template>
